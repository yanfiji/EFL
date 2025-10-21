// Element Fusion Lab - final script (revised)
// Implements drag-only palette, smooth pointer dragging, merge with realistic reactions,
// product info embedded in merged node, undo/redo via snapshots, and clear all.
//
// Creator: Hanouf Al-Tammami (@yanfiji)

/* ---------- Utilities ---------- */
const EMOJI = { liquid: '💧', gas: '🎈', solid: '🧊' };
function stateEmoji(s){ return s==='liquid' ? EMOJI.liquid : s==='gas' ? EMOJI.gas : EMOJI.solid; }
function makeKey(arr){ return arr.slice().sort().join('+'); }
function clone(val){ return JSON.parse(JSON.stringify(val)); }

/* ---------- Data: 40 elements ---------- */
const ELEMENTS = [
  {id:"H",  name:"Hydrogen", number:1,   mass:1.008,  state:"gas",    color:"#0b6fb2"},
  {id:"He", name:"Helium",   number:2,   mass:4.0026, state:"gas",    color:"#8a3ab9"},
  {id:"Li", name:"Lithium",  number:3,   mass:6.94,   state:"solid",  color:"#7a2f1f"},
  {id:"Be", name:"Beryllium",number:4,   mass:9.0122, state:"solid",  color:"#2e7d32"},
  {id:"B",  name:"Boron",    number:5,   mass:10.81,  state:"solid",  color:"#8b4513"},
  {id:"C",  name:"Carbon",   number:6,   mass:12.011, state:"solid",  color:"#2b2b2b"},
  {id:"N",  name:"Nitrogen", number:7,   mass:14.007, state:"gas",    color:"#1565c0"},
  {id:"O",  name:"Oxygen",   number:8,   mass:15.999, state:"gas",    color:"#0b84a5"},
  {id:"F",  name:"Fluorine", number:9,   mass:18.998, state:"gas",    color:"#c62828"},
  {id:"Ne", name:"Neon",     number:10,  mass:20.180, state:"gas",    color:"#6a1b9a"},
  {id:"Na", name:"Sodium",   number:11,  mass:22.990, state:"solid",  color:"#5d4037"},
  {id:"Mg", name:"Magnesium",number:12,  mass:24.305, state:"solid",  color:"#4e342e"},
  {id:"Al", name:"Aluminium",number:13,  mass:26.982, state:"solid",  color:"#455a64"},
  {id:"Si", name:"Silicon",  number:14,  mass:28.085, state:"solid",  color:"#6d4c41"},
  {id:"P",  name:"Phosphorus",number:15,mass:30.974, state:"solid",  color:"#f57f17"},
  {id:"S",  name:"Sulfur",   number:16,  mass:32.06,  state:"solid",  color:"#f9a825"},
  {id:"Cl", name:"Chlorine", number:17,  mass:35.45,  state:"gas",    color:"#2e7d32"},
  {id:"Ar", name:"Argon",    number:18,  mass:39.948, state:"gas",    color:"#7b1fa2"},
  {id:"K",  name:"Potassium",number:19,  mass:39.098, state:"solid",  color:"#4a148c"},
  {id:"Ca", name:"Calcium",  number:20,  mass:40.078, state:"solid",  color:"#3e2723"},
  {id:"Sc", name:"Scandium", number:21,  mass:44.956, state:"solid",  color:"#546e7a"},
  {id:"Ti", name:"Titanium", number:22,  mass:47.867, state:"solid",  color:"#607d8b"},
  {id:"V",  name:"Vanadium", number:23,  mass:50.942, state:"solid",  color:"#2e7d32"},
  {id:"Cr", name:"Chromium", number:24,  mass:51.996, state:"solid",  color:"#558b2f"},
  {id:"Mn", name:"Manganese",number:25,  mass:54.938, state:"solid",  color:"#ad1457"},
  {id:"Fe", name:"Iron",     number:26,  mass:55.845, state:"solid",  color:"#6d4c41"},
  {id:"Co", name:"Cobalt",   number:27,  mass:58.933, state:"solid",  color:"#283593"},
  {id:"Ni", name:"Nickel",   number:28,  mass:58.693, state:"solid",  color:"#2e7d32"},
  {id:"Cu", name:"Copper",   number:29,  mass:63.546, state:"solid",  color:"#bf360c"},
  {id:"Zn", name:"Zinc",     number:30,  mass:65.38,  state:"solid",  color:"#455a64"},
  {id:"Ga", name:"Gallium",  number:31,  mass:69.723, state:"solid",  color:"#6a1b9a"},
  {id:"Ge", name:"Germanium",number:32,  mass:72.63,  state:"solid",  color:"#4e342e"},
  {id:"As", name:"Arsenic",  number:33,  mass:74.922, state:"solid",  color:"#6d4c41"},
  {id:"Se", name:"Selenium", number:34,  mass:78.971, state:"solid",  color:"#ff7043"},
  {id:"Br", name:"Bromine",  number:35,  mass:79.904, state:"liquid", color:"#8e24aa"},
  {id:"Kr", name:"Krypton",  number:36,  mass:83.798, state:"gas",    color:"#1e88e5"},
  {id:"Rb", name:"Rubidium", number:37,  mass:85.468, state:"solid",  color:"#311b92"},
  {id:"Sr", name:"Strontium",number:38,  mass:87.62,  state:"solid",  color:"#263238"},
  {id:"Y",  name:"Yttrium",  number:39,  mass:88.906, state:"solid",  color:"#546e7a"},
  {id:"Zr", name:"Zirconium",number:40,  mass:91.224, state:"solid",  color:"#2e7d32"}
];

