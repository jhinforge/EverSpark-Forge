const i18n = window.EverSparkI18n;
const t = (key, args) => i18n.t(key, args);
const uiText = (node, key, args) => i18n.bind(node, key, args);
const uiAttr = (node, property, key, args) => i18n.bind(node, key, args, property);

const state = {
  subjects: [],
  assetTab: "characters",
  computeTab: "machines",
  settingsTab: "models",
  selectedSubject: null,
  selectingSubject: false,
  mode: "discuss",
  resources: { workflows: [], checkpoints: [], vaes: [], loras: [], llms: [], defaults: {}, loraStrengthMode: "independent" },
  remoteStorage: null,
  cloudConfiguration: null,
  cloudBrowserPath: "",
  cloudConfigurationBusy: false,
  cloudConfigurationEpoch: 0,
  pathsLoaded: false,
  selectedLoras: [],
  imagePlugins: [],
  modelConnections: [],
  defaultImagePlugin: "comfyui",
  sessionId: localStorage.getItem("everspark.session") || crypto.randomUUID(),
  pollTimer: null,
  pollFailures: 0,
  storagePollJobId: null,
  remoteScanTimer: null,
  backupPollJobId: null,
  directDownloadPollJobId: null,
  directDownloadJob: null,
  storageJob: null,
  backupJob: null,
  vastNextToken: null,
  vastOfferRequest: 0,
  podJobs: {},
  machineLoadPromise: null,
  lastMachineSignature: "",
  destroyedPods: new Set(),
  expandedMachineDetails: new Set(),
};
localStorage.setItem("everspark.session", state.sessionId);

const $ = (selector) => document.querySelector(selector);
const $$ = (selector) => [...document.querySelectorAll(selector)];

const elements = {
  notice: $("#notice"),
  languageSelect: $("#languageSelect"),
  noticeText: $("#noticeText"),
  subjectCount: $("#subjectCount"),
  selectedEmpty: $("#selectedSubjectEmpty"),
  selectedCard: $("#selectedSubjectCard"),
  selectedName: $("#selectedSubjectName"),
  selectedId: $("#selectedSubjectId"),
  selectedRevision: $("#selectedSubjectRevision"),
  selectedTraits: $("#selectedSubjectTraits"),
  subjectAvatar: $("#subjectAvatar"),
  composerContext: $("#composerSubjectContext"),
  subjectGrid: $("#subjectGrid"),
  subjectPicker: $("#subjectPicker"),
  useSubjectButton: $("#useSubjectButton"),
  resultStage: $("#resultStage"),
  creationProgress: $("#creationProgress"),
  generationState: $("#generationState"),
  scenePrompt: $("#scenePrompt"),
  generateButton: $("#generateButton"),
  conversationFeed: $("#conversationFeed"),
  discussModeButton: $("#discussModeButton"),
  generateModeButton: $("#generateModeButton"),
  galleryGrid: $("#galleryGrid"),
  downloadOutputsButton: $("#downloadOutputsButton"),
  downloadAudioOutputsButton: $("#downloadAudioOutputsButton"),
  downloadDataButton: $("#downloadDataButton"),
  localDataFile: $("#localDataFile"),
  restoreDataButton: $("#restoreDataButton"),
  runtimeGrid: $("#runtimeGrid"),
  healthDot: $("#globalHealthDot"),
  healthTitle: $("#globalHealthTitle"),
  healthDetail: $("#globalHealthDetail"),
  revisionModal: $("#revisionModal"),
  revisionList: $("#revisionList"),
  imageViewer: $("#imageViewer"),
  viewerImage: $("#viewerImage"),
  workflowSelect: $("#workflowSelect"),
  imageEngineSelect: $("#imageEngineSelect"),
  imageEngineStatus: $("#imageEngineStatus"),
  imageEngineAction: $("#imageEngineAction"),
  imageEngineDefault: $("#imageEngineDefault"),
  checkpointSelect: $("#checkpointSelect"),
  vaeSelect: $("#vaeSelect"),
  llmSelect: $("#llmSelect"),
  conceptProviderSelect: $("#conceptProviderSelect"),
  modelServiceList: $("#modelServiceList"),
  modelServiceForm: $("#modelServiceForm"),
  modelServiceId: $("#modelServiceId"),
  modelServiceName: $("#modelServiceName"),
  modelServiceUrl: $("#modelServiceUrl"),
  modelServiceModel: $("#modelServiceModel"),
  modelServiceKey: $("#modelServiceKey"),
  loraSelect: $("#loraSelect"),
  addLoraButton: $("#addLoraButton"),
  selectedLoras: $("#selectedLoras"),
  storageSummary: $("#storageSummary"),
  refreshStorageButton: $("#refreshStorageButton"),
  storageProgress: $("#storageProgress"),
  storageProgressBar: $("#storageProgressBar"),
  storageJobStatus: $("#storageJobStatus"),
  storageProgressDetail: $("#storageProgressDetail"),
  backupSummary: $("#backupSummary"),
  backupFiles: $("#backupFiles"),
  backupMemory: $("#backupMemory"),
  startBackupButton: $("#startBackupButton"),
  backupProgress: $("#backupProgress"),
  backupProgressBar: $("#backupProgressBar"),
  backupJobStatus: $("#backupJobStatus"),
  backupProgressDetail: $("#backupProgressDetail"),
  remotePathsForm: $("#remotePathsForm"),
  dataBackupPath: $("#dataBackupPath"),
  restorePointSelect: $("#restorePointSelect"),
  startRestoreButton: $("#startRestoreButton"),
  refreshRestoreButton: $("#refreshRestoreButton"),
  remoteCheckpointSelect: $("#remoteCheckpointSelect"),
  remoteDiffusionSelect: $("#remoteDiffusionSelect"),
  remoteLoraSelect: $("#remoteLoraSelect"),
  remoteVaeSelect: $("#remoteVaeSelect"),
  remoteConceptSelect: $("#remoteConceptSelect"),
  imageDownloadForm: $("#imageDownloadForm"),
  imageDownloadKind: $("#imageDownloadKind"),
  imageDownloadUrl: $("#imageDownloadUrl"),
  imageDownloadFilename: $("#imageDownloadFilename"),
  loraDownloadForm: $("#loraDownloadForm"),
  loraDownloadUrl: $("#loraDownloadUrl"),
  loraDownloadFilename: $("#loraDownloadFilename"),
  vaeDownloadForm: $("#vaeDownloadForm"),
  vaeDownloadUrl: $("#vaeDownloadUrl"),
  vaeDownloadFilename: $("#vaeDownloadFilename"),
  conceptDownloadForm: $("#conceptDownloadForm"),
  conceptDownloadUrl: $("#conceptDownloadUrl"),
  conceptDownloadFilename: $("#conceptDownloadFilename"),
  conceptRuntimeName: $("#conceptRuntimeName"),
  directDownloadProgress: $("#directDownloadProgress"),
  directDownloadProgressBar: $("#directDownloadProgressBar"),
  directDownloadStatus: $("#directDownloadStatus"),
  directDownloadDetail: $("#directDownloadDetail"),
  vastCredentialStatus: $("#vastCredentialStatus"),
  vastBalance: $("#vastBalance"),
  vastApiKey: $("#vastApiKey"),
  vastInstanceList: $("#vastInstanceList"),
  vastOfferList: $("#vastOfferList"),
  vastOfferSummary: $("#vastOfferSummary"),
  moreVastInstances: $("#moreVastInstances"),
  removeVastKey: $("#removeVastKey"),
  cancelDirectDownload: $("#cancelDirectDownload"),
  retryDirectDownload: $("#retryDirectDownload"),
};

const viewCopy = {
  about: ["WORKSPACE / ABOUT", "About EverSpark Forge."],
  assets: ["WORKSPACE / ASSET LIBRARY", "Characters and generated media."],
  compute: ["WORKSPACE / COMPUTE", "Machines and service readiness."],
  resources: ["WORKSPACE / RESOURCES", "Model downloads and remote libraries."],
  lora: ["WORKSPACE / IMAGE MODEL MANAGER", "Browse your local LoRA and Checkpoints collections."],
  settings: ["WORKSPACE / SETTINGS", "Model services and connection settings."],
  forge: ["WORKSPACE / CREATION", "Turn ideas into images, audio, or both."],
};

async function loadAbout() {
  try {
    const info = await api("/api/about");
    $("#aboutVersion").textContent = info.version || "—";
    $("#aboutRevision").textContent = info.revision || "—";
    $("#aboutBuildTime").textContent = info.built_at || "—";
    uiText($("#aboutVariant"), info.variant || "Source checkout");
  } catch (_) {
    for (const id of ["aboutVersion", "aboutRevision", "aboutBuildTime", "aboutVariant"]) $("#" + id).textContent = "—";
  }
}

async function api(path, options = {}) {
  const response = await fetch(path, { cache: "no-store", ...options });
  let data;
  try {
    data = await response.json();
  } catch (_error) {
    if (response.status === 524) {
      const error = new Error(t("Cloudflare timed out waiting for the server (HTTP 524). Check the Storage scan status or retry over SSH."));
      error.httpStatus = 524;
      throw error;
    }
    const error = new Error(`${t("Invalid server response (HTTP {status})", { status: response.status })} · ${path.split("?")[0]}`);
    error.httpStatus = response.status;
    throw error;
  }
  if (!response.ok || data.ok === false) {
    const error = new Error(data.error || t("Request failed (HTTP {status})", { status: response.status }));
    error.httpStatus = response.status;
    throw error;
  }
  return data;
}

function transientApiError(error) {
  return [502, 503, 504, 524].includes(error.httpStatus) || error instanceof TypeError;
}

function showNotice(message, type = "error") {
  elements.noticeText.textContent = message;
  elements.notice.classList.toggle("error", type === "error");
  elements.notice.classList.toggle("success", type === "success");
  elements.notice.classList.remove("hidden");
}

function hideNotice() {
  elements.notice.classList.add("hidden");
}

function initials(name) {
  const words = String(name || "ES").trim().split(/\s+/).filter(Boolean);
  return words.slice(0, 2).map((word) => word[0]).join("").toUpperCase() || "ES";
}

function formatDate(value) {
  if (!value) return t("Unknown time");
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? String(value) : date.toLocaleString(i18n.language);
}

function uiDate(node, value) {
  node.dataset.date = value || "";
  node.textContent = formatDate(value);
}

function formatBytes(value) {
  const bytes = Math.max(0, Number(value) || 0);
  if (bytes < 1024) return `${bytes.toFixed(0)} B`;
  const units = ["KiB", "MiB", "GiB", "TiB"];
  let scaled = bytes;
  let index = -1;
  do {
    scaled /= 1024;
    index += 1;
  } while (scaled >= 1024 && index < units.length - 1);
  return `${scaled.toFixed(scaled >= 100 ? 0 : 1)} ${units[index]}`;
}

function formatDuration(value) {
  const seconds = Math.max(0, Math.round(Number(value) || 0));
  if (seconds < 60) return `${seconds}s`;
  const minutes = Math.floor(seconds / 60);
  const remainder = seconds % 60;
  return `${minutes}m ${remainder}s`;
}

function fillSelect(select, items, valueFor, labelFor, preferred = "") {
  const previous = select.value;
  select.replaceChildren();
  for (const item of items) {
    const option = document.createElement("option");
    option.value = valueFor(item);
    option.textContent = labelFor(item);
    select.appendChild(option);
  }
  const candidates = [previous, preferred].filter(Boolean);
  for (const candidate of candidates) {
    const match = [...select.options].find((option) => option.value.toLowerCase() === candidate.toLowerCase());
    if (match) {
      select.value = match.value;
      break;
    }
  }
}

function selectedWorkflow() {
  return state.resources.workflows.find((item) => item.id === elements.workflowSelect.value);
}

function updateLoraAvailability() {
  const enabled = Boolean(selectedWorkflow()?.supports?.lora_injection && state.resources.loras.length);
  updateCreationSettingsSummary();
  elements.loraSelect.disabled = !enabled;
  elements.addLoraButton.disabled = !enabled;
  if (!enabled && state.selectedLoras.length) {
    state.selectedLoras = [];
    renderSelectedLoras();
  }
}

function renderSelectedLoras() {
  updateCreationSettingsSummary();
  elements.selectedLoras.replaceChildren();
  if (state.selectedLoras.length) {
    const header = document.createElement("div");
    header.className = "lora-row lora-header";
    for (const label of ["Selected LoRA", "Model", "CLIP", ""]) {
      const cell = document.createElement("span");
      uiText(cell, label);
      header.appendChild(cell);
    }
    elements.selectedLoras.appendChild(header);
  }
  for (const item of state.selectedLoras) {
    const row = document.createElement("div");
    row.className = "lora-row";
    const name = document.createElement("span");
    name.className = "lora-name";
    name.textContent = item.name;
    const model = document.createElement("input");
    model.type = "number";
    model.step = "0.05";
    model.min = "-10";
    model.max = "10";
    model.value = String(item.strength_model);
    uiAttr(model, "title", "Model strength");
    uiAttr(model, "aria-label", "{name} model strength", { name: item.name });
    model.addEventListener("change", () => {
      item.strength_model = Number(model.value);
      if (state.resources.loraStrengthMode === "shared") {
        item.strength_clip = item.strength_model;
        clip.value = model.value;
      }
    });
    const clip = document.createElement("input");
    clip.type = "number";
    clip.step = "0.05";
    clip.min = "-10";
    clip.max = "10";
    clip.value = String(item.strength_clip);
    clip.disabled = state.resources.loraStrengthMode === "shared";
    uiAttr(clip, "title", "CLIP strength");
    uiAttr(clip, "aria-label", "{name} CLIP strength", { name: item.name });
    clip.addEventListener("change", () => { item.strength_clip = Number(clip.value); });
    const remove = document.createElement("button");
    remove.type = "button";
    remove.textContent = "×";
    uiAttr(remove, "aria-label", "Remove {name}", { name: item.name });
    remove.addEventListener("click", () => {
      state.selectedLoras = state.selectedLoras.filter((selected) => selected !== item);
      renderSelectedLoras();
    });
    row.append(name, model, clip, remove);
    elements.selectedLoras.appendChild(row);
  }
}

function addSelectedLora() {
  const name = elements.loraSelect.value;
  if (!name || state.selectedLoras.some((item) => item.name === name)) return;
  state.selectedLoras.push({ name, strength_model: 1, strength_clip: 1 });
  renderSelectedLoras();
}

function generationSelection() {
  const mode = document.querySelector("#creationMode").value;
  const selection = {
    creation_mode: mode,
    llm: elements.llmSelect.value,
    concept_provider: elements.conceptProviderSelect.value,
  };
  if (mode !== "audio") Object.assign(selection, {
    engine: elements.imageEngineSelect.value,
    workflow: elements.workflowSelect.value,
    checkpoint: elements.checkpointSelect.value,
    vae: elements.vaeSelect.value,
    loras: state.selectedLoras.map((item) => ({ ...item })),
  });
  return selection;
}

function updateCreationSettingsSummary() {
  const summary = document.querySelector("#creationSettingsSummary");
  if (!summary) return;
  const label = (select) => select.selectedOptions?.[0]?.textContent || select.value || "—";
  const conceptOnly = state.mode === "discuss" || document.querySelector("#creationMode").value === "audio";
  uiText(summary, conceptOnly
    ? "Provider: {provider} · LLM: {llm}"
    : "Workflow: {workflow} · Checkpoint: {checkpoint} · Provider: {provider} · LoRA: {count}", {
      workflow: label(elements.workflowSelect), checkpoint: label(elements.checkpointSelect),
      provider: label(elements.conceptProviderSelect), llm: label(elements.llmSelect),
      count: state.selectedLoras.length,
    });
}

function updateCreationMode() {
  const mode = document.querySelector("#creationMode").value;
  document.querySelectorAll('input[name="creationTask"]').forEach((input) => {
    input.checked = input.value === mode;
  });
  document.querySelectorAll("[data-image-control]").forEach((node) => {
    node.hidden = mode === "audio";
    node.classList.toggle("hidden", mode === "audio");
  });
  uiText(document.querySelector("#creationModeHint"), mode === "audio"
    ? "Describe the spoken content, language and voice. Concept Forge prepares the speech."
    : mode === "image_audio"
      ? "Describe the image and speech. Concept Forge prepares both tasks."
      : "Describe the image. Concept Forge prepares the image request.");
  updateCreationSettingsSummary();
}

