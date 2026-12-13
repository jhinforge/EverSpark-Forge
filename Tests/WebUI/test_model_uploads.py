import hashlib
import shutil
import tempfile
import time
import unittest
from pathlib import Path
from unittest.mock import Mock, patch

from Archon.Portal.model_uploads import ModelUploads
from Archon.Vault.storage_config import StorageConfiguration


class ModelUploadTests(unittest.TestCase):
    def setUp(self):
        directory = tempfile.TemporaryDirectory()
        self.addCleanup(directory.cleanup)
        self.root = Path(directory.name)
        self.config = self.root / "rclone.conf"
        self.config.write_text("[r2]\ntype = s3\n[e2]\ntype = s3\n[union]\ntype = union\n")
        storage = StorageConfiguration(self.root)
        storage.values = Mock(return_value={
            "EVERSPARK_STORAGE_BACKEND": "rclone", "RCLONE_CONFIG": str(self.config),
            "RCLONE_BIN": "", "IMAGE_FORGE_RCLONE_REMOTE": "", "CONCEPT_FORGE_RCLONE_REMOTE": "",
        })
        storage.executable = Mock(return_value="rclone")
        self.plugin = Mock(config_file=self.root / "panel.json")
        self.uploads = ModelUploads(storage, self.plugin)

    def test_separate_destinations_use_active_imported_connections(self):
        paths = {"lora": "r2:bucket/loras", "checkpoints": "e2:archive/checkpoints"}
        result = self.uploads.settings(paths)
        self.assertEqual(result["remotes"], ["r2", "e2"])
        self.assertEqual(self.uploads.settings()["targets"], paths)
        for bad in ["other:bucket/folder", "r2:bucket/../folder", "union:bucket/folder"]:
            with self.assertRaises(ValueError):
                self.uploads.settings({**paths, "lora": bad})
        self.assertEqual(self.uploads.settings()["targets"], paths)

    def test_cloud_job_uses_note_filename_and_only_cleans_up_after_success(self):
        self.uploads.settings({"lora": "", "checkpoints": "e2:archive/checkpoints"})
        note = self.root / "模型 V2.md"
        weights = self.root / "cached.safetensors"
        weights.write_bytes(b"weights")
        self.plugin.model_upload_source.return_value = note, "url", self.root, lambda *_: (weights, "digest")

        def run():
            payload = {"library": "checkpoints", "source": "civitai", "id": note.name}
            job_id = self.uploads.start(payload)["job_id"]
            for _ in range(100):
                job = self.uploads.status(job_id)
                if job["stage"] in {"done", "failed"}:
                    return job
                time.sleep(.01)
            self.fail("Upload did not finish")

        with patch.object(self.uploads, "_transfer", side_effect=ValueError("Unavailable")):
            self.assertEqual(run()["stage"], "failed")
            self.assertTrue(weights.is_file())
        with patch.object(self.uploads, "_transfer") as transfer:
            result = run()
            self.assertEqual(result["destination"], "e2:archive/checkpoints/模型 V2.safetensors")
            self.assertEqual(result["cleanup"], "done")
            self.assertEqual(transfer.call_args.args[:5], ("rclone", self.config, weights, result["destination"], "digest"))
            self.assertFalse(weights.exists())

    @unittest.skipUnless(shutil.which("rclone"), "rclone is required for this integration test")
    def test_actual_transfer_checks_integrity_and_does_not_overwrite(self):
        source = self.root / "local.safetensors"
        target = self.root / "archive" / "云端模型.safetensors"
        source.write_bytes(b"weights")
        digest = hashlib.sha256(source.read_bytes()).hexdigest()
        self.uploads._transfer("rclone", self.config, source, str(target), digest, lambda: None)
        self.assertEqual(target.read_bytes(), b"weights")
        source.write_bytes(b"changed")
        with self.assertRaises(ValueError):
            self.uploads._transfer("rclone", self.config, source, str(target), None, lambda: None)
        self.assertEqual(target.read_bytes(), b"weights")
        self.assertEqual(source.read_bytes(), b"changed")

    @unittest.skipUnless(shutil.which("rclone"), "rclone is required for this integration test")
    def test_rclone_reports_bytes_during_a_throttled_transfer(self):
        source = self.root / "local.safetensors"
        target = self.root / "archive" / "model.safetensors"
        source.write_bytes(b"x" * 1024 * 1024)
        updates = []
        completed = self.uploads._rclone(
            "rclone", self.config, ["copyto", str(source), str(target), "--bwlimit", "512k"],
            lambda count, speed: updates.append((count, speed)),
        )
        self.assertEqual(completed.returncode, 0)
        self.assertTrue(any(0 < count < source.stat().st_size and rate > 0 for count, rate in updates), updates)
        self.assertEqual(target.stat().st_size, source.stat().st_size)
