const {test} = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const source = fs.readFileSync('Archon/Portal/static/app.js', 'utf8');
const functions = source.slice(source.indexOf('function renderCloudConfiguration('), source.indexOf('function clearRemoteModels('));
function node() {
  const classes = new Set();
  return {value:'', disabled:false, textContent:'', children:[], classList:{
    toggle(key,on=!classes.has(key)){on ? classes.add(key) : classes.delete(key);return Boolean(on);},
    add(key){classes.add(key);}, contains(key){return classes.has(key);}},
    listeners:{}, setAttribute(key,value){this[key]=value;},
    replaceChildren(){this.children=[];}, append(...children){this.children.push(...children);},
    appendChild(child){this.children.push(child);}, addEventListener(event,handler){this.listeners[event]=handler;}};
}
function setup(data) {
  const nodes = {}, panels = [node(),node(),node()];
  let cloudLoads = 0;
  const fields = ["checkpoint", "diffusion_model", "lora", "vae", "concept_model"].map(pathKind =>
    Object.assign(node(), {dataset:{pathKind}}));
  const context = {state:{cloudBrowserPath:'', cloudConfiguration:null, cloudConfigurationEpoch:0},
    $: id => nodes[id] ||= node(), $$: selector => selector === '[data-cloud-storage]' ? panels : selector === '[data-path-kind]' ? fields : [],
    document:{createElement:node}, i18n:{unbind(){}}, t:text=>text,
    uiText(node,text){node.textContent=text;}, uiAttr(node,key,text){node.setAttribute(key,text);}, api:async()=>data,
    loadRemoteStorage:async()=>{cloudLoads++;}, loadBackup:async()=>{cloudLoads++;}, loadRestorePoints:async()=>{cloudLoads++;}, clearRemoteModels(){}, elements:{storageSummary:node()}, showNotice(){}};
  vm.createContext(context); vm.runInContext(functions,context);
  return {context,nodes,panels,fields,cloudLoads:()=>cloudLoads};
}
test('portal event binding opens the rclone import form for an active connection', () => {
  const html = fs.readFileSync('Archon/Portal/static/index.html', 'utf8');
  const nodes = new Map([...html.matchAll(/<[^<>]+ id="([^"]+)"[^<>]*>/g)].map(([tag,id]) => {
    const element = node();
    if (/class="[^"]*\bhidden\b/.test(tag)) element.classList.add('hidden');
    return [`#${id}`, element];
  }));
  const bootstrap = source.slice(0, source.lastIndexOf('initialize();'));
  vm.runInNewContext(bootstrap + '\nbindEvents();\nrenderCloudConfiguration({enabled:true});', {
    document:{
      querySelector: selector => nodes.get(selector) || null,
      querySelectorAll: () => [],
    },
    localStorage:{getItem: () => 'test-session', setItem(){}},
    window:{
      EverSparkI18n:{bind(element, text){element.textContent = text;}},
      EverSparkNodeConnection:{initialize(){}},
      EverSparkForgeNodes:{initialize(){}},
    },
  });
  const editor = nodes.get('#cloudConfigurationEditor');
  const button = nodes.get('#configureCloudButton');
  assert.equal(button.textContent, 'Manage cloud configuration');
  assert.equal(editor.classList.contains('hidden'), true);
  button.listeners.click();
  assert.equal(editor.classList.contains('hidden'), false);
  assert.equal(button['aria-expanded'], 'true');
  assert.equal(typeof nodes.get('#cloudImportForm').listeners.submit, 'function');
});