function renderImagePlugin() {
  const plugin = state.imagePlugins.find((item) => item.id === elements.imageEngineSelect.value);
  if (!plugin) return;
  elements.imageEngineStatus.textContent = plugin.job_id ? t("Installing tool") :
    !plugin.installed ? t(plugin.online ? "Repair required" : "Not installed") :
    plugin.online ? t("Ready") : t("Offline");
  elements.imageEngineAction.hidden = plugin.remote || (plugin.online && plugin.installed) || Boolean(plugin.job_id);
  elements.imageEngineAction.textContent = t(plugin.installed ? "Enable tool" :
    plugin.online ? "Repair tool" : "Install tool");
  elements.imageEngineAction.disabled = !plugin.installed && !plugin.installable;
  elements.imageEngineDefault.hidden = plugin.remote || plugin.id === state.defaultImagePlugin || !plugin.installed;
}

async function loadImagePlugins() {
  try {
    const data = await api("/api/image/plugins");
    state.imagePlugins = data.plugins || [];
    state.defaultImagePlugin = data.default;
    fillSelect(elements.imageEngineSelect, state.imagePlugins, (item) => item.id, (item) => item.name, data.default);
    renderImagePlugin();
  } catch (error) {
    showNotice(error.message);
  }
}

async function manageImagePlugin() {
  const plugin = state.imagePlugins.find((item) => item.id === elements.imageEngineSelect.value);
  if (!plugin) return;
  const action = plugin.installed ? "enable" : "install";
  elements.imageEngineAction.disabled = true;
  try {
    const data = await api(`/api/image/plugins/${action}`, {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ plugin: plugin.id }),
    });
    elements.imageEngineStatus.textContent = t(action === "install" ? "Installing tool" : "Enabling tool");
    const poll = async () => {
      try {
        const result = await api(`/api/image/plugins/jobs?job_id=${encodeURIComponent(data.job.id)}`);
        if (result.job.status === "running") { setTimeout(poll, 2500); return; }
        await loadImagePlugins();
        if (result.job.status === "failed") showNotice(result.job.error);
        else await loadResources();
      } catch (error) { showNotice(error.message); }
    };
    setTimeout(poll, 2500);
  } catch (error) { showNotice(error.message); elements.imageEngineAction.disabled = false; }
}

async function defaultImagePlugin() {
  try {
    await api("/api/image/plugins/default", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ plugin: elements.imageEngineSelect.value }),
    });
    await loadImagePlugins();
  } catch (error) { showNotice(error.message); }
}

function updateConceptModels() {
  const provider = elements.conceptProviderSelect.value;
  const models = state.resources.conceptModels?.[provider] || [];
  const preferred = provider === state.resources.defaults.concept_provider
    ? state.resources.defaults.llm : state.resources.conceptProviders?.find((item) => item.id === provider)?.model;
  const current = elements.llmSelect.value;
  fillSelect(elements.llmSelect, models, (item) => item, (item) => item, models.includes(current) ? current : preferred);
  elements.llmSelect.disabled = !models.length;
  updateCreationSettingsSummary();
}

async function loadResources() {
  try {
    const engine = elements.imageEngineSelect.value;
    const plugin = state.imagePlugins.find((item) => item.id === engine);
    if (plugin && !plugin.online) {
      for (const select of [elements.workflowSelect, elements.checkpointSelect,
        elements.vaeSelect, elements.loraSelect]) {
        select.replaceChildren();
        select.disabled = true;
      }
      elements.addLoraButton.disabled = true;
    }
    const data = await api(`/api/resources?engine=${encodeURIComponent(engine)}`);
    if (engine !== elements.imageEngineSelect.value) return;
    if (data.image_error) showNotice(data.image_error);
    state.resources = {
      workflows: data.workflows || [],
      checkpoints: data.checkpoints || [],
      vaes: data.vaes || [],
      loras: data.loras || [],
      llms: data.llms || [],
      defaults: data.defaults || {},
      loraStrengthMode: data.lora_strength_mode || "independent",
    };
    const availableLoras = new Set(state.resources.loras);
    state.selectedLoras = state.selectedLoras.filter((item) => availableLoras.has(item.name));
    renderSelectedLoras();
    if (state.resources.loraStrengthMode === "shared") {
      state.selectedLoras.forEach((item) => { item.strength_clip = item.strength_model; });
      renderSelectedLoras();
    }
    fillSelect(elements.workflowSelect, state.resources.workflows, (item) => item.id, (item) => item.name,
      state.resources.workflows.some(item => item.id === elements.workflowSelect.value) ? elements.workflowSelect.value : state.resources.defaults.workflow);
    fillSelect(elements.checkpointSelect, state.resources.checkpoints, (item) => item, (item) => item,
      state.resources.checkpoints.includes(elements.checkpointSelect.value) ? elements.checkpointSelect.value : state.resources.defaults.checkpoint);
    fillSelect(elements.vaeSelect, ["", ...state.resources.vaes], (item) => item, (item) => item || t("Checkpoint VAE"), elements.vaeSelect.value);
    state.resources.conceptProviders = data.concept_providers || [];
    state.resources.conceptModels = data.concept_models || {};
    fillSelect(elements.conceptProviderSelect, state.resources.conceptProviders,
      (item) => item.id, (item) => item.name, state.resources.conceptProviders.some(item => item.id === elements.conceptProviderSelect.value)
        ? elements.conceptProviderSelect.value : state.resources.defaults.concept_provider);
    updateConceptModels();
    fillSelect(elements.loraSelect, state.resources.loras, (item) => item, (item) => item);
    elements.workflowSelect.disabled = !state.resources.workflows.length;
    elements.checkpointSelect.disabled = !state.resources.checkpoints.length;
    elements.vaeSelect.disabled = !state.resources.vaes.length;
    elements.conceptProviderSelect.disabled = !state.resources.conceptProviders.length;
    updateLoraAvailability();
  } catch (error) {
    elements.workflowSelect.disabled = true;
    elements.checkpointSelect.disabled = true;
    elements.vaeSelect.disabled = true;
    elements.llmSelect.disabled = true;
    elements.conceptProviderSelect.disabled = true;
    elements.loraSelect.disabled = true;
    elements.addLoraButton.disabled = true;
    showNotice(error.message);
  }
}

function fillRemoteSelect(select, items) {
  select.replaceChildren();
  if (!items.length) {
    const option = document.createElement("option");
    option.value = "";
    uiText(option, "No remote models found");
    select.appendChild(option);
    select.disabled = true;
    return;
  }
  for (const item of items) {
    const option = document.createElement("option");
    option.value = item.id || item.name;
    option.textContent = `${item.name}${item.source ? ` · ${item.source}` : ""}`;
    if (item.installed) uiText(option, "{name} · installed", { name: option.textContent });
    option.dataset.installed = item.installed ? "true" : "false";
    select.appendChild(option);
  }
  select.disabled = false;
}

function storageSelect(kind) {
  return {
    checkpoint: elements.remoteCheckpointSelect,
    diffusion_model: elements.remoteDiffusionSelect,
    lora: elements.remoteLoraSelect,
    vae: elements.remoteVaeSelect,
    concept_model: elements.remoteConceptSelect,
  }[kind];
}

function updateStorageButtons() {
  $$(".storage-pull-button").forEach((button) => {
    const selected = storageSelect(button.dataset.kind)?.selectedOptions?.[0];
    const installed = selected?.dataset.installed === "true";
    const targets = state.remoteStorage?.targets;
    const missingTarget = targets && !targets[button.dataset.kind === "concept_model" ? "concept" : "image"];
    button.disabled = !state.remoteStorage?.enabled || !selected?.value || installed || missingTarget;
    uiText(button, installed ? "Installed" : "Download");
  });
}

function renderCloudConfiguration(data) {
  state.cloudConfiguration = data;
  $$("[data-cloud-storage]").forEach((panel) => panel.classList.toggle("hidden", !data.enabled));
  uiText($("#configureCloudButton"), data.enabled ? "Manage cloud configuration" : "Enable cloud storage");
  uiText($("#cloudConfigurationSummary"), data.enabled
    ? "Cloud storage is enabled. Model downloads use the selected Forge nodes."
    : "Import an rclone configuration and validate a connection to enable cloud storage.");
  const select = $("#cloudRemoteSelect");
  const current = select.value || data.selection?.connection;
  select.replaceChildren();
  const remotes = (data.remotes || []).filter((remote) => remote.type !== "union");
  for (const remote of remotes) {
    const option = document.createElement("option");
    option.value = remote.name;
    option.textContent = `${remote.name} (${remote.type})`;
    select.append(option);
  }
  if (remotes.some((remote) => remote.name === current)) select.value = current;
  $("#rcloneExecutable").value = data.binary || "";
  $("#cloudConnectionControls").classList.toggle("hidden", !remotes.length);
  $("#saveCloudConfiguration").disabled = !remotes.length;

  const browser = $("#cloudBrowseRemote");
  const active = data.active_remotes || [];
  const preferred = browser.value || data.selection?.connection;
  browser.replaceChildren();
  for (const remote of active) {
    const option = document.createElement("option");
    option.value = remote;
    option.textContent = remote;
    browser.append(option);
  }
  if (active.includes(preferred)) browser.value = preferred;
  $("#browseCloudRoot").disabled = !active.length;
  if (data.enabled && !state.pathsLoaded) {
    for (const field of $$("[data-path-kind]")) {
      field.value = modelDirectoryPaths(data, field.dataset.pathKind).join("\n");
    }
    $("#dataBackupPath").value = data.paths?.backup_remote || "";
    state.pathsLoaded = true;
  }
}

function modelDirectoryPaths(data, kind) {
  return (kind === "concept_model" ? data.paths?.concept_manual : data.paths?.image_manual?.[kind]) || [];
}

async function loadCloudConfiguration() {
  if (state.cloudConfigurationBusy) return;
  const epoch = ++state.cloudConfigurationEpoch;
  try {
    const data = await api("/api/storage/config");
    if (epoch !== state.cloudConfigurationEpoch) return;
    renderCloudConfiguration(data);
    if (data.enabled) await Promise.all([loadRemoteStorage(), loadBackup(), loadRestorePoints()]);
  } catch (error) {
    if (epoch !== state.cloudConfigurationEpoch) return;
    $$("[data-cloud-storage]").forEach((panel) => panel.classList.add("hidden"));
    $("#cloudConfigurationMessage").textContent = t(error.message);
  }
}

async function cloudConfigurationAction(operation) {
  if (state.cloudConfigurationBusy) return;
  state.cloudConfigurationBusy = true;
  state.cloudConfigurationEpoch++;
  const controls = $$("#cloudConfigurationEditor button, #cloudConfigurationEditor input, #cloudConfigurationEditor select");
  const disabled = controls.map((control) => control.disabled);
  controls.forEach((control) => { control.disabled = true; });
  uiText($("#cloudConfigurationMessage"), "Checking cloud configuration…");
  try { await operation(); }
  catch (error) { i18n.unbind($("#cloudConfigurationMessage")); $("#cloudConfigurationMessage").textContent = t(error.message); }
  finally {
    controls.forEach((control, index) => { control.disabled = disabled[index]; });
    $("#saveCloudConfiguration").disabled = !state.cloudConfiguration?.remotes?.some((remote) => remote.type !== "union");
    state.cloudConfigurationBusy = false;
  }
}

async function importCloudConnections(event) {
  event.preventDefault();
  await cloudConfigurationAction(async () => {
    const file = $("#rcloneConfigFile").files?.[0];
    if (!file || file.size > 45000) throw new Error(t("Choose a rclone.conf file smaller than 45 KB"));
    const data = await api("/api/storage/config/import", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ content: await file.text() }) });
    renderCloudConfiguration(data);
    $("#rcloneConfigFile").value = "";
    uiText($("#cloudConfigurationMessage"), "Connections imported. Choose a connection to validate.");
  });
}

function renderCloudDirectory(path, directories) {
  state.cloudBrowserPath = path;
  $("#cloudBrowserPath").textContent = path;
  $("#cloudDirectoryUp").disabled = !path || path.endsWith(":");
  $("#useCloudDirectory").disabled = !path || path.endsWith(":");
  const list = $("#cloudDirectoryList");
  list.replaceChildren();
  for (const name of directories) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "ghost-button";
    button.textContent = name;
    button.addEventListener("click", () => { void browseCloudDirectory(path + (path.endsWith(":") ? "" : "/") + name); });
    list.append(button);
  }
  uiText($("#cloudDirectoryMessage"), path && !directories.length
    ? (path.endsWith(":") ? "No buckets found." : "No subfolders found.") : "");
}

let cloudBrowseRequest = 0;
async function browseCloudDirectory(path) {
  const request = ++cloudBrowseRequest;
  const revision = state.cloudConfiguration.active_revision;
  uiText($("#cloudDirectoryMessage"), "Loading folders…");
  try {
    const data = await api("/api/storage/config/browse", { method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ revision, path, active: true }) });
    if (request === cloudBrowseRequest && revision === state.cloudConfiguration.active_revision) {
      renderCloudDirectory(data.path, data.directories);
    }
  } catch (error) {
    if (request === cloudBrowseRequest) {
      const message = $("#cloudDirectoryMessage");
      i18n.unbind(message);
      message.textContent = t(error.message);
    }
  }
}

async function saveCloudConfiguration() {
  await cloudConfigurationAction(async () => {
    const connection = $("#cloudRemoteSelect").value;
    const data = await api("/api/storage/config/save", { method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ revision: state.cloudConfiguration.revision, connection, binary: $("#rcloneExecutable").value.trim() }) });
    state.pathsLoaded = false;
    renderCloudConfiguration(data);
    $("#cloudBrowseRemote").value = connection;
    cloudBrowseRequest++;
    renderCloudDirectory(connection + ":", data.buckets || []);
    clearRemoteModels();
    uiText(elements.storageSummary, "Configure a model directory or scan your saved directories.");
    $("#cloudConfigurationEditor").classList.add("hidden");
    $("#configureCloudButton").setAttribute("aria-expanded", "false");
    uiText($("#cloudConfigurationMessage"), "Cloud configuration saved and active.");
    showNotice(t("Cloud configuration saved and active."), "success");
  });
}

function clearRemoteModels() {
  if (state.remoteScanTimer) window.clearTimeout(state.remoteScanTimer);
  state.remoteScanTimer = null;
  state.remoteStorage = null;
  for (const kind of ["checkpoint", "diffusion_model", "lora", "vae", "concept_model"]) {
    fillRemoteSelect(storageSelect(kind), []);
  }
  elements.refreshStorageButton.disabled = false;
  updateStorageButtons();
}

async function loadRemoteStorage(force = false) {
  if (!state.cloudConfiguration?.enabled) return;
  const configuration = state.cloudConfiguration;
  const configured = configuration.paths;
  if (configured?.explicit_paths && !configured.concept_manual.length &&
      !Object.values(configured.image_manual).some((paths) => paths.length)) {
    clearRemoteModels();
    uiText(elements.storageSummary, "Configure a model directory to scan cloud models.");
    return;
  }
  if (state.remoteScanTimer) { window.clearTimeout(state.remoteScanTimer); state.remoteScanTimer = null; }
  try {
    if (force) uiText(elements.storageSummary, "Scanning remote model directories…");
    let scan = await api("/api/storage/scan");
    if (force || scan.status === "idle") {
      scan = await api("/api/storage/scan", { method: "POST",
        headers: { "Content-Type": "application/json" }, body: "{}" });
    }
    elements.refreshStorageButton.disabled = scan.status === "running";
    if (scan.status === "failed") throw new Error(scan.error || t("Remote scan failed"));
    if (scan.status === "running") {
      uiText(elements.storageSummary, "Scanning remote model directories…");
      state.remoteScanTimer = window.setTimeout(() => { void loadRemoteStorage(); }, 3000);
      if (!scan.result) return;
    }
    const data = scan.result;
    if (!data) throw new Error(t("Remote scan returned no data"));
    if (force && !data.enabled) showNotice(t("Remote storage is disabled in local mode. Configure the rclone backend to enable it."));
    state.remoteStorage = data;
    const image = data.image || {};
    fillRemoteSelect(elements.remoteCheckpointSelect, image.checkpoint || []);
    fillRemoteSelect(elements.remoteDiffusionSelect, image.diffusion_model || []);
    fillRemoteSelect(elements.remoteLoraSelect, image.lora || []);
    fillRemoteSelect(elements.remoteVaeSelect, image.vae || []);
    fillRemoteSelect(elements.remoteConceptSelect, data.concept?.models || []);
    if (scan.status === "completed" && configured && !configured.explicit_paths && data.paths) {
      for (const field of $$("[data-path-kind]")) {
        const kind = field.dataset.pathKind;
        const previous = modelDirectoryPaths(configuration, kind);
        if (field.value !== previous.join("\n")) continue;
        const discovered = kind === "concept_model" ? [] : data.paths.discovered?.[kind] || [];
        field.value = [...new Set([...previous, ...discovered])].join("\n");
      }
    }
    if (scan.status !== "running") uiText(elements.storageSummary, data.enabled
      ? "Cloud storage is connected. Downloads use the selected Forge nodes."
      : "Remote storage is disabled in local mode. Configure the rclone backend to enable it.");
    const unclassified = data.paths?.unclassified_image_sources || [];
    if (data.enabled && scan.status !== "running" && unclassified.length) {
      uiText(elements.storageSummary, "No recognized model folders in: {paths}. Choose a model type for these directories in Cloud storage configuration.",
        {paths: unclassified.join(", ")});
    }
    updateStorageButtons();
    const jobs = await api("/api/storage/jobs");
    const active = jobs.job;
    if (active) {
      renderStorageJob(active);
      if (["queued", "running"].includes(active.status) && state.storagePollJobId !== active.job_id) {
        void pollStorageJob(active.job_id).catch((error) => {
          showNotice(error.message);
          updateStorageButtons();
        });
      }
    }
  } catch (error) {
    state.remoteStorage = null;
    elements.refreshStorageButton.disabled = false;
    i18n.unbind(elements.storageSummary);
    elements.storageSummary.textContent = error.message;
    $$(".storage-pull-button").forEach((button) => { button.disabled = true; });
  }
}