/* ---------- Reaction table (realistic/common examples) ---------- */
const REACTIONS = {
  "H+H+O": {id:"H2O", name:"Water", mass:18.015, state:"liquid"},
  "Na+Cl": {id:"NaCl", name:"Sodium chloride", mass:58.44, state:"solid"},
  "C+O+O": {id:"CO2", name:"Carbon dioxide", mass:44.01, state:"gas"},
  "C+O": {id:"CO", name:"Carbon monoxide", mass:28.01, state:"gas"},
  "Fe+O+O+O": {id:"Fe2O3", name:"Iron(III) oxide (Rust)", mass:159.69, state:"solid"},
  "H+Cl": {id:"HCl", name:"Hydrogen chloride", mass:36.46, state:"liquid"},
  "N+H+H+H": {id:"NH3", name:"Ammonia", mass:17.03, state:"gas"},
  "C+H+H+H+H": {id:"CH4", name:"Methane", mass:16.04, state:"gas"},
  "Na+H2O": {id:"NaOH+H2", name:"Sodium hydroxide + Hydrogen", mass:40.00, state:"solid"},
  "Mg+O": {id:"MgO", name:"Magnesium oxide", mass:40.30, state:"solid"},
  "Ca+C+O+O+O": {id:"CaCO3", name:"Calcium carbonate", mass:100.09, state:"solid"},
  "H2O+NaCl": {id:"NaCl(aq)", name:"Salt solution", mass:58.44, state:"liquid"},
  "H+S": {id:"H2S", name:"Hydrogen sulfide", mass:34.08, state:"gas"},
  "K+Br": {id:"KBr", name:"Potassium bromide", mass:119.00, state:"solid"},
  "Na+F": {id:"NaF", name:"Sodium fluoride", mass:41.99, state:"solid"},
  "Fe+S": {id:"FeS", name:"Iron sulfide", mass:87.91, state:"solid"},
  "Al+O+O+O": {id:"Al2O3", name:"Aluminium oxide", mass:101.96, state:"solid"},
  "Si+O+O": {id:"SiO2", name:"Silicon dioxide", mass:60.08, state:"solid"},
  "H2+O2": {id:"H2O", name:"Water (combustion simplified)", mass:18.015, state:"liquid"}
};

/* ---------- DOM refs ---------- */
const elementsList = document.getElementById('elementsList');
const canvas = document.getElementById('canvas');
const resultBox = document.getElementById('resultBox');
const resTitle = document.getElementById('resTitle');
const resBody = document.getElementById('resBody');
const undoBtn = document.getElementById('undoBtn');
const redoBtn = document.getElementById('redoBtn');
const clearBtn = document.getElementById('clearBtn');
const enterBtn = document.getElementById('enterBtn');
const splash = document.getElementById('splash');