test('unconfigured and imported-only storage hides every cloud operation without scanning',async()=>{
  for(const imported of [false,true]) {
    const {context,panels,cloudLoads,nodes} = setup({enabled:false,imported,remotes:[],selection:{image_sources:[],concept_source:''}});
    await context.loadCloudConfiguration();
    assert.ok(panels.every(p=>p.classList.contains('hidden')));
    assert.equal(cloudLoads(),0);
    assert.equal(nodes['#configureCloudButton'].textContent,'Enable cloud storage');
  }
});
test('active cloud configuration reveals operations and refreshes their data',async()=>{
  const {context,panels,cloudLoads,nodes} = setup({enabled:true,imported:true,remotes:[{name:'cloud',type:'s3'}],selection:{image_sources:['cloud:images'],concept_source:'cloud:llm'}});
  await context.loadCloudConfiguration();
  assert.ok(panels.every(p=>!p.classList.contains('hidden')));
  assert.equal(cloudLoads(),3);
  assert.equal(nodes['#saveCloudConfiguration'].disabled,false);
  assert.equal(nodes['#configureCloudButton'].textContent,'Manage cloud configuration');
});
test('failed save leaves the previous configuration and restores retry controls',async()=>{
  const {context,nodes} = setup({});
  const old = {enabled:false,revision:'old',remotes:[{name:'cloud',type:'s3'}]};
  context.renderCloudConfiguration(old);
  context.api = async()=>{throw new Error('connection failed');};
  await context.saveCloudConfiguration();
  assert.equal(context.state.cloudConfiguration,old);
  assert.equal(nodes['#cloudConfigurationMessage'].textContent,'connection failed');
  assert.equal(nodes['#saveCloudConfiguration'].disabled,false);
  assert.equal(context.state.cloudConfigurationBusy,false);
});
test('direct downloads precede configuration and local ZIP controls stay independent',()=>{
  const html = fs.readFileSync('Archon/Portal/static/index.html','utf8');
  assert.ok(html.indexOf('storage-panel direct-download-panel') < html.indexOf('id="cloudConfigurationPanel"'));
  assert.match(html, /<div class="storage-panel" id="localDataPanel">/);
  assert.match(html, /id="backupPanel" data-cloud-storage/);
  assert.ok(!html.includes('CF_TUNNEL_UUID'));
});

test('a late status response cannot hide a newer active configuration', async()=>{
  const {context,panels} = setup({});
  const replies = [];
  context.api = () => new Promise(resolve => replies.push(resolve));
  const older = context.loadCloudConfiguration();
  const newer = context.loadCloudConfiguration();
  replies[1]({enabled:true,imported:true,remotes:[],selection:{image_sources:['cloud:images'],concept_source:'cloud:llm'}});
  await newer;
  replies[0]({enabled:false,imported:false,remotes:[],selection:{image_sources:[],concept_source:''}});
  await older;
  assert.equal(context.state.cloudConfiguration.enabled,true);
  assert.ok(panels.every(p=>!p.classList.contains('hidden')));
});

test('validating a connection displays buckets without triggering a model scan', async () => {
  const connection = {name:'cloud',type:'s3'};
  const data = {enabled:true, imported:true, remotes:[connection], revision:'new', active_remotes:['cloud'],
    active_revision:'new', selection:{connection:'cloud'}, buckets:['model'], paths:{explicit_paths:true}};
  const {context,nodes,cloudLoads} = setup(data);
  context.renderCloudConfiguration({enabled:false, remotes:[connection], revision:'draft'});
  nodes['#cloudRemoteSelect'].value = 'cloud';
  let payload;
  context.api = async (path, options) => {
    assert.equal(path, '/api/storage/config/save');
    payload = JSON.parse(options.body);
    return data;
  };
  await context.saveCloudConfiguration();
  assert.deepEqual(payload, {connection:'cloud', revision:'draft', binary:''});
  assert.equal(nodes['#cloudDirectoryList'].children[0].textContent, 'model');
  assert.equal(cloudLoads(), 0);
});

test('model and data paths prefill independently of the remote scan', () => {
  const {context,nodes,fields} = setup({});
  context.renderCloudConfiguration({enabled:true, paths:{image_manual:{lora:['cloud:model/xxx/123']},
    concept_manual:['cloud:model/llms'], backup_remote:'cloud:backup/forge'}});
  assert.equal(fields.find(field => field.dataset.pathKind === 'lora').value, 'cloud:model/xxx/123');
  assert.equal(fields.find(field => field.dataset.pathKind === 'concept_model').value, 'cloud:model/llms');
  assert.equal(nodes['#dataBackupPath'].value, 'cloud:backup/forge');
});

test('an imported connection is sufficient to enable validation', () => {
  for (const remotes of [[], [{name:'cloud',type:'s3'}]]) {
    const {context,nodes} = setup({});
    context.renderCloudConfiguration({enabled:false, imported:true, remotes});
    assert.equal(nodes['#saveCloudConfiguration'].disabled, !remotes.length);
  }
});