async function saveCloudPaths(event, paths, saved, refresh) {
  event.preventDefault();
  const button = event.submitter || event.currentTarget.querySelector("button[type=submit]");
  button.disabled = true;
  try {
    const data = await api("/api/storage/config/paths", { method: "POST",
      headers: { "Content-Type": "application/json" }, body: JSON.stringify(paths) });
    state.cloudConfiguration = data;
    showNotice(t(saved), "success");
    await refresh();
  } catch (error) { showNotice(error.message); }
  finally { button.disabled = false; }
}

function saveRemotePaths(event) {
  const directories = (value) => value.split(/\r?\n/).map((path) => path.trim()).filter(Boolean);
  const paths = { image_manual: {}, concept_manual: [] };
  for (const input of $$("[data-path-kind]")) {
    const kind = input.dataset.pathKind;
    if (kind === "concept_model") paths.concept_manual = directories(input.value);
    else paths.image_manual[kind] = directories(input.value);
  }
  return saveCloudPaths(event, paths, "Model directories saved.",
    () => Promise.all([loadRemoteStorage(true), loadBackup()]));
}

async function loadBackup() {
  if (!state.cloudConfiguration?.enabled) return;
  try {
    const data = await api("/api/backup/resources");
    elements.backupFiles.replaceChildren();
    elements.startBackupButton.disabled = !data.enabled;
    elements.backupMemory.disabled = !data.enabled || !data.memory || !data.remote;
    if (elements.backupMemory.disabled) elements.backupMemory.checked = false;
    if (data.enabled) uiText(elements.backupSummary, data.remote
      ? "{count} local files found. Data backup target: {remote}. Character JSON and SQLite are saved together."
      : "Data backup destination is not configured. Models can still be uploaded to their configured directories.",
      { count: data.files.length, remote: data.remote });
    else uiText(elements.backupSummary, "Enable rclone storage to upload backups.");
    if (data.enabled) {
      const outputs = data.files.filter((file) => file.name.startsWith("outputs/"));
      const pending = outputs.filter((file) => !file.backed_up).length;
      const folder = document.createElement("label");
      folder.className = "backup-file backup-output-folder";
      const checkbox = document.createElement("input");
      checkbox.type = "checkbox";
      checkbox.id = "backupOutputs";
      checkbox.checked = Boolean(data.remote) && pending > 0;
      checkbox.disabled = !data.remote || !outputs.length;
      const description = document.createElement("span");
      uiText(description, !outputs.length ? "Outputs folder · no files"
        : pending ? "Outputs folder · {count} files · {size} · {pending} pending"
          : "Outputs folder · {count} files · {size} · up to date",
      { count: outputs.length, size: formatBytes(outputs.reduce((sum, file) => sum + file.bytes, 0)), pending });
      folder.append(checkbox, description);
      elements.backupFiles.append(folder);
    }
    for (const file of data.files) {
      if (file.name.startsWith("outputs/")) continue;
      const label = document.createElement("label");
      label.className = "backup-file";
      const checkbox = document.createElement("input");
      checkbox.type = "checkbox";
      checkbox.className = "backup-choice";
      checkbox.value = file.name;
      checkbox.checked = !file.backed_up;
      const description = document.createElement("span");
      uiText(description, file.backed_up ? "{name} · {size} · same size remotely" : "{name} · {size} · needs upload",
        { name: file.name, size: formatBytes(file.bytes) });
      label.append(checkbox, description);
      if (file.targets?.length) {
        const target = document.createElement("select");
        target.className = "backup-target";
        uiAttr(target, "aria-label", "Upload destination for {name}", { name: file.name });
        for (const path of file.targets) {
          const option = document.createElement("option"); option.value = path; option.textContent = path;
          target.append(option);
        }
        label.append(target);
      } else {
        const hint = document.createElement("span");
        uiText(hint, file.name.startsWith("models/") ? "Configure a writable directory for this model type."
          : "Set a data backup destination first.");
        label.append(hint);
        checkbox.checked = false;
        checkbox.disabled = true;
      }
      elements.backupFiles.append(label);
    }
    const active = (await api("/api/backup/jobs")).job;
    if (active) {
      renderBackupJob(active);
      if (["queued", "running"].includes(active.status) && state.backupPollJobId !== active.job_id) {
        void pollBackupJob(active.job_id);
      }
    }
  } catch (error) {
    i18n.unbind(elements.backupSummary);
    elements.backupSummary.textContent = error.message;
    elements.startBackupButton.disabled = true;
  }
}

function renderBackupJob(job) {
  state.backupJob = job;
  const progress = job.progress || {};
  elements.backupProgress.classList.remove("hidden");
  elements.backupProgressBar.value = Number(progress.percent) || 0;
  uiText(elements.backupJobStatus, "{status}: {current}",
    { status: t(job.status), current: job.current ? t(job.current) : t("preparing") });
  uiText(elements.backupProgressDetail, "{done}/{total} files · {copied} / {size}",
    { done: progress.completed || 0, total: progress.total || 0,
      copied: formatBytes(progress.bytes_completed || 0), size: formatBytes(progress.bytes_total || 0) });
  if (job.status === "failed") uiText(elements.backupJobStatus, job.error || "Upload failed");
}

async function pollBackupJob(jobId) {
  state.backupPollJobId = jobId;
  try {
    while (true) {
      const job = (await api(`/api/backup/jobs?job_id=${encodeURIComponent(jobId)}`)).job;
      if (!job) throw new Error(t("Backup job disappeared"));
      renderBackupJob(job);
      if (["completed", "failed"].includes(job.status)) {
        if (job.status === "completed") await loadBackup();
        else showNotice(job.error || t("Backup upload failed"));
        return;
      }
      await new Promise((resolve) => setTimeout(resolve, 1500));
    }
  } catch (error) {
    showNotice(error.message);
  } finally {
    state.backupPollJobId = null;
    elements.startBackupButton.disabled = false;
  }
}

async function startBackup() {
  const names = $$(".backup-choice:checked").map((input) => input.value);
  const targets = Object.fromEntries($$(".backup-choice:checked").map((input) =>
    [input.value, input.closest("label")?.querySelector(".backup-target")?.value || ""]));
  const memory = elements.backupMemory.checked;
  const outputs = Boolean($("#backupOutputs")?.checked);
  if (!names.length && !memory && !outputs) return showNotice(t("Select a file, outputs folder, or Memory snapshot first."));
  elements.startBackupButton.disabled = true;
  try {
    const data = await api("/api/backup/upload", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ names, memory, outputs, targets }),
    });
    elements.backupMemory.checked = false;
    await pollBackupJob(data.job.job_id);
  } catch (error) {
    showNotice(error.message);
    elements.startBackupButton.disabled = false;
  }
}

async function loadRestorePoints() {
  if (!state.cloudConfiguration?.enabled) return;
  try {
    const { points } = await api("/api/backup/restore-points");
    elements.restorePointSelect.replaceChildren();
    for (const point of points) {
      const option = document.createElement("option"); option.value = point.id;
      uiText(option, "{date} · {count} characters · {size}",
        { date: point.created_at || point.id, count: point.subjects, size: formatBytes(point.bytes) });
      elements.restorePointSelect.append(option);
    }
    elements.startRestoreButton.disabled = !points.length;
  } catch (error) {
    elements.startRestoreButton.disabled = true;
    if (state.remoteStorage?.enabled) showNotice(error.message);
  }
}

async function startRestore() {
  const id = elements.restorePointSelect.value;
  if (!id || !window.confirm(t("Replace local character JSON and SQLite with this backup? Current data will be kept in Data/Recovery. Restart EverSpark after restore."))) return;
  elements.startRestoreButton.disabled = true;
  try {
    const data = await api("/api/backup/restore", { method: "POST",
      headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id }) });
    await pollBackupJob(data.job.job_id);
  } catch (error) { showNotice(error.message); }
  finally { elements.startRestoreButton.disabled = false; }
}

function renderStorageJob(job) {
  state.storageJob = job;
  const progress = job.progress || {};
  const percent = Math.max(0, Math.min(100, Number(progress.percent) || 0));
  const completedBytes = Number(progress.bytes_completed) || 0;
  const totalBytes = Number(progress.bytes_total) || 0;
  const speed = Number(progress.speed_bytes_per_second) || 0;
  const eta = Number(progress.eta_seconds) || 0;
  elements.storageProgress.classList.remove("hidden");
  elements.storageProgressBar.value = percent;
  uiText(elements.storageJobStatus, "{name}: {status} · {percent}%",
    { name: job.name, status: t(job.status), percent: percent.toFixed(1) });
  const parts = [];
  if (totalBytes) parts.push(`${formatBytes(completedBytes)} / ${formatBytes(totalBytes)}`);
  if (speed && ["queued", "running"].includes(job.status)) parts.push(`${formatBytes(speed)}/s`);
  if (eta && ["queued", "running"].includes(job.status)) parts.push(t("ETA {time}", { time: formatDuration(eta) }));
  if (progress.total) parts.push(t("{count} files", { count: `${progress.completed || 0}/${progress.total}` }));
  elements.storageProgressDetail.textContent = parts.join(" · ");
  if (job.target_node_id) elements.storageProgressDetail.textContent += ` · ${job.target_forge} · ${job.target_node_id.slice(0, 8)}`;
}

async function pollStorageJob(jobId) {
  state.storagePollJobId = jobId;
  try {
    while (true) {
      const data = await api(`/api/storage/jobs?job_id=${encodeURIComponent(jobId)}`);
      const job = data.job;
      if (!job) throw new Error(t("Remote download job disappeared"));
      renderStorageJob(job);
      if (job.status === "completed") {
        state.storagePollJobId = null;
        await Promise.all([loadRemoteStorage(true), loadResources()]);
        return;
      }
      if (job.status === "failed") throw new Error(job.error || t("Remote download failed"));
      await new Promise((resolve) => setTimeout(resolve, 1000));
    }
  } finally {
    if (state.storagePollJobId === jobId) state.storagePollJobId = null;
  }
}

async function pullRemoteResource(button) {
  const kind = button.dataset.kind;
  const name = storageSelect(kind)?.value;
  if (!name) return;
  $$(".storage-pull-button").forEach((item) => { item.disabled = true; });
  renderStorageJob({
    name,
    status: "queued",
    progress: { percent: 0, bytes_completed: 0, bytes_total: 0 },
  });
  try {
    const data = await api("/api/storage/pull", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ kind, name }),
    });
    await pollStorageJob(data.job.job_id);
  } catch (error) {
    i18n.unbind(elements.storageJobStatus);
    elements.storageJobStatus.textContent = error.message;
    showNotice(error.message);
    updateStorageButtons();
  }
}

function setDirectDownloadControls(running) {
  $$(".direct-download-start").forEach((button) => { button.disabled = running; });
  elements.cancelDirectDownload.disabled = !running;
}

function renderDirectDownloadJob(job) {
  state.directDownloadJob = job;
  const progress = job.progress || {};
  const percent = Math.max(0, Math.min(100, Number(progress.percent) || 0));
  const completed = Number(progress.bytes_completed) || 0;
  const total = Number(progress.bytes_total) || 0;
  const speed = Number(progress.speed_bytes_per_second) || 0;
  const eta = Number(progress.eta_seconds) || 0;
  const running = ["queued", "downloading"].includes(job.status);
  const active = ["queued", "downloading", "registering"].includes(job.status);
  elements.directDownloadProgress.classList.remove("hidden");
  if (total) {
    elements.directDownloadProgressBar.value = percent;
  } else {
    elements.directDownloadProgressBar.removeAttribute("value");
  }
  uiText(elements.directDownloadStatus, "{name}: {status}{progress}",
    { name: job.name, status: t(job.status), progress: total ? ` · ${percent.toFixed(1)}%` : "" });
  const parts = [];
  if (job.target_node_id) parts.push(`${job.target_forge} · ${job.target_node_id.slice(0, 8)}`);
  if (total) parts.push(`${formatBytes(completed)} / ${formatBytes(total)}`);
  else if (completed) parts.push(formatBytes(completed));
  if (speed && running) parts.push(`${formatBytes(speed)}/s`);
  if (eta && running) parts.push(t("ETA {time}", { time: formatDuration(eta) }));
  if (job.status === "registering") parts.push(t("Registering {name} with Ollama", { name: job.runtime_name || t("Model") }));
  if (job.error) parts.push(job.error);
  elements.directDownloadDetail.textContent = parts.join(" · ");
  elements.cancelDirectDownload.classList.toggle("hidden", !running);
  elements.retryDirectDownload.classList.toggle("hidden", !["failed", "cancelled"].includes(job.status));
  setDirectDownloadControls(active);
}

async function pollDirectDownload(jobId) {
  state.directDownloadPollJobId = jobId;
  try {
    while (true) {
      const data = await api(`/api/downloads/jobs?job_id=${encodeURIComponent(jobId)}`);
      const job = data.job;
      if (!job) throw new Error(t("Direct download job disappeared"));
      renderDirectDownloadJob(job);
      if (job.status === "completed") {
        state.directDownloadPollJobId = null;
        await loadResources();
        return;
      }
      if (["failed", "cancelled"].includes(job.status)) return;
      await new Promise((resolve) => setTimeout(resolve, 800));
    }
  } finally {
    if (state.directDownloadPollJobId === jobId) state.directDownloadPollJobId = null;
  }
}

async function startDirectDownload(kind, url, filename = "", runtimeName = "") {
  hideNotice();
  setDirectDownloadControls(true);
  try {
    const data = await api("/api/downloads", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ kind, url, filename, runtime_name: runtimeName }),
    });
    renderDirectDownloadJob(data.job);
    await pollDirectDownload(data.job.job_id);
  } catch (error) {
    setDirectDownloadControls(false);
    showNotice(error.message);
  }
}

async function loadDirectDownload() {
  try {
    const data = await api("/api/downloads/jobs");
    if (!data.job) return;
    renderDirectDownloadJob(data.job);
    if (["queued", "downloading", "registering"].includes(data.job.status)
        && state.directDownloadPollJobId !== data.job.job_id) {
      await pollDirectDownload(data.job.job_id);
    }
  } catch (error) {
    showNotice(error.message);
  }
}

async function cancelDirectDownload() {
  const job = state.directDownloadJob;
  if (!job) return;
  try {
    await api("/api/downloads/cancel", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ job_id: job.job_id }),
    });
  } catch (error) {
    showNotice(error.message);
  }
}

async function retryDirectDownload() {
  const job = state.directDownloadJob;
  if (!job) return;
  try {
    const data = await api("/api/downloads/retry", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ job_id: job.job_id }),
    });
    renderDirectDownloadJob(data.job);
    await pollDirectDownload(data.job.job_id);
  } catch (error) {
    showNotice(error.message);
  }
}