/* ---------- History (snapshots) for undo/redo ---------- */
let history = [];
let historyIndex = -1;
function snapshotPush(){
  const data = Array.from(canvas.querySelectorAll('.node')).map(n=>{
    return {comp: JSON.parse(n.dataset.composition), left: n.style.left, top: n.style.top, merged: n.classList.contains('merged'), meta: JSON.parse(n.dataset.meta||'null')};
  });
  // trim redo history
  history = history.slice(0, historyIndex+1);
  history.push(data);
  historyIndex++;
  updateUndoRedo();
}
function snapshotRestore(idx){
  canvas.innerHTML = '';
  const data = history[idx] || [];
  data.forEach(item=>{
    const meta = item.meta || {};
    const nodeMeta = (meta && meta.id) ? meta : { id: item.comp && item.comp[0] ? item.comp[0] : 'Mix', name: meta.name || 'Mix', mass: meta.mass || 0, state: meta.state || 'liquid', color: meta.color || '#6c7a89' };
    const node = createNode(nodeMeta, parseFloat(item.left||0), parseFloat(item.top||0));
    node.classList.toggle('merged', !!item.merged);
    node.dataset.composition = JSON.stringify(item.comp);
    updateNodeDisplay(node, item.comp);
  });
  historyIndex = idx;
  updateUndoRedo();
}
function updateUndoRedo(){ undoBtn.disabled = historyIndex <= 0; redoBtn.disabled = historyIndex >= history.length-1; }

/* ---------- render palette (drag only) ---------- */
function renderPalette(){
  elementsList.innerHTML = '';
  ELEMENTS.forEach(el=>{
    const div = document.createElement('div');
    div.className = 'element';
    div.draggable = false;
    div.dataset.meta = JSON.stringify(el);
    div.style.background = el.color;
    div.innerHTML = `<div class="sym">${el.id}</div><div class="meta">${el.number}</div><div class="mass">${el.mass}</div><div class="state">${stateEmoji(el.state)}</div>`;
    div.addEventListener('pointerdown', palettePointerDown);
    elementsList.appendChild(div);
  });
}
renderPalette();

/* ---------- drag-from-palette ---------- */
const DRAG_THRESHOLD = 8;
let pending = null;
function palettePointerDown(e){
  if(e.button !== undefined && e.button !== 0) return;
  const el = e.currentTarget;
  const meta = JSON.parse(el.dataset.meta);
  pending = { pid: e.pointerId, startX: e.clientX, startY: e.clientY, meta };
  function moveFn(ev){
    if(!pending || ev.pointerId !== pending.pid) return;
    const dx = ev.clientX - pending.startX, dy = ev.clientY - pending.startY;
    if(Math.hypot(dx,dy) >= DRAG_THRESHOLD){
      const rect = canvas.getBoundingClientRect();
      const x = Math.max(8, Math.min(rect.width-96, ev.clientX - rect.left - 48));
      const y = Math.max(8, Math.min(rect.height-96, ev.clientY - rect.top - 48));
      const node = createNode(pending.meta, x, y);
      startDrag(node, ev);
      pending = null;
      window.removeEventListener('pointermove', moveFn);
      window.removeEventListener('pointerup', upFn);
      window.removeEventListener('pointercancel', upFn);
      snapshotPush();
    }
  }
  function upFn(ev){ if(pending && ev.pointerId === pending.pid){ pending = null; window.removeEventListener('pointermove', moveFn); window.removeEventListener('pointerup', upFn); window.removeEventListener('pointercancel', upFn); } }
  window.addEventListener('pointermove', moveFn);
  window.addEventListener('pointerup', upFn);
  window.addEventListener('pointercancel', upFn);
}

