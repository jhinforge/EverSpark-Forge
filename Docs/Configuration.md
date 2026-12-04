# Configuration

Cloud storage is disabled by default. The Windows control host does not need GPU models installed locally. Configure Node connectivity using [Getting started](Getting-Started.md).

## Model services

Under **Settings → Model services**, enter a name, the provider's API base URL (usually ending in `/v1`), exact model ID and API Key. Test and save, then select the connection in Creation. The system does not enumerate every remote model automatically.

The adapter uses OpenAI Compatible Chat Completions. Selected upstream errors can trigger response-mode retries; authentication failures do not. The host calls APIs directly and does not forward keys to the Concept Node. Connections persist in `Data/Configuration/ConceptForge/connections.json`; saved keys are not returned by the API. For Ollama, choose a deployed Concept Node instead.

## Cloud model library

1. Open **Settings → Cloud storage configuration → Enable cloud storage**.
2. Choose your `rclone.conf` and **Import connection**. No `.env` or Cloudflare credential is required for this UI workflow.
3. If rclone cannot be found, enter its actual path, for example `C:\rclone\rclone.exe`. It is not bundled in the client.
4. Select an imported connection and click **Validate and enable**. EverSpark checks the connection by listing its buckets.
5. Under **Model directories**, browse a bucket or enter `remote:bucket/path` for each model type you use. Enter one path per line, then save. EverSpark scans these paths and offers them as upload destinations for that type. Only configured directories are scanned.
6. In **Resources**, select a remote model and pull it to its Forge Node. The Node downloads directly from storage.

For example, enter `e2-tokyo:model/xxx/123` under **LoRA** to use that exact path for both scanning and uploading LoRAs. For native Ollama models, use a directory containing `manifests` and `blobs`. Concept model uploads support local GGUF files.

Before your first data backup, set a destination in **Resources → Data management / Backup**, such as `e2-tokyo:model/everspark-backups`. CLI users can set `EVERSPARK_BACKUP_REMOTE` as the default. Without a destination, model transfers remain available and remote data backup stays unavailable.

## Private configuration and source import

`.env` and `env.txt` share the same `KEY=VALUE` format. Place the file and any required `rclone.conf` in `Archon/Vault/Import/`, then run at the repository root:

```powershell
.\everspark.cmd configure
```

Linux uses `./everspark configure`. Import preserves the originals and writes private settings. A complete environment import replaces the root `.env`; it does not append keys. Use `--from DIRECTORY` or `--env FILE` to select the source. Restart affected services; existing process environment values may override file values. See the [configuration example](../.env.example), but do not import every example field unchanged.

Saving cloud settings in the UI updates the host runtime immediately. Old Pod model-storage processes still need updating and restarting; see [Updating](Updating.md).

## Optional Cloudflare and Linux managed mode

Named Tunnel uses `EVERSPARK_NETWORK_BACKEND=cloudflare`, `CF_TUNNEL_UUID`, `CF_HOSTNAME`, `CF_LOCAL_PORT` and matching UUID credentials. Its port must match the actual WebUI. Desktop ports are dynamic; do not blindly copy port 8780 into tunnel settings.

In Linux single-machine mode, `./everspark share` provides a separate temporary sharing option without Named Tunnel credentials. WebUI has no application login; stop sharing after use. Distributed first use relies on Tailscale and does not require Cloudflare.

See [Runtime and data](Runtime-and-Data.md) for storage locations, credentials and backups.
