"""Background model archives using the active cloud-storage configuration."""
import hashlib
import json
import logging
import math
import os
import subprocess
import sys
import threading
import uuid
from pathlib import Path, PurePosixPath

from Archon.Vault.import_config import _atomic_write
from Archon.Vault.storage_config import parse_rclone
from Archon.Vault.windows_credentials import CredentialError


LIBRARIES = ("lora", "checkpoints")
MODEL_SUFFIXES = (".safetensors", ".ckpt")
TERMINAL = {"done", "failed"}


class ModelUploads:
    def __init__(self, storage, plugin):
        self.storage = storage
        self.plugin = plugin
        self.lock = threading.RLock()
        self.jobs = {}

    @property
    def settings_file(self):
        return self.plugin.config_file.with_name("model-upload-targets.json")

    def _active(self):
        values = self.storage.values()
        name = values["RCLONE_CONFIG"]
        config = Path(name or ".")
        if not name or values["EVERSPARK_STORAGE_BACKEND"] != "rclone" or not config.is_file():
            return None, None
        return config, parse_rclone(config.read_text(encoding="utf-8-sig"))

    def _targets(self):
        try:
            data = json.loads(self.settings_file.read_text(encoding="utf-8"))
        except FileNotFoundError:
            return {}
        if not isinstance(data, dict):
            raise ValueError("Invalid saved model upload destinations")
        return data

    def _target(self, value, parser):
        if parser is None:
            raise ValueError("Enable cloud storage before selecting an upload destination")
        if not value:
            raise ValueError("Set an upload destination for this library first")
        target = self.storage.validate_path(value, parser)
        remote, directory = target.split(":", 1)
        if not directory.strip() or ":" in directory or any(c in directory for c in "*?[]"):
            raise ValueError("Enter a bucket or directory for the model upload destination")
        if parser.get(remote, "type") in {"union", "local", "alias"}:
            raise ValueError("Select a direct cloud connection for model uploads")
        return target

    def settings(self, changes=None):
        with self.lock, self.storage.lock:
            _, parser = self._active()
            targets = self._targets()
            if changes is not None:
                if set(changes) != set(LIBRARIES) or any(not isinstance(value, str) for value in changes.values()):
                    raise ValueError("Invalid model upload destinations")
                targets = {key: self._target(value.strip(), parser) for key, value in changes.items() if value.strip()}
                _atomic_write(self.settings_file, json.dumps(targets, ensure_ascii=False).encode("utf-8"))
            remotes = [name for name in parser.sections() if parser.get(name, "type") not in {"union", "local", "alias"}] if parser else []
            return {"targets": targets, "remotes": remotes, "can_pick_file": sys.platform == "win32"}

    def missing_lora_notes(self):
        notes_dir = self.plugin.config().get("notes_dir")
        if not notes_dir or not Path(notes_dir).is_dir():
            raise ValueError("Configure an accessible LoRA notes directory first")
        with self.lock, self.storage.lock:
            config, parser = self._active()
            target = self._target(self._targets().get("lora", ""), parser)
            binary = self.storage.executable("")

        try:
            result = self._rclone(
                binary, config, ["lsjson", target, "--recursive", "--files-only", "--no-mimetype", "--no-modtime"],
                command_timeout=60,
            )
        except (OSError, subprocess.TimeoutExpired):
            raise ValueError("Could not list the LoRA upload directory. Check the cloud connection and try again.") from None
        if result.returncode:
            raise ValueError("Could not list the LoRA upload directory. Check the connection and directory.")
        try:
            entries = json.loads(result.stdout)
            if not isinstance(entries, list):
                raise ValueError()
            models = sorted(
                (PurePosixPath(entry["Path"]) for entry in entries if not entry["IsDir"]
                 and PurePosixPath(entry["Path"]).suffix.lower() in MODEL_SUFFIXES),
                key=lambda path: (path.as_posix().casefold(), path.as_posix()),
            )
        except (ValueError, KeyError, TypeError):
            raise ValueError("Invalid model listing from rclone") from None

        def raise_scan_error(error):
            raise error

        try:
            local = {
                path.stem.lower()
                for _, _, files in os.walk(notes_dir, onerror=raise_scan_error)
                for path in map(Path, files)
                if path.suffix.lower() == ".md"
            }
        except OSError:
            raise ValueError("Could not scan the local LoRA notes directory") from None
        missing = [path.as_posix() for path in models if path.stem.lower() not in local]
        return {"target": target, "total": len(models), "matched": len(models) - len(missing), "missing": missing}

    def start(self, payload):
        library, note_id, source = (payload.get(key) for key in ("library", "id", "source"))
        if library not in LIBRARIES or source not in {"local", "civitai"}:
            raise ValueError("Choose a model library and upload source")
        note, link, temp, downloader = self.plugin.model_upload_source(library, note_id, source)
        with self.lock, self.storage.lock:
            config, parser = self._active()
            target = self._target(self._targets().get(library, ""), parser)
            binary = self.storage.executable("")
            if any(job["stage"] not in TERMINAL for job in self.jobs.values()):
                raise ValueError("Wait for the current model upload to finish")
            while len(self.jobs) >= 32:
                del self.jobs[next(iter(self.jobs))]
            job_id = uuid.uuid4().hex
            self.jobs[job_id] = {
                "job_id": job_id, "stage": "choosing" if source == "local" else "downloading",
                "remote": target.split(":", 1)[0],
            }
            threading.Thread(
                target=self._work, args=(job_id, config, binary, target, note, link, temp, downloader),
                daemon=True, name="model-upload",
            ).start()
            return dict(self.jobs[job_id])

    def status(self, job_id):
        with self.lock:
            if job_id not in self.jobs:
                raise ValueError("Model upload task is unavailable")
            return dict(self.jobs[job_id])

    def _update(self, job_id, stage, **details):
        with self.lock:
            job = self.jobs[job_id]
            if stage != job["stage"]:
                job.pop("progress", None)
            job.update(stage=stage, **details)

    def _progress(self, job_id, stage, transferred, total, rate):
        self._update(job_id, stage, progress={
            "bytes": transferred, "total_bytes": total, "bytes_per_second": rate,
        })

    def _work(self, job_id, config, binary, target, note, link, temp, downloader):
        try:
            if downloader:
                path, sha256 = downloader(
                    link, temp, lambda *progress: self._progress(job_id, "downloading", *progress),
                )
            else:
                path = self.plugin.pick_model_file()
                if path is None:
                    self._update(job_id, "done", cancelled=True)
                    return
                sha256 = None
            suffix = path.suffix.lower()
            if suffix not in MODEL_SUFFIXES or not path.is_file() or not path.stat().st_size:
                raise ValueError("Choose a non-empty .safetensors or .ckpt file")
            destination = f"{target}/{note.stem}{suffix}"
            self._update(job_id, "uploading")
            self._transfer(
                binary, config, path, destination, sha256,
                lambda: self._update(job_id, "verifying"),
                lambda *progress: self._progress(job_id, "uploading", *progress),
            )
            result = {"destination": destination}
            if downloader:
                self._update(job_id, "cleaning")
                try:
                    path.unlink(missing_ok=True)
                    result["cleanup"] = "done"
                except OSError:
                    result.update(cleanup="failed", cleanup_pending=True)
            self._update(job_id, "done", **result)
        except (ValueError, CredentialError) as exc:
            self._update(job_id, "failed", error=str(exc))
        except (OSError, subprocess.SubprocessError):
            self._update(job_id, "failed", error="Could not access the model file or run rclone")
        except Exception as exc:
            logging.getLogger(__name__).error("Model upload stopped: %s", type(exc).__name__)
            self._update(job_id, "failed", error="Model upload stopped unexpectedly")

    @staticmethod
    def _rclone(binary, config, args, progress=None, *, command_timeout=None):
        command = [binary, *args, "--config", str(config), "--contimeout", "15s",
                   "--timeout", "2m", "--retries", "2"]
        options = {
            "encoding": "utf-8", "errors": "replace",
            "creationflags": getattr(subprocess, "CREATE_NO_WINDOW", 0),
        }
        if progress is None:
            return subprocess.run(command, stdout=subprocess.PIPE, stderr=subprocess.DEVNULL,
                                  timeout=command_timeout, **options)
        command.extend(["--use-json-log", "--stats", "500ms", "--stats-log-level", "NOTICE"])
        with subprocess.Popen(command, stdout=subprocess.DEVNULL, stderr=subprocess.PIPE, **options) as process:
            for line in process.stderr:
                try:
                    stats = json.loads(line).get("stats")
                    if not stats:
                        continue
                    current = next(iter(stats.get("transferring") or []), stats)
                    transferred = max(0, int(current["bytes"]))
                    speed = float(current.get("speed") or stats.get("speed") or 0)
                except (ValueError, TypeError, AttributeError, KeyError, OverflowError):
                    continue
                progress(transferred, speed if math.isfinite(speed) and speed > 0 else 0)
            return subprocess.CompletedProcess(command, process.wait())

    @classmethod
    def _transfer(cls, binary, config, path, destination, sha256, verifying, progress=None):
        original = path.stat()
        with path.open("rb") as stream:
            sha256 = sha256 or hashlib.file_digest(stream, "sha256").hexdigest()
        args = ["copyto", str(path), destination, "--ignore-existing"]
        if progress is None:
            copied = cls._rclone(binary, config, args)
        else:
            copied = cls._rclone(
                binary, config, args,
                lambda count, speed: progress(min(count, original.st_size), original.st_size, speed),
            )
        if copied.returncode:
            raise ValueError("Model upload failed. Check the destination and credentials, and make sure a different file does not already exist there.")
        verifying()
        metadata = cls._rclone(binary, config, ["lsjson", destination, "--stat", "--hash"])
        if metadata.returncode:
            raise ValueError("Could not verify the archived model")
        try:
            entry = json.loads(metadata.stdout)
            if entry["IsDir"] or entry["Size"] != original.st_size:
                raise ValueError()
            hashes = {key.lower().replace("-", ""): value.lower() for key, value in (entry.get("Hashes") or {}).items() if value}
        except (KeyError, ValueError, TypeError, AttributeError):
            raise ValueError("Archived model has an unexpected size or metadata") from None
        archived_hash = hashes.get("sha256")
        if not archived_hash:
            # These hashes are supplied by the remote, including rclone's S3 metadata.
            for algorithm in ("sha1", "md5"):
                if algorithm in hashes:
                    with path.open("rb") as stream:
                        local = hashlib.file_digest(stream, algorithm).hexdigest()
                    if hashes[algorithm] != local:
                        raise ValueError("The cloud file has a different checksum. The existing cloud file was kept.")
                    break
            else:
                result = cls._rclone(binary, config, ["hashsum", "SHA256", destination, "--download"])
                tokens = result.stdout.split()
                archived_hash = tokens[0].lower() if not result.returncode and tokens else ""
                if not archived_hash:
                    raise ValueError("Could not verify the archived model checksum")
        if archived_hash and archived_hash != sha256:
            raise ValueError("The cloud file has a different checksum. The existing cloud file was kept.")
        latest = path.stat()
        if (latest.st_size, latest.st_mtime_ns) != (original.st_size, original.st_mtime_ns):
            raise ValueError("The local model changed during upload")