function resetModelServiceForm() {
  elements.modelServiceForm.reset();
  elements.modelServiceId.value = "";
  uiText($("#modelServiceFormTitle"), "Add model service");
  $("#cancelModelServiceEdit").classList.add("hidden");
}

function useDeepSeekPreset() {
  resetModelServiceForm();
  elements.modelServiceName.value = "DeepSeek";
  elements.modelServiceUrl.value = "https://api.deepseek.com/v1";
  elements.modelServiceModel.value = "deepseek-flash";
  elements.modelServiceKey.focus();
}

function modelServicePayload() {
  return {
    id: elements.modelServiceId.value,
    name: elements.modelServiceName.value.trim(),
    base_url: elements.modelServiceUrl.value.trim(),
    model: elements.modelServiceModel.value.trim(),
    api_key: elements.modelServiceKey.value,
  };
}

async function modelServiceRequest(path, payload) {
  return api(`/api/concept/connections/${path}`, {
    method: "POST", headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
}

function renderModelConnections() {
  elements.modelServiceList.replaceChildren();
  for (const connection of state.modelConnections) {
    const card = document.createElement("article");
    card.className = "model-service-card";
    const heading = document.createElement("h3");
    heading.textContent = connection.name;
    const model = document.createElement("p");
    model.textContent = `${connection.type === "ollama" ? "Ollama" : "OpenAI Compatible"} · ${connection.model}`;
    const detail = document.createElement("p");
    uiText(detail, connection.id === state.defaultModelService ? "Default model service" :
      (connection.builtin ? "Built-in connection" : "API Key saved on server"));
    card.append(heading, model, detail);
    if (connection.base_url) {
      const url = document.createElement("p");
      url.textContent = connection.base_url;
      card.appendChild(url);
    }
    const actions = document.createElement("div");
    actions.className = "model-service-card-actions";
    if (connection.id !== state.defaultModelService) {
      const setDefault = document.createElement("button");
      setDefault.type = "button";
      setDefault.className = "secondary-button";
      uiText(setDefault, "Set as default");
      setDefault.addEventListener("click", async () => {
        try {
          await modelServiceRequest("default", { id: connection.id });
          await Promise.all([loadModelConnections(), loadResources()]);
          elements.conceptProviderSelect.value = connection.id;
          updateConceptModels();
        } catch (error) { showNotice(error.message); }
      });
      actions.appendChild(setDefault);
    }
    if (!connection.builtin) {
      const edit = document.createElement("button");
      edit.type = "button";
      edit.className = "secondary-button";
      uiText(edit, "Edit connection");
      edit.addEventListener("click", () => {
        elements.modelServiceId.value = connection.id;
        elements.modelServiceName.value = connection.name;
        elements.modelServiceUrl.value = connection.base_url;
        elements.modelServiceModel.value = connection.model;
        elements.modelServiceKey.value = "";
        uiText($("#modelServiceFormTitle"), "Edit model service");
        $("#cancelModelServiceEdit").classList.remove("hidden");
        elements.modelServiceName.focus();
      });
      const remove = document.createElement("button");
      remove.type = "button";
      remove.className = "ghost-button danger-button";
      uiText(remove, "Remove connection");
      remove.addEventListener("click", async () => {
        if (!window.confirm(t("Remove this model connection?"))) return;
        try {
          await modelServiceRequest("remove", { id: connection.id });
          if (elements.modelServiceId.value === connection.id) resetModelServiceForm();
          await Promise.all([loadModelConnections(), loadResources()]);
        } catch (error) { showNotice(error.message); }
      });
      actions.append(edit, remove);
    }
    card.appendChild(actions);
    elements.modelServiceList.appendChild(card);
  }
}

async function loadModelConnections() {
  try {
    const data = await api("/api/concept/connections");
    state.modelConnections = data.connections || [];
    state.defaultModelService = data.default;
    renderModelConnections();
  } catch (error) { showNotice(error.message); }
}

async function saveModelService(event) {
  event.preventDefault();
  hideNotice();
  const button = $("#saveModelService");
  button.disabled = true;
  try {
    await modelServiceRequest("save", modelServicePayload());
    resetModelServiceForm();
    await Promise.all([loadModelConnections(), loadResources()]);
    showNotice(t("Model connection saved."), "success");
  } catch (error) { showNotice(error.message); }
  finally { button.disabled = false; }
}

async function testModelService() {
  hideNotice();
  const button = $("#testModelService");
  button.disabled = true;
  try {
    const started = await modelServiceRequest("test", modelServicePayload());
    if (!started.job?.id) throw new Error(t("Model connection test did not start."));
    showNotice(t("Testing model connection..."), "info");
    const deadline = Date.now() + 150000;
    let failures = 0;
    while (Date.now() < deadline) {
      await new Promise((resolve) => setTimeout(resolve, 1500));
      let job;
      try {
        const response = await api(`/api/concept/connections/test/jobs?job_id=${encodeURIComponent(started.job.id)}`);
        job = response.job;
        failures = 0;
      } catch (error) {
        if (transientApiError(error) && ++failures < 4) continue;
        throw error;
      }
      if (job?.status === "completed") {
        showNotice(t("Model connection works."), "success");
        return;
      }
      if (job?.status === "failed") throw new Error(job.error || t("Model connection test failed."));
      if (job?.status !== "running") throw new Error(t("Invalid model connection test status."));
    }
    throw new Error(t("Model connection test timed out."));
  } catch (error) { showNotice(error.message); }
  finally { button.disabled = false; }
}

function setAssetTab(name) {
  if (!["characters", "images", "audio"].includes(name)) return;
  state.assetTab = name;
  $$("[data-asset-tab]").forEach((button) => {
    const active = button.dataset.assetTab === name;
    button.classList.toggle("active", active);
    button.setAttribute("aria-selected", String(active));
    button.tabIndex = active ? 0 : -1;
  });
  $$("[data-asset-panel]").forEach((panel) => panel.classList.toggle("active", panel.dataset.assetPanel === name));
  $("#refreshHistoryButton").classList.toggle("hidden", name === "characters");
  if (name === "characters") { void loadSubjects(); void loadCloudConfiguration(); }
  else void loadHistory();
}

function setComputeTab(name) {
  if (!["machines", "offers", "runtime"].includes(name)) return;
  state.computeTab = name;
  $$("[data-compute-tab]").forEach((button) => {
    const active = button.dataset.computeTab === name;
    button.classList.toggle("active", active);
    button.setAttribute("aria-selected", String(active));
    button.tabIndex = active ? 0 : -1;
  });
  $$("[data-compute-panel]").forEach((panel) => panel.classList.toggle("active", panel.dataset.computePanel === name));
  if (name === "runtime") loadRuntime();
  if (name === "machines") { nodeConnection.refresh(); loadMachines(); loadVastBalance(); }
  if (name === "offers") { nodeConnection.refresh(); loadVastBalance(); loadVastOffers(); loadVastGpuNames(); }
}

function computePanelVisible(name) {
  return $("#computeView").classList.contains("active") && $(`#${name}View`).classList.contains("active");
}

function setSettingsTab(name) {
  if (!["models", "connections", "storage", "plugins"].includes(name)) return;
  state.settingsTab = name;
  $$("[data-settings-tab]").forEach((button) => {
    const active = button.dataset.settingsTab === name;
    button.classList.toggle("active", active);
    button.setAttribute("aria-selected", String(active));
    button.tabIndex = active ? 0 : -1;
  });
  $$("[data-settings-panel]").forEach((panel) => panel.classList.toggle("active", panel.dataset.settingsPanel === name));
  if (name === "models") loadModelConnections();
  if (name === "connections") { nodeConnection.refresh(); loadMachines(); }
  if (name === "storage") void loadCloudConfiguration();
  if (name === "plugins") void window.EverSparkLoraPlugin.status();
}

function setView(name) {
  // Old callers still reach the relocated functions through these aliases.
  if (name === "subjects" || name === "history") {
    state.assetTab = name === "subjects" ? "characters" : "images";
    name = "assets";
  }
  if (name === "machines" || name === "runtime") {
    state.computeTab = name;
    name = "compute";
  }
  if (name === "storage") name = "resources";
  const settingsAliases = { models: "models", "machine-configuration": "connections", "storage-configuration": "storage" };
  if (settingsAliases[name]) {
    state.settingsTab = settingsAliases[name];
    name = "settings";
  }
  if (!viewCopy[name]) return;
  $$(".nav-item").forEach((button) => button.classList.toggle("active", button.dataset.view === name));
  $$("[data-view-panel]").forEach((panel) => panel.classList.toggle("active", panel.dataset.viewPanel === name));
  uiText($("#viewEyebrow"), viewCopy[name][0]);
  uiText($("#viewTitle"), viewCopy[name][1]);
  if (name === "about") void loadAbout();
  if (name === "lora") void window.EverSparkLoraPlugin.open();
  if (name === "assets") setAssetTab(state.assetTab);
  if (name === "compute") setComputeTab(state.computeTab);
  if (name === "settings") setSettingsTab(state.settingsTab);
  if (name === "resources") Promise.all([loadCloudConfiguration(), loadDirectDownload()]);
}

function machineMessage(message, style = "") {
  const empty = document.createElement("p");
  empty.className = `machine-empty ${style}`.trim();
  uiText(empty, message);
  elements.vastInstanceList.replaceChildren(empty);
}

function offerMessage(message, style = "") {
  const empty = document.createElement("p");
  empty.className = `machine-empty ${style}`.trim();
  uiText(empty, message);
  elements.vastOfferList.replaceChildren(empty);
}

async function loadVastGpuNames() {
  try {
    const result = await api("/api/machines/vast/gpu-names");
    const options = (result.gpu_names || []).map((name) => {
      const option = document.createElement("option");
      option.value = name;
      return option;
    });
    $("#vastGpuNames").replaceChildren(...options);
  } catch (_) {
    // The text field still accepts a model if the catalog is unavailable.
  }
}

function activeOfferFilters(filters) {
  const labels = [t("On-demand"), t("Verified"), t("Rentable"), t("NVIDIA")];
  const names = {
    gpu_name: "GPU model", num_gpus: "GPU count", min_gpu_ram_gb: "Minimum VRAM (GB)",
    country: "Country/region code", max_hourly_usd: "Maximum $/hour",
    min_reliability: "Minimum reliability", disk_gb: "Disk size (GB)",
  };
  for (const [key, label] of Object.entries(names)) {
    if (filters[key] != null && filters[key] !== "") labels.push(`${t(label)}: ${filters[key]}`);
  }
  return labels.join(" · ");
}

function renderOffer(offer, diskGb) {
  const card = document.createElement("article");
  card.className = "machine-card";
  const title = document.createElement("h3");
  uiText(title, "{count} × {model}", { count: offer.num_gpus || 0, model: offer.gpu_name || { i18nKey: "GPU unknown" } });
  const price = document.createElement("p");
  price.className = "machine-state";
  uiText(price, Number.isFinite(Number(offer.dph_total)) && offer.dph_total != null
    ? "${price} / hour" : "Price unavailable", { price: Number(offer.dph_total).toFixed(3) });
  const location = document.createElement("p");
  uiText(location, "{value}", { value: offer.geolocation || { i18nKey: "Location unknown" } });
  const memory = document.createElement("p");
  uiText(memory, offer.gpu_ram != null && Number.isFinite(Number(offer.gpu_ram))
    ? "{size} GB VRAM / GPU" : "VRAM unknown", { size: (Number(offer.gpu_ram) / 1000).toFixed(1) });
  const reliability = document.createElement("p");
  uiText(reliability, offer.reliability != null && Number.isFinite(Number(offer.reliability))
    ? "Reliability: {percent}%" : "Reliability unknown", { percent: (Number(offer.reliability) * 100).toFixed(1) });
  const details = document.createElement("details");
  const summary = document.createElement("summary");
  uiText(summary, "Offer details");
  const id = document.createElement("p");
  uiText(id, "Offer ID: {id}", { id: offer.id });
  const disk = document.createElement("p");
  uiText(disk, "Available disk: {size} GB", { size: offer.disk_space ?? "?" });
  const transfer = document.createElement("p");
  const up = offer.inet_up_cost == null ? "?" : Number(offer.inet_up_cost).toFixed(3);
  const down = offer.inet_down_cost == null ? "?" : Number(offer.inet_down_cost).toFixed(3);
  uiText(transfer, "Upload / download: ${up} / ${down} per GB", { up, down });
  details.append(summary, id, disk, transfer);
  const rent = document.createElement("button");
  rent.className = "secondary-button";
  uiText(rent, "Configure and rent");
  rent.disabled = Number(offer.cuda_max_good) < 12.8 || !Number.isFinite(Number(offer.cuda_max_good));
  rent.addEventListener("click", async () => {
    const summary = `${t("Rent this on-demand Pod?")}\n${title.textContent} · ${location.textContent}\n${price.textContent} · ${diskGb} GB\nnvidia/cuda:12.8.0-cudnn-runtime-ubuntu22.04`;
    if (!window.confirm(summary)) return;
    rent.disabled = true;
    try {
      const result = await api("/api/machines/vast/rent", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ offer_id: offer.id, require_agent: true }),
      });
      showNotice(`Vast #${result.instance_id} · ${t("Loading machines…")}`, "success");
      await loadMachines();
      void nodeConnection.refresh();
      void loadVastBalance();
    } catch (error) { showNotice(error.message); rent.disabled = false; }
  });
  card.append(title, price, location, memory, reliability, details, rent);
  elements.vastOfferList.appendChild(card);
}

async function loadVastOffers(event) {
  if (event) event.preventDefault();
  const requestId = ++state.vastOfferRequest;
  const button = $("#searchVastOffers");
  button.disabled = true;
  offerMessage("Searching available Pods…", "ui-loading");
  try {
    const credential = await api("/api/machines/vast/credential");
    if (!credential.configured) {
      offerMessage("Save a Vast API Key to search offers.");
      return;
    }
    const form = new FormData($("#vastOfferForm"));
    const filters = Object.fromEntries([...form.entries()].filter(([, value]) => value !== ""));
    const result = await api("/api/machines/vast/offers", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify(filters),
    });
    if (requestId !== state.vastOfferRequest) return;
    elements.vastOfferList.replaceChildren();
    for (const offer of result.offers || []) renderOffer(offer, result.disk_gb);
    if (!elements.vastOfferList.childElementCount) {
      offerMessage("No offers matched these filters.");
      const details = document.createElement("p");
      details.className = "machine-empty";
      uiText(details, "Active filters: {filters}", { get filters() { return activeOfferFilters(filters); } });
      elements.vastOfferList.appendChild(details);
    }
    const fetched = new Date(result.fetched_at * 1000).toLocaleTimeString();
    uiText(elements.vastOfferSummary, "Offer summary", {
      count: (result.offers || []).length, disk: result.disk_gb, time: fetched,
    });
  } catch (error) {
    if (requestId === state.vastOfferRequest) offerMessage(error.message, "ui-error");
  } finally {
    if (requestId === state.vastOfferRequest) button.disabled = false;
  }
}

async function runPodAction(instanceId, action, message = "") {
  const result = await api(`/api/machines/vast/${action}`, {
    method: "POST", headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ instance_id: instanceId, ...(action === "discuss" ? { message } : {}) }),
  });
  state.podJobs[instanceId] = "queued";
  await loadMachines();
  for (let attempt = 0; attempt < 900; attempt++) {
    await new Promise((resolve) => setTimeout(resolve, 2000));
    const data = await api(`/api/machines/vast/deployment-job?id=${encodeURIComponent(result.job.id)}`);
    if (data.job.status === "running") {
      state.podJobs[instanceId] = window.EverSparkDeploymentProgress.format(data.job);
      const progress = document.querySelector(`[data-pod-progress="${instanceId}"]`);
      if (progress) uiText(progress, "{label}: {value}", { label: { i18nKey: "Task stage" },
        get value() { return window.EverSparkDeploymentProgress.format(data.job); } });
      continue;
    }
    delete state.podJobs[instanceId];
    await loadMachines();
    if (data.job.status === "failed") {
      showNotice(`${t("Deployment failed")} · ${window.EverSparkDeploymentProgress.failure(data.job)}`);
      return;
    }
    if (action === "discuss") showNotice(data.job.reply, "success");
    else showNotice(action === "deploy" || action === "verify" ? t("Concept Forge ready") : t("Source updated; deploy again"), "success");
    return;
  }
  showNotice(t("Deployment in progress"), "info");
}