/* ---------- create node ---------- */
let zIndex = 200;
function createNode(meta, x=40, y=40){
  const node = document.createElement('div');
  node.className = 'node';
  node.style.left = `${x}px`; node.style.top = `${y}px`;
  node.style.background = meta.color || '#2b9cff';
  node.style.zIndex = ++zIndex;
  node.dataset.meta = JSON.stringify(meta);
  const comp = Array.isArray(meta.id) ? meta.id.slice() : [meta.id || meta.id];
  node.dataset.composition = JSON.stringify(comp);
  node.innerHTML = `<div class="sym">${meta.id}</div><div class="meta">${meta.name ? meta.name : ''}</div><div class="meta massline">${meta.mass?meta.mass:''}</div><div class="state">${stateEmoji(meta.state)}</div>`;
  canvas.appendChild(node);
  makeDraggable(node);
  return node;
}

/* ---------- dragging on canvas (pointer capture) ---------- */
let currentDrag = null;
function startDrag(node, e){
  try{ node.setPointerCapture(e.pointerId); } catch(_){}
  node.classList.add('dragging');
  currentDrag = { node, pid: e.pointerId, offX: e.clientX - node.getBoundingClientRect().left, offY: e.clientY - node.getBoundingClientRect().top };
  window.addEventListener('pointermove', onDrag);
  window.addEventListener('pointerup', onDrop);
  window.addEventListener('pointercancel', onDrop);
}
function makeDraggable(node){
  node.addEventListener('pointerdown', function(e){
    e.preventDefault();
    startDrag(node, e);
  });
}
function onDrag(e){
  if(!currentDrag || e.pointerId !== currentDrag.pid) return;
  const rect = canvas.getBoundingClientRect();
  let x = e.clientX - rect.left - currentDrag.offX;
  let y = e.clientY - rect.top - currentDrag.offY;
  x = Math.max(8, Math.min(rect.width - 96, x));
  y = Math.max(8, Math.min(rect.height - 96, y));
  currentDrag.node.style.left = x + 'px';
  currentDrag.node.style.top = y + 'px';
  highlightNearby(currentDrag.node);
}
function onDrop(e){
  if(!currentDrag || e.pointerId !== currentDrag.pid) return;
  try{ currentDrag.node.releasePointerCapture(currentDrag.pid); } catch(_){}
  currentDrag.node.classList.remove('dragging');
  attemptMerge(currentDrag.node);
  currentDrag = null;
  window.removeEventListener('pointermove', onDrag);
  window.removeEventListener('pointerup', onDrop);
  window.removeEventListener('pointercancel', onDrop);
  snapshotPush();
}

/* ---------- highlight nearby candidates ---------- */
function highlightNearby(node){
  const nodes = Array.from(document.querySelectorAll('.node')).filter(n=>n!==node);
  nodes.forEach(n=> n.classList.remove('near'));
  const r1 = node.getBoundingClientRect();
  const cx1 = r1.left + r1.width/2, cy1 = r1.top + r1.height/2;
  let nearest = null, minD = Infinity;
  nodes.forEach(n=>{
    const r2 = n.getBoundingClientRect();
    const d = Math.hypot(cx1 - (r2.left + r2.width/2), cy1 - (r2.top + r2.height/2));
    if(d < minD){ minD = d; nearest = n; }
  });
  if(nearest && minD < 90) nearest.classList.add('near');
}

/* ---------- merging ---------- */
function getComp(node){ return JSON.parse(node.dataset.composition || '[]'); }
function setComp(node, arr){ node.dataset.composition = JSON.stringify(arr); updateNodeDisplay(node, arr); }
function updateNodeDisplay(node, arr){
  const counts = {};
  arr.forEach(a=>counts[a]=(counts[a]||0)+1);
  const parts = Object.keys(counts).map(k => counts[k]===1 ? k : (k+counts[k]));
  node.querySelector('.sym').textContent = parts.slice(0,2).join('+');
  const mass = sumMassByIds(arr);
  node.querySelector('.massline').textContent = mass ? mass.toFixed(2) : '';
  node.querySelector('.state').textContent = '⚗️';
}

function sumMassByIds(ids){
  let sum = 0;
  ids.forEach(id=>{
    const el = ELEMENTS.find(e=>e.id===id);
    if(el && el.mass) sum += Number(el.mass);
    else {
      const prod = Object.values(REACTIONS).find(p=>p.id===id);
      if(prod && prod.mass) sum += Number(prod.mass);
    }
  });
  return sum;
}