async function deployImageForge(instanceId, action = "deploy-image") {
  const result = await api(`/api/machines/vast/${action}`, {
    method: "POST", headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ instance_id: instanceId }),
  });
  state.podJobs[instanceId] = "queued";
  await loadMachines();
  for (let attempt = 0; attempt < 1800; attempt++) {
    await new Promise((resolve) => setTimeout(resolve, 2000));
    const data = await api(`/api/machines/vast/image-deployment-job?id=${encodeURIComponent(result.job.id)}`);
    if (data.job.status === "running") {
      state.podJobs[instanceId] = window.EverSparkDeploymentProgress.format(data.job);
      const progress = document.querySelector(`[data-pod-progress="${instanceId}"]`);
      if (progress) uiText(progress, "{label}: {value}", { label: { i18nKey: "Task stage" },
        get value() { return window.EverSparkDeploymentProgress.format(data.job); } });
      continue;
    }
    delete state.podJobs[instanceId];
    await loadMachines();
    showNotice(data.job.status === "completed" ? t("Image Forge ready") :
      `${t("Deployment failed")}: ${window.EverSparkDeploymentProgress.failure(data.job)}`,
    data.job.status === "completed" ? "success" : undefined);
    return;
  }
  showNotice(t("Deployment in progress"), "info");
}

function renderMachine(machine) {
  const card = document.createElement("article");
  card.className = "machine-card";
  function group(name, label) {
    const section = document.createElement("section");
    section.className = "machine-section";
    section.dataset.machineSection = name;
    const heading = document.createElement("h4");
    uiText(heading, label);
    section.appendChild(heading);
    card.appendChild(section);
    return section;
  }
  const overviewGroup = group("overview", "Machine overview");
  const resourcesGroup = group("resources", "Resources and network");
  const forgeGroup = group("forge", "Forge");
  const operationsGroup = group("operations", "Machine actions");
  const machineDetails = document.createElement("details");
  machineDetails.className = "ui-details";
  const machineId = String(machine.id);
  machineDetails.open = state.expandedMachineDetails.has(machineId);
  machineDetails.addEventListener("toggle", () => {
    // Ignore queued toggle events from cards replaced by the next refresh.
    if (!machineDetails.isConnected) return;
    if (machineDetails.open) state.expandedMachineDetails.add(machineId);
    else state.expandedMachineDetails.delete(machineId);
  });
  const detailsSummary = document.createElement("summary");
  uiText(detailsSummary, "Details");
  machineDetails.appendChild(detailsSummary);
  function deploymentFailure(deployment, role) {
    const summary = document.createElement("p");
    summary.className = "machine-deployment-error";
    uiText(summary, "{label}: {value}", { label: role, get value() {
      const line = window.EverSparkDeploymentProgress.failure(deployment).split(/\r?\n/)[0];
      return line.length > 240 ? line.slice(0, 240) + "…" : line;
    } });
    forgeGroup.appendChild(summary);
    const detail = document.createElement("p");
    detail.className = "machine-deployment-error";
    uiText(detail, "{label}: {value}", { label: role,
      get value() { return window.EverSparkDeploymentProgress.failure(deployment); } });
    machineDetails.appendChild(detail);
  }

  const title = document.createElement("h3");
  title.textContent = machine.label || `Vast #${machine.id}`;
  const status = document.createElement("p");
  status.className = "machine-state status-badge";
  status.dataset.status = machine.actual_status || "unknown";
  status.textContent = `Vast #${machine.id} · ${machine.actual_status || "unknown"}`;
  const gpu = document.createElement("p");
  uiText(gpu, "{count} × {model}", { count: machine.num_gpus || 0, model: machine.gpu_name || { i18nKey: "GPU unknown" } });
  const place = document.createElement("p");
  uiText(place, "{value}", { value: machine.geolocation || { i18nKey: "Location unknown" } });
  overviewGroup.append(title, status, gpu, place);
  if (machine.dph_total != null && Number.isFinite(Number(machine.dph_total))) {
    const price = document.createElement("p");
    uiText(price, "${price} / hour", { price: Number(machine.dph_total).toFixed(3) });
    overviewGroup.appendChild(price);
  }
  if (machine.ssh_host) {
    const address = document.createElement("p");
    address.textContent = `SSH: ${machine.ssh_host}:${machine.ssh_port || "?"}`;
    machineDetails.appendChild(address);
  }
  const forge = document.createElement("p");
  forge.className = "status-badge";
  forge.dataset.status = machine.forge?.status || "not_deployed";
  const labels = {not_deployed: "Not deployed", deploying: "Deployment in progress",
    ready: "Ready", deployment_failed: "Deployment failed",
    deployment_unknown: "Deployment outcome unknown; check Pod",
    verification_required: "Verification required",
    verifying: "Verifying",
    source_updated: "Source updated; deploy again",
    updating: "Source updating", update_failed: "Source update failed",
    update_unknown: "Source update outcome unknown; check Pod"};
  uiText(forge, "{forge} · {status}", { forge: "Concept Forge", status: { i18nKey: labels[machine.forge?.status] || "Not deployed" } });
  if (machine.forge?.revision) {
    const revision = document.createElement("p");
    revision.textContent = `Concept Forge · ${machine.forge.revision}`;
    machineDetails.appendChild(revision);
  }
  forgeGroup.appendChild(forge);
  if (machine.forge?.detail) {
    deploymentFailure(machine.forge, "Concept Forge");
  }
  if (machine.image_forge) {
    const imageForge = document.createElement("p");
    imageForge.className = "status-badge";
    imageForge.dataset.status = machine.image_forge.status;
    const imageLabels = {ready: "Ready", deploying: "Deployment in progress",
      recovering: "Recovering previous task result",
      verifying: "Verifying",
      deployment_failed: "Deployment failed", not_deployed: "Not deployed",
      verification_required: "Verification required",
      deployment_unknown: "Deployment outcome unknown; check Pod"};
    uiText(imageForge, "{forge} · {status}", { forge: "Image Forge", status: { i18nKey: imageLabels[machine.image_forge.status] || "Not deployed" } });
    if (machine.image_forge.revision) {
      const revision = document.createElement("p");
      revision.textContent = `Image Forge · ${machine.image_forge.revision}`;
      machineDetails.appendChild(revision);
    }
    forgeGroup.appendChild(imageForge);
    if (machine.image_forge.detail) {
      deploymentFailure(machine.image_forge, "Image Forge");
    }
  }
  if (!machine.image_forge) {
    const imageStatus = document.createElement("p");
    imageStatus.className = "status-badge";
    imageStatus.dataset.status = "not_deployed";
    uiText(imageStatus, "{forge} · {status}", { forge: "Image Forge", status: { i18nKey: "Not deployed" } });
    forgeGroup.appendChild(imageStatus);
  }
  const audioStatus = document.createElement("p");
  audioStatus.className = "status-badge";
  audioStatus.dataset.status = machine.audio_forge?.status || "not_deployed";
  const audioLabels = { not_deployed: "Not deployed", ready: "Ready", deploying: "Deployment in progress",
    deployment_failed: "Deployment failed", deployment_unknown: "Deployment outcome unknown; check Pod",
    verifying: "Verifying", verification_required: "Verification required", recovering: "Recovering previous task result" };
  uiText(audioStatus, "{forge} · {status}", { forge: "Audio Forge", status: { i18nKey: audioLabels[machine.audio_forge?.status] || machine.audio_forge?.status || "Not deployed" } });
  forgeGroup.appendChild(audioStatus);
  if (machine.audio_forge?.detail) deploymentFailure(machine.audio_forge, "Audio Forge");
  resourcesGroup.appendChild(window.EverSparkNodeCard.render(machine.node, { t, bind: uiText, details: machineDetails,
    speedtest: async (button, { acceptTerms = false } = {}) => {
      button.disabled = true;
      try {
        await api("/api/nodes/bandwidth", {method: "POST", headers: {"Content-Type": "application/json"},
          body: JSON.stringify({node_id: machine.node.node_id, ...(acceptTerms ? {accept_terms: true} : {})})});
        showNotice(t("Network speed test requested."), "info");
        await loadMachines();
      } catch (error) { showNotice(error.message); }
      finally { button.disabled = false; }
    },
    diagnose: async (button) => {
      button.disabled = true;
      try {
        const result = await api("/api/machines/vast/startup-diagnostics", {
          method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ instance_id: machine.id }),
        });
        showNotice(`Vast #${machine.id} · ${result.stage}`, result.stage === "registered" ? "success" : undefined);
      } catch (error) { showNotice(error.message); }
      finally { button.disabled = false; }
    },
  }));
  const activeDeployment = machine.audio_forge?.job || machine.image_forge?.job || machine.forge?.job;
  const deploymentText = activeDeployment ? window.EverSparkDeploymentProgress.format(activeDeployment) : state.podJobs[machine.id];
  if (deploymentText) {
    const progress = document.createElement("p");
    progress.dataset.podProgress = String(machine.id);
    uiText(progress, "{label}: {value}", { label: { i18nKey: "Task stage" },
      get value() { return activeDeployment ? window.EverSparkDeploymentProgress.format(activeDeployment) : t(deploymentText); } });
    forgeGroup.appendChild(progress);
  }
  if (machine.actual_status === "running" &&
      (machine.ssh_host || (machine.node && machine.node.status !== "unconfigured"))) {
    const actions = document.createElement("div");
    actions.className = "machine-actions";
    for (const [action, label] of [["deploy", "Deploy Concept Forge"],
                                    ["verify", "Verify Concept Forge"],
                                    ["update-source", "Update source"],
                                    ["discuss", "Test discussion"]]) {
      // Keep debug action implementations; only deployment is exposed in the user UI.
      if (action !== "deploy") continue;
      const button = document.createElement("button");
      button.type = "button";
      button.className = "ghost-button";
      uiText(button, label);
      if (action === "discuss" && machine.forge?.status !== "ready") button.disabled = true;
      if (action === "verify" && !["ready", "verification_required", "deployment_unknown"].includes(machine.forge?.status)) button.disabled = true;
      if (machine.forge?.job) button.disabled = true;
      button.addEventListener("click", () => {
        const message = action === "discuss" ? window.prompt(t("Enter a message to test the remote Concept Forge")) : "";
        if (action === "discuss" && !message?.trim()) return;
        button.disabled = true;
        runPodAction(machine.id, action, message || "").catch((error) => showNotice(error.message))
          .finally(() => { button.disabled = false; });
      });
      actions.appendChild(button);
    }
    forgeGroup.appendChild(actions);
    if (machine.node?.status === "online") {
      const deployImage = document.createElement("button");
      deployImage.type = "button";
      deployImage.className = "ghost-button";
      uiText(deployImage, "Deploy Image Forge");
      const imageBusy = Boolean(machine.image_forge?.job) || ["deploying", "verifying", "recovering"].includes(machine.image_forge?.status);
      deployImage.disabled = imageBusy;
      deployImage.addEventListener("click", () => {
        deployImage.disabled = true;
        deployImageForge(machine.id).catch((error) => showNotice(error.message))
          .finally(() => { deployImage.disabled = false; });
      });
      actions.appendChild(deployImage);
      const verifyImage = document.createElement("button");
      verifyImage.type = "button";
      verifyImage.className = "ghost-button";
      uiText(verifyImage, "Verify Image Forge");
      verifyImage.disabled = imageBusy;
      verifyImage.addEventListener("click", () => {
        verifyImage.disabled = true;
        deployImageForge(machine.id, "verify-image").catch((error) => showNotice(error.message))
          .finally(() => { verifyImage.disabled = false; });
      });
      // Verify handler remains available in source, without a user-facing button.
    }
  }
  if (machine.node?.status === "online" && machine.actual_status === "running") {
    const actions = document.createElement("div");
    actions.className = "machine-actions";
    for (const [action, label] of [["deploy-audio", "Deploy Audio Forge"], ["verify-audio", "Verify Audio Forge"]]) {
      if (action !== "deploy-audio") continue;
      const button = document.createElement("button");
      button.type = "button";
      button.className = "ghost-button";
      uiText(button, label);
      button.disabled = Boolean(machine.audio_forge?.job);
      button.addEventListener("click", async () => {
        button.disabled = true;
        try {
          const data = await api(`/api/machines/vast/${action}`, {method: "POST",
            headers: {"Content-Type": "application/json"}, body: JSON.stringify({instance_id: machine.id})});
          let job = data.job;
          while (job.status === "running") {
            showNotice(window.EverSparkDeploymentProgress.format(job), "info");
            await new Promise((resolve) => setTimeout(resolve, 1800));
            job = (await api(`/api/machines/vast/audio-deployment-job?id=${encodeURIComponent(job.id)}`)).job;
          }
          if (job.status !== "completed") throw new Error(window.EverSparkDeploymentProgress.failure(job));
          showNotice(t("Audio Forge ready"), "success");
          await loadMachines();
        } catch (error) { showNotice(error.message); }
        finally { button.disabled = false; }
      });
      actions.appendChild(button);
    }
    forgeGroup.appendChild(actions);
  }
  forgeGroup.appendChild(forgeNodes.render(machine));
  const destroy = document.createElement("button");
  destroy.type = "button";
  destroy.className = "ghost-button danger-button";
  uiText(destroy, "Destroy Pod");
  destroy.addEventListener("click", async () => {
    if (!window.confirm(t("Destroy Vast Pod #{id}? All data on this Pod will be permanently deleted.",
                          { id: machine.id }))) return;
    destroy.disabled = true;
    try {
      await api("/api/machines/vast/destroy", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ instance_id: machine.id }),
      });
      state.destroyedPods.add(machine.id);
      state.expandedMachineDetails.delete(machineId);
      delete state.podJobs[machine.id];
      card.remove();
      if (!elements.vastInstanceList.childElementCount) machineMessage("No Vast instances found.");
      showNotice(t("Vast Pod #{id} destroyed.", { id: machine.id }), "success");
      await Promise.all([loadMachines(), loadVastBalance()]);
    } catch (error) { showNotice(error.message); }
    finally { destroy.disabled = false; }
  });
  operationsGroup.appendChild(destroy);
  card.appendChild(machineDetails);
  elements.vastInstanceList.appendChild(card);
}

const nodeConnection = window.EverSparkNodeConnection.initialize({ api, bind: uiText,
  notice: (message, kind) => showNotice(t(message), kind) });
const forgeNodes = window.EverSparkForgeNodes.initialize({ api, bind: uiText,
  notice: (message, kind) => showNotice(t(message), kind),
  changed: async (selection) => {
    await loadMachines();
    state.selectedLoras = [];
    renderSelectedLoras();
    if (selection.connected) {
      await Promise.all([loadRuntime(), loadImagePlugins(), loadSubjects(), loadCurrentSubject(), loadModelConnections()]);
      await loadResources();
      if (state.remoteStorage) await loadRemoteStorage(true);
    }
  },
});

async function loadVastBalance() {
  try {
    const data = await api("/api/machines/vast/balance");
    uiText(elements.vastBalance, "{amount}",
      { amount: new Intl.NumberFormat(i18n.language, { style: "currency", currency: "USD" }).format(data.balance_usd) });
  } catch (_error) {
    uiText(elements.vastBalance, "Unavailable");
  }
}

function loadMachines(cursor = "", silent = false) {
  if (state.machineLoadPromise) return state.machineLoadPromise;
  state.machineLoadPromise = (async () => {
    if (!cursor && !silent) machineMessage("Loading machines…", "ui-loading");
    try {
      const credential = await api("/api/machines/vast/credential");
      uiText(elements.vastCredentialStatus, credential.configured
        ? "Vast API Key saved on this machine." : "No Vast API Key saved yet.");
      elements.removeVastKey.hidden = !credential.configured;
      if (!credential.configured) {
        state.lastMachineSignature = "";
        state.vastNextToken = null;
        elements.moreVastInstances.hidden = true;
        machineMessage("Save a Vast API Key to see your instances.");
        return;
      }
      const url = `/api/machines/vast/instances${cursor ? `?after_token=${encodeURIComponent(cursor)}` : ""}`;
      await forgeNodes.refresh();
      renderMachinesPage(await api(url), cursor, silent);
    } catch (error) {
      if (!silent && !cursor) machineMessage(error.message, "ui-error");
      else if (!silent) showNotice(error.message);
    }
  })().finally(() => { state.machineLoadPromise = null; });
  return state.machineLoadPromise;
}

function renderMachinesPage(data, cursor = "", silent = false) {
  const instances = (data.instances || []).filter((machine) => !state.destroyedPods.has(machine.id));
  if (!cursor && !data.next_token) {
    const liveIds = new Set((data.instances || []).map((machine) => machine.id));
    for (const id of state.destroyedPods) if (!liveIds.has(id)) state.destroyedPods.delete(id);
  }
  const signature = JSON.stringify([instances, data.next_token, i18n.language]);
  if (!cursor && silent && state.lastMachineSignature === signature) return;
  if (!cursor) elements.vastInstanceList.replaceChildren();
  for (const machine of instances) renderMachine(machine);
  if (!elements.vastInstanceList.childElementCount) machineMessage("No Vast instances found.");
  if (!cursor) state.lastMachineSignature = signature;
  state.vastNextToken = data.next_token;
  elements.moreVastInstances.hidden = !data.next_token;
}

async function saveVastKey(event) {
  event.preventDefault();
  const button = $("#saveVastKey");
  button.disabled = true;
  try {
    const result = await api("/api/machines/vast/credential", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ key: elements.vastApiKey.value }),
    });
    elements.vastApiKey.value = "";
    uiText(elements.vastCredentialStatus, "Vast API Key saved on this machine.");
    elements.removeVastKey.hidden = false;
    renderMachinesPage(result);
    void loadVastBalance();
    void loadVastOffers();
    void loadVastGpuNames();
    showNotice(t("Vast connection verified and saved."), "success");
  } catch (error) { showNotice(error.message); }
  finally { button.disabled = false; }
}

async function removeVastKey() {
  if (!window.confirm(t("Remove the saved Vast API Key from this machine?"))) return;
  try {
    await api("/api/machines/vast/credential/remove", {
      method: "POST", headers: { "Content-Type": "application/json" }, body: "{}",
    });
    elements.vastApiKey.value = "";
    ++state.vastOfferRequest;
    $("#searchVastOffers").disabled = false;
    offerMessage("Save a Vast API Key to search offers.");
    $("#vastGpuNames").replaceChildren();
    uiText(elements.vastBalance, "Unavailable");
    await loadMachines();
  } catch (error) { showNotice(error.message); }
}

function traitValues(document) {
  if (!document) return [];
  const appearance = document.appearance || {};
  const body = appearance.body || {};
  const face = appearance.face || {};
  const hair = appearance.hair || {};
  const wardrobe = document.wardrobe || {};
  return [
    hair.color && `${hair.color} hair`,
    hair.length,
    face.eye_color && `${face.eye_color} eyes`,
    body.build,
    wardrobe.default_outfit,
    ...(appearance.distinguishing_features || []),
  ].filter(Boolean).slice(0, 7);
}

function updateSubjectPickerButton() {
  elements.useSubjectButton.disabled = state.selectingSubject || !elements.subjectPicker.value
    || elements.subjectPicker.value === state.selectedSubject?.subject_id;
}

function renderSubjectPicker() {
  const previous = elements.subjectPicker.value;
  elements.subjectPicker.replaceChildren();
  const placeholder = document.createElement("option");
  placeholder.value = "";
  uiText(placeholder, "Choose a character");
  elements.subjectPicker.appendChild(placeholder);
  for (const item of state.subjects) {
    const option = document.createElement("option");
    option.value = item.subject_id;
    option.textContent = `${item.display_name || item.subject_id} · ${item.subject_id}`;
    elements.subjectPicker.appendChild(option);
  }
  const current = state.selectedSubject?.subject_id;
  elements.subjectPicker.value = [current, previous].find((id) =>
    [...elements.subjectPicker.options].some((option) => option.value === id)) || "";
  elements.subjectPicker.disabled = !state.subjects.length || state.selectingSubject;
  updateSubjectPickerButton();
}

async function selectExistingSubject(subjectId, openForge = false) {
  if (!subjectId || state.selectingSubject) return;
  state.selectingSubject = true;
  const generationWasDisabled = elements.generateButton.disabled;
  elements.generateButton.disabled = true;
  renderSubjectPicker();
  const sessionId = state.sessionId;
  try {
    const data = await api("/api/subjects/select", {
      method: "POST", headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ session_id: sessionId, subject_id: subjectId }),
    });
    if (state.sessionId === sessionId) {
      state.selectedSubject = data.document;
      renderSelectedSubject();
      if (openForge) setView("forge");
      hideNotice();
    }
  } catch (error) {
    showNotice(error.message);
  } finally {
    state.selectingSubject = false;
    if (!generationWasDisabled) elements.generateButton.disabled = false;
    renderSubjectPicker();
  }
}

function renderSelectedSubject() {
  const subject = state.selectedSubject;
  const hasSubject = Boolean(subject);
  elements.selectedEmpty.classList.toggle("hidden", hasSubject);
  elements.selectedCard.classList.toggle("hidden", !hasSubject);
  renderSubjectPicker();

  elements.composerContext.replaceChildren();
  const miniAvatar = document.createElement("span");
  miniAvatar.className = "mini-avatar";
  const contextText = document.createElement("span");

  if (!hasSubject) {
    miniAvatar.textContent = "—";
    uiText(contextText, "No persistent subject");
    elements.composerContext.append(miniAvatar, contextText);
    return;
  }

  const displayName = subject.identity?.display_name || subject.subject_id;
  elements.selectedName.textContent = displayName;
  elements.selectedId.textContent = subject.subject_id;
  elements.selectedRevision.textContent = `R${subject.revision}`;
  elements.subjectAvatar.textContent = initials(displayName);
  elements.selectedTraits.replaceChildren();
  const traits = traitValues(subject);
  if (!traits.length) {
    const trait = document.createElement("span");
    trait.className = "trait";
    uiText(trait, "Identity ready");
    elements.selectedTraits.appendChild(trait);
  } else {
    for (const value of traits) {
      const trait = document.createElement("span");
      trait.className = "trait";
      trait.textContent = value;
      elements.selectedTraits.appendChild(trait);
    }
  }
  miniAvatar.textContent = initials(displayName);
  uiText(contextText, "{name} · revision {revision}", { name: displayName, revision: subject.revision });
  elements.composerContext.append(miniAvatar, contextText);
}

function renderSubjectGrid() {
  elements.subjectGrid.replaceChildren();
  if (!state.subjects.length) {
    const empty = document.createElement("div");
    empty.className = "empty-collection";
    uiText(empty, "No subjects yet. Start a conversation and EverSpark will extract one automatically.");
    elements.subjectGrid.appendChild(empty);
    return;
  }

  for (const item of state.subjects) {
    const card = document.createElement("article");
    card.className = "subject-card";
    const top = document.createElement("div");
    top.className = "subject-card-top";
    const avatar = document.createElement("div");
    avatar.className = "subject-card-avatar";
    avatar.textContent = initials(item.display_name || item.subject_id);
    const identity = document.createElement("div");
    identity.style.minWidth = "0";
    const title = document.createElement("h3");
    title.textContent = item.display_name || item.subject_id;
    const id = document.createElement("p");
    id.className = "subject-card-id";
    id.textContent = item.subject_id;
    identity.append(title, id);
    top.append(avatar, identity);

    const meta = document.createElement("div");
    meta.className = "subject-card-meta";
    const revision = document.createElement("span");
    uiText(revision, "REVISION {number}", { number: item.revision });
    const updated = document.createElement("span");
    uiDate(updated, item.updated_at);
    meta.append(revision, updated);

    card.append(top, meta);
    const inspect = document.createElement("button");
    inspect.className = "text-button";
    inspect.type = "button";
    uiText(inspect, "View four JSON documents →");
    const groups = document.createElement("div");
    groups.className = "subject-documents hidden";
    groups.id = `subject-documents-${crypto.randomUUID()}`;
    inspect.setAttribute("aria-controls", groups.id);
    inspect.setAttribute("aria-expanded", "false");
    inspect.addEventListener("click", async () => {
      if (!groups.classList.contains("hidden")) {
        groups.classList.add("hidden");
        inspect.setAttribute("aria-expanded", "false");
        uiText(inspect, "View four JSON documents →");
        return;
      }
      inspect.disabled = true;
      try {
        const query = new URLSearchParams({ subject_id: item.subject_id });
        const { bundle } = await api(`/api/subjects/bundle?${query}`);
        renderSubjectDocuments(groups, bundle);
        groups.classList.remove("hidden");
        inspect.setAttribute("aria-expanded", "true");
        uiText(inspect, "Hide documents ↑");
      } catch (error) {
        showNotice(error.message);
      } finally {
        inspect.disabled = false;
      }
    });
    const actions = document.createElement("div");
    actions.className = "subject-card-actions";
    const use = document.createElement("button");
    use.type = "button";
    use.className = "text-button";
    uiText(use, "Use in Forge");
    use.addEventListener("click", () => { void selectExistingSubject(item.subject_id, true); });
    actions.append(inspect, use);
    card.append(actions, groups);
    elements.subjectGrid.appendChild(card);
  }
}

function renderSubjectDocuments(container, bundle) {
  container.replaceChildren();
  for (const [group, label] of [
    ["subject", "Subject JSON"],
    ["metadata", "Metadata JSON"],
    ["positive_prompt", "Positive prompt JSON"],
    ["negative_prompt", "Negative prompt JSON"],
  ]) {
    const section = document.createElement("section");
    section.className = "subject-document";
    const heading = document.createElement("h4");
    uiText(heading, label);
    const pre = document.createElement("pre");
    pre.textContent = JSON.stringify(bundle[group], null, 2);
    const form = document.createElement("form");
    form.className = "subject-document-form";
    const input = document.createElement("textarea");
    input.required = true;
    input.rows = 2;
    uiAttr(input, "placeholder", "Tell Concept Forge what to change in {group}", { group: { i18nKey: label } });
    uiAttr(input, "aria-label", "Describe changes to {group}", { group: { i18nKey: label } });
    const submit = document.createElement("button");
    submit.className = "secondary-button";
    submit.type = "submit";
    uiText(submit, "Ask model to update");
    form.append(input, submit);
    form.addEventListener("submit", async (event) => {
      event.preventDefault();
      const instruction = input.value.trim();
      if (!instruction) return;
      submit.disabled = true;
      try {
        const data = await api("/api/subjects/revise", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ subject_id: bundle.subject_id, group, instruction }),
        });
        renderSubjectDocuments(container, data.bundle);
        const revision = container.closest(".subject-card")?.querySelector(".subject-card-meta span");
        if (revision) uiText(revision, "REVISION {number}", { number: data.bundle.subject.revision });
        if (state.selectedSubject?.subject_id === bundle.subject_id) await loadCurrentSubject();
        hideNotice();
      } catch (error) {
        showNotice(error.message);
        submit.disabled = false;
      }
    });
    section.append(heading, pre, form);
    container.appendChild(section);
  }
}

async function loadSubjects() {
  try {
    const data = await api("/api/subjects");
    state.subjects = data.subjects || [];
    elements.subjectCount.textContent = String(state.subjects.length);
    renderSubjectGrid();
    renderSubjectPicker();
  } catch (error) {
    state.subjects = [];
    elements.subjectCount.textContent = "0";
    renderSubjectGrid();
    renderSubjectPicker();
    showNotice(error.message);
  }
}

async function loadCurrentSubject() {
  try {
    const query = new URLSearchParams({ session_id: state.sessionId });
    const data = await api(`/api/subjects/current?${query}`);
    state.selectedSubject = data.document || null;
    renderSelectedSubject();
  } catch (error) {
    showNotice(error.message);
  }
}

async function showRevisions() {
  if (!state.selectedSubject) return;
  elements.revisionList.replaceChildren();
  const loading = document.createElement("p");
  loading.className = "section-copy";
  uiText(loading, "Loading revision history...");
  elements.revisionList.appendChild(loading);
  elements.revisionModal.showModal();
  try {
    const query = new URLSearchParams({ subject_id: state.selectedSubject.subject_id });
    const data = await api(`/api/subjects/revisions?${query}`);
    elements.revisionList.replaceChildren();
    for (const item of data.revisions || []) {
      const row = document.createElement("article");
      row.className = "revision-item";
      const head = document.createElement("div");
      head.className = "revision-item-head";
      const title = document.createElement("strong");
      uiText(title, "Revision {number}", { number: item.revision });
      const time = document.createElement("time");
      uiDate(time, item.created_at);
      const pre = document.createElement("pre");
      pre.textContent = JSON.stringify(item.document, null, 2);
      head.append(title, time);
      row.append(head, pre);
      elements.revisionList.appendChild(row);
    }
  } catch (error) {
    elements.revisionList.replaceChildren();
    const message = document.createElement("p");
    message.className = "section-copy";
    message.textContent = error.message;
    elements.revisionList.appendChild(message);
  }
}

function appendConversation(role, content, generated = null) {
  const message = document.createElement("article");
  message.className = `conversation-message ${role}`;
  const label = document.createElement("strong");
  uiText(label, role === "user" ? "You" : "Concept Forge");
  const body = document.createElement("p");
  if (generated) uiText(body, generated.key, generated.args);
  else body.textContent = content;
  message.append(label, body);
  elements.conversationFeed.appendChild(message);
  elements.conversationFeed.scrollTop = elements.conversationFeed.scrollHeight;
}

async function loadConversation() {
  elements.conversationFeed.replaceChildren();
  try {
    const query = new URLSearchParams({ session_id: state.sessionId });
    const data = await api(`/api/conversation/history?${query}`);
    for (const message of data.messages || []) {
      let content = message.content;
      let generated = null;
      if (message.role === "assistant") {
        try {
          const parsed = JSON.parse(content);
          if (parsed.status === "over") generated = { key: "Queued {count} image request.", args: { count: parsed.count || 1 } };
        } catch (_error) {
          // Visible discussion replies are stored as plain text.
        }
      }
      appendConversation(message.role, content, generated);
    }
  } catch (error) {
    showNotice(error.message);
  }
}

function setMode(mode) {
  state.mode = mode;
  const discussing = mode === "discuss";
  document.querySelector("#forgeView .canvas-panel").dataset.workMode = mode;
  document.querySelector("#creationTaskTypes").hidden = discussing;
  elements.conversationFeed.hidden = !discussing;
  elements.discussModeButton.setAttribute("aria-pressed", String(discussing));
  elements.generateModeButton.setAttribute("aria-pressed", String(!discussing));
  uiText(document.querySelector("#creationWorkspaceTitle"), discussing ? "Discuss" : "Generate");
  uiText(document.querySelector("#creationPromptLabel"), discussing ? "Conversation" : "Creation request");
  updateCreationSettingsSummary();
  elements.discussModeButton.classList.toggle("active", discussing);
  elements.generateModeButton.classList.toggle("active", !discussing);
  uiText(elements.generateButton.firstElementChild, discussing ? "Discuss" : "Generate");
  uiAttr(elements.scenePrompt, "placeholder", discussing
    ? "Let's design a character with long black hair and amber eyes..."
    : "Describe what to create, including the spoken language and voice when needed...");
}

async function discuss() {
  const message = elements.scenePrompt.value.trim();
  if (!message || elements.generateButton.disabled) {
    if (!message) showNotice(t("Say something about the current character."));
    return;
  }
  hideNotice();
  elements.generateButton.disabled = true;
  appendConversation("user", message);
  elements.scenePrompt.value = "";
  setGenerationState("Thinking", "running");
  try {
    const data = await api("/api/conversation", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        message,
        session_id: state.sessionId,
        selection: generationSelection(),
      }),
    });
    appendConversation("assistant", data.reply);
    state.selectedSubject = data.subject || null;
    renderSelectedSubject();
    await loadSubjects();
    setGenerationState("Ready", "success");
  } catch (error) {
    setGenerationState("Failed", "error");
    showNotice(error.message);
  } finally {
    elements.generateButton.disabled = false;
  }
}

async function newConversation() {
  elements.creationProgress.hidden = true;
  elements.creationProgress.replaceChildren();
  state.sessionId = crypto.randomUUID();
  localStorage.setItem("everspark.session", state.sessionId);
  state.selectedSubject = null;
  elements.subjectPicker.value = "";
  elements.conversationFeed.replaceChildren();
  elements.scenePrompt.value = "";
  renderSelectedSubject();
  setMode("discuss");
  setGenerationState("Ready", "idle");
}

function setGenerationState(label, mode = "idle", args = {}) {
  elements.generationState.dataset.state = mode;
  uiText(elements.generationState.lastChild, label, args);
}