function attemptMerge(node){
  const nodes = Array.from(document.querySelectorAll('.node')).filter(n=>n!==node);
  if(nodes.length===0) return;
  const r1 = node.getBoundingClientRect();
  const cx1 = r1.left + r1.width/2, cy1 = r1.top + r1.height/2;
  let nearest = null, minD = Infinity;
  nodes.forEach(n=>{
    const r2 = n.getBoundingClientRect();
    const d = Math.hypot(cx1 - (r2.left + r2.width/2), cy1 - (r2.top + r2.height/2));
    if(d < minD){ minD = d; nearest = n; }
  });
  if(!nearest || minD > 90) return;
  const compA = getComp(node), compB = getComp(nearest);
  const merged = compA.concat(compB);
  const direct = REACTIONS[makeKey(merged)];
  if(direct){ formProduct(node, nearest, direct); return; }
  for(const k in REACTIONS){
    const req = k.split('+');
    if(isSubsetMultiset(req, merged)){ formProduct(node, nearest, REACTIONS[k]); return; }
  }
  makeMixture(node, nearest);
}

function isSubsetMultiset(reqArr, poolArr){
  const pool = poolArr.slice();
  for(const r of reqArr){
    const idx = pool.indexOf(r);
    if(idx === -1) return false;
    pool.splice(idx,1);
  }
  return true;
}

function formProduct(n1, n2, product){
  const rect1 = n1.getBoundingClientRect(), rect2 = n2.getBoundingClientRect();
  const st = canvas.getBoundingClientRect();
  const x = ((rect1.left + rect1.width/2) + (rect2.left + rect2.width/2))/2 - st.left - 48;
  const y = ((rect1.top + rect1.height/2) + (rect2.top + rect2.height/2))/2 - st.top - 48;
  const meta = { id: product.id, name: product.name, mass: product.mass, state: product.state, color: '#2b9cff' };
  const prod = createNode(meta, x, y);
  prod.classList.add('merged');
  prod.dataset.composition = JSON.stringify([product.id]);
  updateNodeDisplay(prod, [product.id]);
  try{ n1.remove(); n2.remove(); }catch(e){}
  showProductInfo(product, prod);
}

function makeMixture(n1, n2){
  const comp = getComp(n1).concat(getComp(n2));
  const mass = sumMassByIds(comp);
  const meta = { id:'Mix', name:'Mixture', mass: mass, state:'liquid', color:'#6c7a89' };
  const m = createNode(meta, parseFloat(n1.style.left), parseFloat(n1.style.top));
  m.dataset.composition = JSON.stringify(comp);
  updateNodeDisplay(m, comp);
  try{ n1.remove(); n2.remove(); }catch(e){}
  showTemp('Mixture created');
}

/* ---------- result display ---------- */
function showProductInfo(product, node){
  node.querySelector('.sym').textContent = product.id;
  node.querySelector('.meta').textContent = product.name;
  node.querySelector('.massline').textContent = product.mass ? product.mass.toFixed(2) : '';
  node.querySelector('.state').textContent = stateEmoji(product.state);
  resTitle.textContent = product.name + ' (' + product.id + ')';
  resBody.textContent = 'State: ' + (product.state || '') + ' • Mass: ' + (product.mass || '');
  resultBox.style.display = 'block';
  setTimeout(()=> resultBox.style.display = 'none', 3000);
}

function showTemp(msg){ resTitle.textContent = msg; resBody.textContent = ''; resultBox.style.display = 'block'; setTimeout(()=> resultBox.style.display = 'none', 1800); }

/* ---------- Undo / Redo / Clear ---------- */
undoBtn.addEventListener('click', ()=>{ if(historyIndex > 0) snapshotRestore(historyIndex - 1); });
redoBtn.addEventListener('click', ()=>{ if(historyIndex < history.length - 1) snapshotRestore(historyIndex + 1); });
clearBtn.addEventListener('click', ()=>{ canvas.innerHTML = ''; snapshotPush(); showTemp('Canvas cleared'); });

/* ---------- Splash enter ---------- */
enterBtn.addEventListener('click', ()=>{ splash.style.display = 'none'; snapshotPush(); });

/* expose for debugging */
window.__EFL = { ELEMENTS, REACTIONS };