function renderWaiting(items) {
  elements.resultStage.hidden = false;
  elements.resultStage.replaceChildren();
  const grid = document.createElement("div");
  grid.className = "result-grid";
  for (const item of items) {
    const card = document.createElement("div");
    card.className = "waiting-card";
    const core = document.createElement("div");
    core.className = "waiting-core";
    const spinner = document.createElement("span");
    spinner.className = "spinner";
    const label = document.createElement("span");
    uiText(label, "Frame {number} · queued", { number: item.index });
    core.append(spinner, label);
    card.appendChild(core);
    grid.appendChild(card);
  }
  elements.resultStage.appendChild(grid);
}

function imageButton(image, className) {
  const button = document.createElement("button");
  button.type = "button";
  button.className = className;
  const img = document.createElement("img");
  const fallback = image.fallback_url || image.url;
  const direct = !(window.location.protocol === "https:" && image.url?.startsWith("http:"));
  let source = direct ? image.url : fallback;
  img.referrerPolicy = "no-referrer";
  img.addEventListener("error", () => {
    if (source !== fallback) {
      source = fallback;
      img.src = source;
    }
  });
  let directTimer;
  img.addEventListener("load", () => window.clearTimeout(directTimer));
  const armDirectTimeout = () => {
    if (source !== fallback) {
      directTimer = window.setTimeout(() => {
        if (!img.complete && source !== fallback) {
          source = fallback;
          img.src = source;
        }
      }, 10000);
    }
  };
  if (source !== fallback && typeof IntersectionObserver !== "undefined") {
    const observer = new IntersectionObserver((entries) => {
      if (entries.some((entry) => entry.isIntersecting)) {
        armDirectTimeout();
        observer.disconnect();
      }
    });
    observer.observe(img);
    img.addEventListener("load", () => observer.disconnect());
  } else {
    armDirectTimeout();
  }
  img.src = source;
  if (image.filename) img.alt = image.filename;
  else uiAttr(img, "alt", "Generated image");
  img.loading = "lazy";
  button.appendChild(img);
  button.addEventListener("click", () => {
    const viewer = elements.viewerImage;
    viewer.referrerPolicy = "no-referrer";
    viewer.onerror = () => {
      if (viewer.src !== new URL(fallback, window.location.href).href) viewer.src = fallback;
    };
    viewer.src = source;
    if (image.filename) elements.viewerImage.alt = image.filename;
    else uiAttr(elements.viewerImage, "alt", "Generated image");
    elements.imageViewer.showModal();
  });
  return button;
}

function renderResults(results) {
  elements.resultStage.hidden = false;
  elements.resultStage.replaceChildren();
  const grid = document.createElement("div");
  grid.className = "result-grid";
  for (const item of results) {
    if (item.images?.length) {
      for (const image of item.images) grid.appendChild(imageButton(image, "result-card"));
    } else {
      const card = document.createElement("div");
      card.className = "waiting-card";
      const core = document.createElement("div");
      core.className = "waiting-core";
      if (item.status !== "failed") {
        const spinner = document.createElement("span");
        spinner.className = "spinner";
        core.appendChild(spinner);
      }
      const label = document.createElement("span");
      uiText(label, item.status === "failed" ? "Generation failed" : "Image Forge is working");
      if (item.status === "running" && Number.isFinite(Number(item.progress))) {
        label.textContent += ` · ${Math.round(Number(item.progress))}%`;
      }
      if (item.status === "failed" && item.error) label.title = item.error;
      core.appendChild(label);
      card.appendChild(core);
      grid.appendChild(card);
    }
  }
  elements.resultStage.appendChild(grid);
}

async function pollResults(items) {
  const query = new URLSearchParams();
  items.forEach((item) => query.append("prompt_id", item.prompt_id));
  try {
    const data = await api(`/api/results?${query}`);
    renderResults(data.results);
    const failed = data.results.some((item) => item.status === "failed");
    const finished = data.results.every((item) => ["completed", "failed"].includes(item.status));
    state.pollFailures = 0;
    if (!finished) {
      scheduleResultPoll(items);
      return;
    }
    clearTimeout(state.pollTimer);
    state.pollTimer = null;
    elements.generateButton.disabled = false;
    setGenerationState(failed ? "Failed" : "Complete", failed ? "error" : "success");
    if (failed) showNotice(data.results.find((item) => item.status === "failed")?.error ||
      t("Image Forge returned a failed task. Check the runtime logs."));
  } catch (error) {
    if (transientApiError(error) && ++state.pollFailures <= 24) {
      setGenerationState("Waiting for image service", "running");
      scheduleResultPoll(items, 5000);
      return;
    }
    clearTimeout(state.pollTimer);
    state.pollTimer = null;
    elements.generateButton.disabled = false;
    setGenerationState("Unavailable", "error");
    showNotice(error.message);
  }
}

function scheduleResultPoll(items, delay = 1800) {
  if (state.pollTimer) clearTimeout(state.pollTimer);
  state.pollTimer = setTimeout(() => {
    state.pollTimer = null;
    void pollResults(items);
  }, delay);
}

function renderCreationProgress(tasks) {
  const container = elements.creationProgress;
  container.hidden = !tasks?.length;
  container.replaceChildren();
  const labels = {queued: "Waiting to start", preparing: "Concept Forge is preparing task input",
    running: "{forge} Forge is generating", completed: "Complete", failed: "Failed", skipped: "Not run"};
  for (const [index, task] of (tasks || []).entries()) {
    const card = document.createElement("div");
    card.className = "creation-task-card";
    card.dataset.status = task.status;
    const heading = document.createElement("strong");
    const forge = task.forge === "audio" ? "Audio" : "Image";
    uiText(heading, "{forge} Forge · Task {number}", {forge, number: index + 1});
    const target = document.createElement("span");
    target.className = "creation-task-target";
    if (task.target_node_id) {
      uiText(target, "Execution node: {node}", {node: task.target_node_id.slice(0, 8)});
      target.title = task.target_node_id;
    } else if (task.target_instance_id) {
      uiText(target, "Execution Pod: {pod}", {pod: task.target_instance_id});
    } else {
      uiText(target, "Local machine");
    }
    const status = document.createElement("p");
    status.className = "creation-task-status";
    uiText(status, labels[task.status] || "Waiting to start", {forge});
    card.append(heading, target, status);
    if (task.error) {
      const error = document.createElement("p");
      error.className = "creation-task-error";
      error.textContent = task.error;
      card.appendChild(error);
    }
    container.appendChild(card);
  }
}

async function waitForGeneration(jobId) {
  let failedChecks = 0;
  let renderedResults = "";
  while (true) {
    await new Promise((resolve) => setTimeout(resolve, 1800));
    let data;
    try {
      data = await api(`/api/generate/jobs?job_id=${encodeURIComponent(jobId)}`);
      failedChecks = 0;
    } catch (error) {
      if (++failedChecks < (transientApiError(error) ? 36 : 3)) {
        setGenerationState("Waiting for task status", "running");
        continue;
      }
      throw error;
    }
    if (data.job.tasks?.length) {
      // Update task cards even before the first result exists. Otherwise the
      // initial Concept placeholder stays visible throughout Audio synthesis.
      renderCreationProgress(data.job.tasks);
      const completed = JSON.stringify(data.job.tasks.filter((task) => task.status === "completed"));
      if (completed !== renderedResults) {
        renderCreation({tasks: data.job.tasks});
        renderedResults = completed;
      }
    }
    if (data.job.status === "completed") return data.job.response;
    if (data.job.status === "failed") throw new Error(data.job.error || t("Generation failed"));
    const active = data.job.tasks?.find((task) => ["preparing", "running"].includes(task.status));
    if (active) setGenerationState(active.status === "preparing" ? "Concept Forge is preparing task input"
      : "{forge} Forge is generating", "running", { forge: active.forge === "audio" ? "Audio" : "Image" });
  }
}

async function generate() {
  if (state.mode === "discuss") {
    await discuss();
    return;
  }
  const message = elements.scenePrompt.value.trim();
  if (!message || elements.generateButton.disabled) {
    if (!message) showNotice(t("Describe what to create before generating."));
    return;
  }
  if (state.pollTimer) clearTimeout(state.pollTimer);
  state.pollFailures = 0;
  elements.creationProgress.hidden = true;
  elements.creationProgress.replaceChildren();
  hideNotice();
  appendConversation("user", message);
  elements.scenePrompt.value = "";
  elements.generateButton.disabled = true;
  setGenerationState("Planning", "running");
  elements.resultStage.hidden = false;
  elements.resultStage.replaceChildren();
  const pending = document.createElement("div");
  pending.className = "stage-empty";
  const spinner = document.createElement("span");
  spinner.className = "spinner";
  const title = document.createElement("h3");
  uiText(title, "Concept Forge is shaping the request");
  const detail = document.createElement("p");
  uiText(detail, "Concept Forge will prepare the selected image or speech tasks.");
  pending.append(spinner, title, detail);
  elements.resultStage.appendChild(pending);
  try {
    const requestId = crypto.randomUUID().replaceAll("-", "");
    const request = {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        message,
        session_id: state.sessionId,
        selection: generationSelection(),
        request_id: requestId,
      }),
    };
    let accepted;
    try {
      accepted = await api("/api/generate/start", request);
    } catch (error) {
      // The proxy may lose the acceptance response after the server starts the task.
      if (!transientApiError(error)) throw error;
      accepted = { job: { id: requestId } };
    }
    const data = await waitForGeneration(accepted.job.id);
    await Promise.all([loadCurrentSubject(), loadSubjects()]);
    if (data.result?.tasks) {
      renderCreation(data.result);
      elements.generateButton.disabled = false;
      setGenerationState("Complete", "success");
      return;
    }
    const items = data.result?.items || [];
    if (!items.length) throw new Error(t("Orchestrator did not return any queued frames."));
    renderWaiting(items);
    setGenerationState("{count} queued", "running", { count: items.length });
    await pollResults(items);
  } catch (error) {
    elements.generateButton.disabled = false;
    setGenerationState("Failed", "error");
    showNotice(error.message);
  }
}

function renderCreation(result) {
  elements.resultStage.replaceChildren();
  const grid = document.createElement("div");
  grid.className = "result-grid";
  for (const task of result.tasks) {
    for (const output of task.result?.outputs || []) {
      for (const image of output.images || []) {
        const query = new URLSearchParams({filename: image.filename, subfolder: image.subfolder || "", type: image.type || "output"});
        grid.appendChild(imageButton({...image, url: image.url || `/api/image/view?${query}`}, "result-card"));
      }
    }
  }
  const resources = result.audio || result.tasks.flatMap((task) => task.result?.audio || []);
  for (const resource of resources) grid.appendChild(audioCard(resource));
  elements.resultStage.hidden = !grid.children.length;
  elements.resultStage.appendChild(grid);
}

function audioCard(resource) {
  const card = document.createElement("div");
  card.className = "storage-panel";
  const text = document.createElement("p");
  text.textContent = resource.text || resource.filename;
  const audio = document.createElement("audio");
  audio.controls = true;
  audio.preload = "none";
  const fallback = resource.fallback_url || `/api/audio/file?filename=${encodeURIComponent(resource.filename)}`;
  const direct = resource.url && !(window.location.protocol === "https:" && resource.url.startsWith("http:"));
  let source = direct ? resource.url : fallback;
  audio.addEventListener("error", () => {
    if (source !== fallback) {
      source = fallback;
      audio.src = source;
    }
  });
  let directTimer;
  audio.addEventListener("loadstart", () => {
    window.clearTimeout(directTimer);
    if (source !== fallback) {
      directTimer = window.setTimeout(() => {
        if (audio.readyState < 2 && source !== fallback) {
          const playing = !audio.paused;
          source = fallback;
          audio.src = source;
          if (playing) audio.play().catch(() => {});
        }
      }, 10000);
    }
  });
  audio.addEventListener("loadeddata", () => window.clearTimeout(directTimer));
  audio.src = source;
  const download = document.createElement("a");
  download.href = fallback;
  download.download = resource.filename;
  uiText(download, "Download WAV");
  card.append(text, audio, download);
  if (resource.voice_description) {
    const voice = document.createElement("p");
    uiText(voice, "Voice requirements: {description}", { description: resource.voice_description });
    card.appendChild(voice);
  }
  return card;
}

async function loadAudioHistory() {
  const grid = $("#audioHistoryGrid");
  grid.replaceChildren();
  const message = document.createElement("div");
  message.className = "empty-collection";
  uiText(message, "Loading audio results…");
  grid.appendChild(message);
  try {
    const data = await api("/api/audio/history?limit=36");
    if (elements.downloadAudioOutputsButton) {
      elements.downloadAudioOutputsButton.disabled = !data.audio?.length || !!state.outputArchiveBusy?.audio;
    }
    grid.replaceChildren();
    if (!data.audio?.length) {
      uiText(message, "No audio results yet. Select an Audio Forge node and generate audio first.");
      grid.appendChild(message);
    }
    for (const resource of data.audio || []) grid.appendChild(audioCard(resource));
  } catch (error) {
    uiText(message, error.message);
    grid.replaceChildren(message);
  }
}

function loadHistory() {
  void loadAudioHistory();
  return loadImageHistory();
}

async function loadImageHistory() {
  elements.galleryGrid.replaceChildren();
  const loading = document.createElement("div");
  loading.className = "empty-collection ui-loading";
  uiText(loading, "Loading Image Forge history...");
  elements.galleryGrid.appendChild(loading);
  try {
    const data = await api("/api/history?limit=36");
    elements.downloadOutputsButton.disabled = !data.images?.length || !!state.outputArchiveBusy?.image;
    elements.galleryGrid.replaceChildren();
    if (!data.images?.length) {
      const empty = document.createElement("div");
      empty.className = "empty-collection";
      uiText(empty, "No generated images are available yet.");
      elements.galleryGrid.appendChild(empty);
      return;
    }
    for (const image of data.images) elements.galleryGrid.appendChild(imageButton(image, "gallery-card"));
  } catch (error) {
    elements.galleryGrid.replaceChildren();
    const empty = document.createElement("div");
    empty.className = "empty-collection";
    empty.textContent = error.message;
    elements.galleryGrid.appendChild(empty);
  }
}

async function downloadOutputsArchive(forge = "image") {
  if (forge !== "image" && forge !== "audio") forge = "image";
  hideNotice();
  const button = forge === "audio" ? elements.downloadAudioOutputsButton : elements.downloadOutputsButton;
  state.outputArchiveBusy ||= {};
  if (state.outputArchiveBusy[forge]) return;
  state.outputArchiveBusy[forge] = true;
  button.disabled = true;
  uiText(button, "Preparing ZIP…");
  try {
    let jobId = "";
    const deadline = Date.now() + 15 * 60 * 1000;
    while (true) {
      const query = new URLSearchParams({forge, job_id: jobId});
      const job = await api(`/api/outputs/archive/prepare?${query}`);
      if (job.status === "failed") throw new Error(job.error || "Output archive failed");
      if (job.status === "ready") {
        const url = new URL(job.url, window.location.href);
        const local = url.origin === window.location.origin && url.pathname === "/api/outputs/archive";
        const direct = url.protocol === "http:" && /^100\.(?:6[4-9]|[7-9]\d|1[01]\d|12[0-7])\.\d{1,3}\.\d{1,3}$/.test(url.hostname) && url.pathname === "/archive";
        if ((!local && !direct) || url.username || url.password) throw new Error("Invalid output archive URL");
        const link = document.createElement("a");
        link.href = url.href;
        link.download = forge === "audio" ? "EverSpark-Audio.zip" : "EverSpark-Images.zip";
        document.body.appendChild(link); link.click(); link.remove();
        break;
      }
      if (job.status !== "preparing" || !job.job_id) throw new Error("Invalid output archive response");
      jobId = job.job_id;
      if (Date.now() >= deadline) throw new Error("Archive preparation timed out. Retry the download.");
      await new Promise(resolve => window.setTimeout(resolve, 1000));
    }
  } catch (error) {
    showNotice(error.message, "error");
  } finally {
    state.outputArchiveBusy[forge] = false;
    button.disabled = false;
    uiText(button, forge === "audio" ? "Download audio ZIP" : "Download images ZIP");
  }
}

async function downloadDataArchive() {
  hideNotice();
  elements.downloadDataButton.disabled = true;
  try {
    const response = await fetch("/api/data/archive", { cache: "no-store" });
    if (!response.ok) {
      let message = t("Could not create data ZIP");
      try { message = (await response.json()).error || message; } catch (_error) { /* keep fallback */ }
      throw new Error(message);
    }
    const blob = await response.blob();
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "EverSpark-Data.zip";
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 60000);
  } catch (error) { showNotice(error.message); }
  finally { elements.downloadDataButton.disabled = false; }
}

async function restoreDataArchive() {
  const file = elements.localDataFile.files?.[0];
  if (!file) { showNotice(t("Choose an EverSpark data ZIP first.")); return; }
  if (file.size < 1 || file.size > 128 * 1024 * 1024) {
    showNotice(t("ZIP upload must be between 1 byte and 128 MiB")); return;
  }
  if (!window.confirm(t("Replace local character JSON and SQLite with this ZIP? Current data will be kept in Data/Recovery. Restart EverSpark after restore."))) return;
  hideNotice();
  elements.restoreDataButton.disabled = true;
  try {
    const result = await api("/api/data/import", {
      method: "POST", headers: { "Content-Type": "application/zip" }, body: file,
    });
    elements.localDataFile.value = "";
    showNotice(t("Restored {count} characters. Previous data is in {path}. Restart EverSpark to load the restored Memory.",
      { count: result.subjects, path: result.recovery }), "success");
  } catch (error) { showNotice(error.message); }
  finally { elements.restoreDataButton.disabled = false; }
}

function runtimeCard(title, online, copy, args = {}) {
  const card = document.createElement("article");
  card.className = "runtime-card";
  const head = document.createElement("div");
  head.className = "runtime-card-head";
  const name = document.createElement("h3");
  uiText(name, title);
  const dot = document.createElement("span");
  const serviceStatus = online === null ? "unknown" : online ? "online" : "offline";
  dot.className = `runtime-status status-indicator ${serviceStatus}`;
  dot.dataset.status = serviceStatus;
  const detail = document.createElement("p");
  uiText(detail, copy, args);
  const status = document.createElement("span");
  status.className = "status-badge";
  status.dataset.status = serviceStatus;
  uiText(status, online === null ? "Unable to verify" : online ? "Online" : "Offline");
  head.append(name, dot, status);
  card.append(head, detail);
  return card;
}

async function loadRuntime() {
  try {
    const data = await api("/api/runtime/status");
    const archonBackend = data.services?.archon_backend?.online === true;
    document.querySelector("#runtimeBackend").replaceChildren(runtimeCard(
      "Archon Backend", archonBackend,
      archonBackend ? "Archon control backend is online." : "Archon control backend is unavailable."));
    elements.runtimeGrid.replaceChildren(...[
      ["Concept Forge", "concept_forge"], ["Image Forge", "image_forge"], ["Audio Forge", "audio_forge"],
    ].map(([title, key]) => {
      const service = data.services?.[key];
      const pending = service?.status === "checking";
      const online = pending ? null : service?.online === true;
      let detail = pending ? "Service health check pending; retrying." : online ? "Service health check passed."
        : service?.status === "unavailable" || !service ? "Service health cannot be verified." : "Service is unavailable.";
      if (service?.last_success) detail = `${t(detail)} ${t("Last successful check")}: ${new Date(service.last_success * 1000).toLocaleTimeString()}`;
      if (service?.error) detail += ` (${service.error})`;
      return runtimeCard(title, online, detail);
    }));
    const concept = data.services?.concept_forge?.online === true;
    const worker = data.services?.image_forge?.online === true || data.services?.audio_forge?.online === true;
    const ready = archonBackend && concept && worker;
    elements.healthDot.className = `pulse-dot ${ready ? "online" : "partial"}`;
    uiText(elements.healthTitle, ready ? "System ready" : archonBackend ? "Archon ready" : "Status unavailable");
    uiText(elements.healthDetail, ready ? "Forge services available for creation."
      : archonBackend ? "Open Compute for service readiness" : "Archon control backend is unavailable.");
  } catch (error) {
    const copy = "Service status could not be verified because the runtime request failed.";
    document.querySelector("#runtimeBackend").replaceChildren(runtimeCard("Archon Backend", null, copy));
    elements.runtimeGrid.replaceChildren(...["Concept Forge", "Image Forge", "Audio Forge"].map((title) => runtimeCard(title, null, copy)));
    elements.healthDot.className = "pulse-dot partial";
    uiText(elements.healthTitle, "Status unavailable");
    uiText(elements.healthDetail, "Runtime checks failed; service status is unverified.");
    if (computePanelVisible("runtime")) showNotice(error.message);
  }
}

function bindEvents() {
  $("#aboutShortcut").addEventListener("click", () => setView("about"));
  elements.subjectPicker.addEventListener("change", updateSubjectPickerButton);
  elements.useSubjectButton.addEventListener("click", () => {
    void selectExistingSubject(elements.subjectPicker.value);
  });
  elements.languageSelect.addEventListener("change", () => {
    i18n.setLanguage(elements.languageSelect.value);
    if (!$("#loraPluginCatalog").hidden && $("#loraPluginView").classList.contains("active")) {
      void window.EverSparkLoraPlugin.open();
    }
    $$('[data-date]').forEach((node) => { node.textContent = formatDate(node.dataset.date); });
    if (state.storageJob) renderStorageJob(state.storageJob);
    if (state.backupJob) renderBackupJob(state.backupJob);
    if (state.directDownloadJob) renderDirectDownloadJob(state.directDownloadJob);
    const fallback = elements.vaeSelect.querySelector('option[value=""]');
    if (fallback) fallback.textContent = t("Checkpoint VAE");
  });
  $$(".nav-item").forEach((button) => button.addEventListener("click", () => setView(button.dataset.view)));
  $$("[data-view-link]").forEach((button) => button.addEventListener("click", () => setView(button.dataset.viewLink)));
  $$("[data-asset-tab]").forEach((button) => {
    button.addEventListener("click", () => setAssetTab(button.dataset.assetTab));
    button.addEventListener("keydown", (event) => {
      const tabs = $$("[data-asset-tab]");
      const index = tabs.indexOf(button);
      const next = event.key === "ArrowRight" ? (index + 1) % tabs.length
        : event.key === "ArrowLeft" ? (index + tabs.length - 1) % tabs.length
        : event.key === "Home" ? 0 : event.key === "End" ? tabs.length - 1 : -1;
      if (next < 0) return;
      event.preventDefault();
      setAssetTab(tabs[next].dataset.assetTab);
      tabs[next].focus();
    });
  });
  $$("[data-compute-tab]").forEach((button) => {
    button.addEventListener("click", () => setComputeTab(button.dataset.computeTab));
    button.addEventListener("keydown", (event) => {
      const tabs = $$("[data-compute-tab]");
      const index = tabs.indexOf(button);
      const next = event.key === "ArrowRight" ? (index + 1) % tabs.length
        : event.key === "ArrowLeft" ? (index + tabs.length - 1) % tabs.length
        : event.key === "Home" ? 0 : event.key === "End" ? tabs.length - 1 : -1;
      if (next < 0) return;
      event.preventDefault();
      setComputeTab(tabs[next].dataset.computeTab);
      tabs[next].focus();
    });
  });
  $$("[data-settings-tab]").forEach((button) => {
    button.addEventListener("click", () => setSettingsTab(button.dataset.settingsTab));
    button.addEventListener("keydown", (event) => {
      const tabs = $$("[data-settings-tab]");
      const index = tabs.indexOf(button);
      const next = event.key === "ArrowRight" ? (index + 1) % tabs.length
        : event.key === "ArrowLeft" ? (index + tabs.length - 1) % tabs.length
        : event.key === "Home" ? 0 : event.key === "End" ? tabs.length - 1 : -1;
      if (next < 0) return;
      event.preventDefault();
      setSettingsTab(tabs[next].dataset.settingsTab);
      tabs[next].focus();
    });
  });
  $("#newConversationButton").addEventListener("click", newConversation);
  elements.discussModeButton.addEventListener("click", () => setMode("discuss"));
  document.querySelector("#creationMode").addEventListener("change", updateCreationMode);
  document.querySelectorAll('input[name="creationTask"]').forEach((input) => {
    input.addEventListener("change", () => {
      if (!input.checked) return;
      const select = document.querySelector("#creationMode");
      select.value = input.value;
      select.dispatchEvent(new Event("change"));
    });
  });
  [elements.checkpointSelect, elements.vaeSelect, elements.llmSelect].forEach((select) => {
    select.addEventListener("change", updateCreationSettingsSummary);
  });
  updateCreationMode();
  elements.generateModeButton.addEventListener("click", () => setMode("generate"));
  elements.workflowSelect.addEventListener("change", updateLoraAvailability);
  elements.conceptProviderSelect.addEventListener("change", updateConceptModels);
  elements.modelServiceForm.addEventListener("submit", saveModelService);
  $("#useDeepSeekPreset").addEventListener("click", useDeepSeekPreset);
  $("#testModelService").addEventListener("click", testModelService);
  $("#cancelModelServiceEdit").addEventListener("click", resetModelServiceForm);
  $("#refreshModelServices").addEventListener("click", loadModelConnections);
  elements.imageEngineSelect.addEventListener("change", () => {
    state.selectedLoras = [];
    renderSelectedLoras();
    renderImagePlugin();
    void loadResources();
  });
  elements.imageEngineAction.addEventListener("click", manageImagePlugin);
  elements.imageEngineDefault.addEventListener("click", defaultImagePlugin);
  elements.addLoraButton.addEventListener("click", addSelectedLora);
  $("#viewRevisionsButton").addEventListener("click", showRevisions);
  $("#closeRevisionModal").addEventListener("click", () => elements.revisionModal.close());
  elements.generateButton.addEventListener("click", generate);
  elements.scenePrompt.addEventListener("keydown", (event) => {
    if (event.ctrlKey && event.key === "Enter") generate();
  });
  $("#refreshButton").addEventListener("click", async () => {
    hideNotice();
    await Promise.all([loadSubjects(), loadRuntime(), loadImagePlugins(), loadRemoteStorage()]);
    await loadResources();
    if (computePanelVisible("machines")) await Promise.all([loadMachines(), loadVastBalance()]);
    if (computePanelVisible("offers")) await Promise.all([loadVastBalance(), loadVastOffers()]);
  });
  $("#vastCredentialForm").addEventListener("submit", saveVastKey);
  $("#vastOfferForm").addEventListener("submit", loadVastOffers);
  $("#toggleVastOffers").addEventListener("click", (event) => {
    const panel = $("#vastOffersPanel");
    panel.hidden = !panel.hidden;
    event.currentTarget.setAttribute("aria-expanded", String(!panel.hidden));
    uiText(event.currentTarget, panel.hidden ? "Expand" : "Collapse");
  });
  elements.removeVastKey.addEventListener("click", removeVastKey);
  $("#refreshMachines").addEventListener("click", () => {
    void loadMachines();
    void loadVastBalance();
  });
  elements.moreVastInstances.addEventListener("click", () => {
    if (state.vastNextToken) void loadMachines(state.vastNextToken);
  });
  $("#refreshHistoryButton").addEventListener("click", loadHistory);
  $("#clearConceptDirectory").addEventListener("click", () => {
    state.cloudConfiguration.selection.concept_source = "";
    renderCloudSources();
  });
  elements.downloadOutputsButton.addEventListener("click", () => downloadOutputsArchive("image"));
  elements.downloadAudioOutputsButton.addEventListener("click", () => downloadOutputsArchive("audio"));
  elements.downloadDataButton.addEventListener("click", downloadDataArchive);
  elements.restoreDataButton.addEventListener("click", restoreDataArchive);
  $("#refreshRuntimeButton").addEventListener("click", loadRuntime);
  $("#configureCloudButton").addEventListener("click", () => {
    const collapsed = $("#cloudConfigurationEditor").classList.toggle("hidden");
    $("#configureCloudButton").setAttribute("aria-expanded", String(!collapsed));
  });
  $("#cloudImportForm").addEventListener("submit", importCloudConnections);
  $("#browseCloudRoot").addEventListener("click", () => { void browseCloudDirectory($("#cloudBrowseRemote").value + ":"); });
  $("#cloudDirectoryUp").addEventListener("click", () => {
    const path = state.cloudBrowserPath;
    const root = path.indexOf(":") + 1;
    if (path.length > root) void browseCloudDirectory(path.slice(0, Math.max(root, path.lastIndexOf("/"))));
  });
  $("#cloudBrowseRemote").addEventListener("change", () => {
    cloudBrowseRequest++;
    renderCloudDirectory("", []);
    void browseCloudDirectory($("#cloudBrowseRemote").value + ":");
  });
  $("#useCloudDirectory").addEventListener("click", () => {
    const input = $(`[data-path-kind="${$("#cloudPathKind").value}"]`);
    const path = state.cloudBrowserPath;
    const paths = input.value.split(/\r?\n/).map((value) => value.trim()).filter(Boolean);
    if (path && !path.endsWith(":") && !paths.includes(path)) input.value = [...paths, path].join("\n");
  });
  $("#saveCloudConfiguration").addEventListener("click", saveCloudConfiguration);
  elements.refreshStorageButton.addEventListener("click", () => { void loadRemoteStorage(true); });
  $("#refreshBackupButton").addEventListener("click", loadBackup);
  elements.startBackupButton.addEventListener("click", startBackup);
  elements.imageDownloadForm.addEventListener("submit", (event) => {
    event.preventDefault();
    void startDirectDownload(
      elements.imageDownloadKind.value,
      elements.imageDownloadUrl.value.trim(),
      elements.imageDownloadFilename.value.trim(),
    );
  });
  elements.loraDownloadForm.addEventListener("submit", (event) => {
    event.preventDefault();
    void startDirectDownload("lora", elements.loraDownloadUrl.value.trim(), elements.loraDownloadFilename.value.trim());
  });
  elements.vaeDownloadForm.addEventListener("submit", (event) => {
    event.preventDefault();
    void startDirectDownload("vae", elements.vaeDownloadUrl.value.trim(), elements.vaeDownloadFilename.value.trim());
  });
  elements.conceptDownloadForm.addEventListener("submit", (event) => {
    event.preventDefault();
    void startDirectDownload(
      "concept_model",
      elements.conceptDownloadUrl.value.trim(),
      elements.conceptDownloadFilename.value.trim(),
      elements.conceptRuntimeName.value.trim(),
    );
  });
  elements.cancelDirectDownload.addEventListener("click", cancelDirectDownload);
  elements.retryDirectDownload.addEventListener("click", retryDirectDownload);
  $$(".storage-pull-button").forEach((button) => button.addEventListener("click", () => pullRemoteResource(button)));
  elements.remotePathsForm.addEventListener("submit", saveRemotePaths);
  $("#backupDestinationForm").addEventListener("submit", (event) => {
    void saveCloudPaths(event, { backup_remote: elements.dataBackupPath.value.trim() }, "Data backup destination saved.",
      () => Promise.all([loadBackup(), loadRestorePoints()]));
  });
  elements.refreshRestoreButton.addEventListener("click", loadRestorePoints);
  elements.startRestoreButton.addEventListener("click", startRestore);
  [elements.remoteCheckpointSelect, elements.remoteDiffusionSelect, elements.remoteLoraSelect, elements.remoteVaeSelect, elements.remoteConceptSelect]
    .forEach((select) => select.addEventListener("change", updateStorageButtons));
  $("#dismissNotice").addEventListener("click", hideNotice);
  $("#closeImageViewer").addEventListener("click", () => elements.imageViewer.close());
  elements.imageViewer.addEventListener("click", (event) => {
    if (event.target === elements.imageViewer) elements.imageViewer.close();
  });
}

async function initialize() {
  i18n.bindStatic();
  bindEvents();
  window.EverSparkLoraPlugin.init(api, setView);
  setMode("discuss");
  renderSelectedSubject();
  await Promise.all([loadSubjects(), loadCurrentSubject(), loadConversation(), loadRuntime(), loadImagePlugins(), loadCloudConfiguration(), loadDirectDownload(), loadModelConnections()]);
  await loadResources();
  setInterval(loadRuntime, 20000);
  setInterval(() => {
    if (!document.hidden && computePanelVisible("machines")) void loadMachines("", true);
  }, 10000);
  setInterval(() => {
    if (!document.hidden && (computePanelVisible("machines") || computePanelVisible("offers"))) void loadVastBalance();
  }, 60000);
}

initialize();
