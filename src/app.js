"use strict";
/* =====================================================================
   Agentverse — Pixel Office v1.0 — main JavaScript
   Sections: 1 Data  2 Helpers  3 Views  4 Office scene  5 Actions  6 Start
   ===================================================================== */

/* ---------- 1. DATA: default workers + saved state ---------- */
const STORE_KEY = "pixelOfficeV1";
const PROVIDERS = ["Muse","Gemini","ChatGPT","Claude","Other"];
const CATEGORIES = ["Muse","Social","Agent AI"];
const ROLES = ["Researcher","Creative","Security / Checker","Builder","Writer","Planner","Teacher","Other"];
const COLOURS = ["#0e9594","#f28c28","#e85d75","#3a86ff","#8338ec","#2a9d8f","#ef476f","#118ab2","#06d6a0","#ffbe0b"];
const SKINS = ["#f2c79b","#c68863","#8d5a3b","#ffd9b3"];
const SHIRTS = ["#ff6b4a","#ffd166","#4fc3ff","#3ddc97","#ff8fab","#b388ff"];

function uid(){ return Date.now().toString(36) + Math.random().toString(36).slice(2,7); }
function defaultState(){
  const now = new Date().toISOString();
  const mk = (name,role,i,x,y) => ({ id:uid()+i, name, role, provider:"Muse", category:"Muse",
    colour:COLOURS[i], skin:SKINS[i%SKINS.length], shirt:SHIRTS[i%SHIRTS.length],
    x, y, homeX:x, homeY:y, status:"Ready", lastActive:now, latestReport:"" });
  return {
    workers:[ mk("Yuuki","Researcher",0,63,32), mk("Yui","Creative",1,82,48),
              mk("Tifa","Security / Checker",2,36,54), mk("Raa","Builder",3,84,76) ],
    sessions:[], chat:[], discussions:[],
    settings:{ theme:"plum", weather:"morning", sound:false, seasonal:false, meeting:false }
  };
}
let state;
try { state = JSON.parse(localStorage.getItem(STORE_KEY)) || defaultState(); }
catch(e){ state = defaultState(); }
if(!state.workers || !state.settings) state = defaultState();
function save(){ localStorage.setItem(STORE_KEY, JSON.stringify(state)); }

/* Screen state (not saved): which view is open, search text, filters */
let view = "accounts";
let accountTab = "Muse", accountSearch = "";
let broadcastDraft = { task:"", picked:{} };
let agentDraft = { task:"", rounds:1, leader:"Muse", lang:"Bangla",
                   members:{Muse:true,Gemini:true,ChatGPT:true,Claude:true} };
let openSessionId = null;

/* ---------- 2. HELPERS ---------- */
const $ = s => document.querySelector(s);
const esc = s => String(s==null?"":s).replace(/[&<>"']/g,
  c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
function fmtDate(iso){ if(!iso) return "—";
  const d = new Date(iso);
  return d.toLocaleDateString(undefined,{day:"numeric",month:"short"}) + " " +
         d.toLocaleTimeString(undefined,{hour:"2-digit",minute:"2-digit"}); }
function workerById(id){ return state.workers.find(w=>w.id===id); }
function toast(msg){ const t=$("#toast"); t.textContent=msg; t.classList.add("show");
  setTimeout(()=>t.classList.remove("show"),2600); clickSound(); }
let audioCtx = null;
function clickSound(){ if(!state.settings.sound) return;
  try{ audioCtx = audioCtx || new (window.AudioContext||window.webkitAudioContext)();
    const o=audioCtx.createOscillator(), g=audioCtx.createGain();
    o.frequency.value=740; g.gain.value=.06; o.connect(g); g.connect(audioCtx.destination);
    o.start(); g.gain.exponentialRampToValueAtTime(.0001, audioCtx.currentTime+.12);
    o.stop(audioCtx.currentTime+.13); }catch(e){} }
async function copyText(text, okMsg){
  try{ await navigator.clipboard.writeText(text); toast(okMsg||"Copied ✓ কপি হয়েছে"); }
  catch(e){ const ta=document.createElement("textarea"); ta.value=text;
    document.body.appendChild(ta); ta.select();
    try{ document.execCommand("copy"); toast(okMsg||"Copied ✓"); }
    catch(e2){ toast("Copy failed — select and copy manually"); }
    ta.remove(); }
}
function download(name, content, type){
  const a=document.createElement("a");
  a.href=URL.createObjectURL(new Blob([content],{type:type||"text/plain"}));
  a.download=name; a.click(); setTimeout(()=>URL.revokeObjectURL(a.href),2000);
}
function avatarHTML(w,size){ size=size||56;
  return `<div class="avatar" style="background:${w.colour};width:${size}px;height:${size}px;font-size:${Math.round(size*.42)}px">${esc(w.name.slice(0,1).toUpperCase())}</div>`; }

/* Small original pixel-person drawn with SVG rectangles */
function spriteSVG(w){
  return `<svg viewBox="0 0 16 20" aria-hidden="true">
    <rect x="4" y="1" width="8" height="2" fill="#2b2b2b"/>
    <rect x="3" y="3" width="10" height="6" fill="${w.skin}"/>
    <rect x="5" y="6" width="2" height="2" fill="#222"/><rect x="9" y="6" width="2" height="2" fill="#222"/>
    <rect x="7" y="8" width="2" height="1" fill="#a3543f"/>
    <rect x="3" y="9" width="10" height="6" fill="${w.shirt}"/>
    <rect x="1" y="10" width="2" height="5" fill="${w.skin}"/><rect x="13" y="10" width="2" height="5" fill="${w.skin}"/>
    <rect x="4" y="15" width="3" height="4" fill="#33415c"/><rect x="9" y="15" width="3" height="4" fill="#33415c"/>
    <rect x="3" y="19" width="4" height="1" fill="#222"/><rect x="9" y="19" width="4" height="1" fill="#222"/>
  </svg>`;
}

/* ---------- 3. VIEWS: each function returns HTML for one screen ---------- */
function headerHTML(){
  return `
  <div class="row"><div><h1>Hi Moho</h1><div class="muted">Agentverse — Pixel Office</div><div class="rule"></div>
  <div class="sub">Your virtual AI office</div></div><div class="spacer"></div>
  <span class="pill">${state.workers.length} / 10 staff</span></div>
  <div class="quick">
    <button onclick="go('broadcast')">📣<br>Broadcast</button>
    <button onclick="go('musetalk')">💬<br>Muse Talk</button>
    <button onclick="go('agenttalk')">🤖<br>Agent Talk</button>
    <button onclick="go('features')">✦<br>Features</button>
  </div>
  <div class="card office-card">
    <div class="row"><div><h3>Pixel Office</h3>
    <div>${state.workers.length} AI staff ready to work</div>
    <div class="bn">তোমার সব AI worker এক অফিসে</div></div>
    <div class="spacer"></div>
    <button class="primary" onclick="go('office')">Open Office</button></div>
  </div>`;
}

function accountsHTML(){
  const list = state.workers.filter(w =>
    (accountTab==="All" || w.category===accountTab) &&
    (w.name+" "+w.role+" "+w.provider).toLowerCase().includes(accountSearch.toLowerCase()));
  return headerHTML() + `
  <h2>Muse Accounts</h2>
  <div class="bn">তোমার AI worker-দের list — tap করলে detail খুলবে</div>
  <div class="tabs">${["Muse","Social","Agent AI","All"].map(t =>
    `<button class="${accountTab===t?'active':''}" onclick="setTab('${t}')">${t}</button>`).join("")}
    <span class="pill">${list.length} cards</span></div>
  <input type="search" placeholder="Search worker… খুঁজুন" value="${esc(accountSearch)}"
         oninput="accountSearch=this.value;renderAccountsList()">
  <div id="accountsList">${accountsListHTML(list)}</div>
  <button class="primary" style="width:100%" onclick="editWorker(null)"
    ${state.workers.length>=10?"disabled":""}>+ Add worker (max 10)</button>`;
}
function accountsListHTML(list){
  if(!list.length) return `<div class="card">No worker here yet. <span class="bn">এই tab-এ এখনো কেউ নেই — Add worker চাপুন।</span></div>`;
  return list.map(w => `
  <div class="card worker-card">
    ${avatarHTML(w)}
    <div class="meta"><h3>${esc(w.name)}</h3>
      <div class="bn">${esc(w.role)} • ${esc(w.provider)}</div>
      <div class="bn"><span class="dot"></span> ${esc(w.status)} • Last active ${fmtDate(w.lastActive)}</div>
    </div>
    <button class="small" onclick="openWorker('${w.id}')">Open</button>
    <button class="small" aria-label="Edit ${esc(w.name)}" onclick="editWorker('${w.id}')">•••</button>
  </div>`).join("");
}
function renderAccountsList(){
  const list = state.workers.filter(w =>
    (accountTab==="All" || w.category===accountTab) &&
    (w.name+" "+w.role+" "+w.provider).toLowerCase().includes(accountSearch.toLowerCase()));
  const el = $("#accountsList"); if(el) el.innerHTML = accountsListHTML(list);
}

/* Original top-down pixel office floor plan (SVG rectangles, my own drawing) */
function floorPlanSVG(){
  const desk=(x,y)=>`<rect x="${x}" y="${y}" width="74" height="34" fill="#8a5a33"/><rect x="${x+6}" y="${y+5}" width="26" height="18" fill="#20303f"/><rect x="${x+9}" y="${y+8}" width="20" height="12" fill="#7fd4ff"/><rect x="${x+42}" y="${y+5}" width="26" height="18" fill="#20303f"/><rect x="${x+45}" y="${y+8}" width="20" height="12" fill="#a8ffc9"/>`;
  const plant=(x,y)=>`<rect x="${x}" y="${y+14}" width="16" height="14" fill="#a3543f"/><circle cx="${x+8}" cy="${y+8}" r="13" fill="#2e9e5b"/><circle cx="${x+2}" cy="${y+14}" r="8" fill="#37b96c"/><circle cx="${x+15}" cy="${y+14}" r="8" fill="#25854c"/>`;
  const sofa=(x,y,c)=>`<rect x="${x}" y="${y}" width="76" height="30" rx="8" fill="${c}"/><rect x="${x+6}" y="${y+6}" width="30" height="18" rx="5" fill="#ffffff33"/><rect x="${x+40}" y="${y+6}" width="30" height="18" rx="5" fill="#ffffff33"/>`;
  return `<svg viewBox="0 0 800 600" role="img" aria-label="Pixel office floor plan">
  <rect width="800" height="600" fill="#241610"/>
  <!-- Boss office (top-left) -->
  <rect x="18" y="18" width="330" height="220" fill="#c98d54"/>
  <rect x="18" y="18" width="330" height="220" fill="none" stroke="#6b4423" stroke-width="8"/>
  <rect x="70" y="86" width="226" height="120" fill="#4a5d7e"/><rect x="82" y="98" width="202" height="96" fill="#5b7196"/>
  <rect x="118" y="112" width="130" height="52" fill="#7a4a21"/><rect x="128" y="120" width="110" height="36" fill="#2e6b4f"/>
  <rect x="162" y="52" width="42" height="42" rx="8" fill="#333"/>
  <rect x="176" y="30" width="126" height="34" fill="#20303f"/><rect x="184" y="37" width="110" height="20" fill="#ffb37f"/>
  ${sofa(34,150,"#5d6d8c")}${plant(300,36)}${plant(34,196)}
  <text x="34" y="44" font-size="17" font-weight="700" fill="#3a2410">BOSS OFFICE</text>
  <!-- Work area (top-right) -->
  <rect x="432" y="18" width="350" height="280" fill="#9aa3ad"/>
  <rect x="432" y="18" width="350" height="280" fill="none" stroke="#5c666f" stroke-width="8"/>
  ${[0,1,2,3].map(i=>`<line x1="${432+i*88}" y1="18" x2="${432+i*88}" y2="298" stroke="#868f99" stroke-width="2"/>`).join("")}
  ${desk(462,64)}${desk(596,64)}${desk(462,168)}${desk(596,168)}${desk(596,240)}
  <rect x="452" y="30" width="150" height="26" fill="#20303f"/><rect x="458" y="35" width="64" height="16" fill="#7fd4ff"/><rect x="530" y="35" width="64" height="16" fill="#a8ffc9"/>
  ${plant(740,250)}${plant(448,256)}
  <text x="448" y="44" font-size="17" font-weight="700" fill="#2c343c"></text>
  <text x="620" y="44" font-size="17" font-weight="700" fill="#2c343c">WORK AREA</text>
  <!-- Lounge (mid-left) -->
  <rect x="18" y="258" width="250" height="150" fill="#e0aa6e"/>
  <rect x="18" y="258" width="250" height="150" fill="none" stroke="#8a5a33" stroke-width="8"/>
  <rect x="66" y="300" width="150" height="76" fill="#7e93b8"/>${sofa(40,318,"#44597c")}${sofa(150,318,"#44597c")}
  <rect x="150" y="272" width="80" height="26" fill="#6b4423"/>${plant(226,366)}
  <text x="34" y="284" font-size="17" font-weight="700" fill="#4a2f14">LOUNGE</text>
  <!-- Kitchen (bottom-left) -->
  <rect x="18" y="428" width="300" height="154" fill="#e8b877"/>
  <rect x="18" y="428" width="300" height="154" fill="none" stroke="#8a5a33" stroke-width="8"/>
  <rect x="34" y="470" width="180" height="34" fill="#f4ead8"/><rect x="46" y="478" width="34" height="18" fill="#333"/><rect x="96" y="476" width="40" height="20" fill="#b8c4cc"/>
  <rect x="240" y="462" width="56" height="74" fill="#cfd8dc"/><rect x="240" y="486" width="56" height="4" fill="#90a4ae"/>
  <rect x="70" y="524" width="120" height="36" fill="#8a5a33"/><circle cx="96" cy="516" r="11" fill="#6b4423"/><circle cx="164" cy="516" r="11" fill="#6b4423"/>
  ${plant(34,540)}${plant(272,540)}
  <text x="34" y="456" font-size="17" font-weight="700" fill="#4a2f14">KITCHEN</text>
  <!-- Hallway (centre) -->
  <rect x="348" y="238" width="120" height="344" fill="#565d66"/>
  <rect x="468" y="318" width="314" height="70" fill="#565d66"/>
  ${[0,1,2,3,4].map(i=>`<line x1="348" y1="${300+i*62}" x2="468" y2="${300+i*62}" stroke="#454b53" stroke-width="3"/>`).join("")}
  ${plant(356,250)}${plant(428,540)}
  <!-- Meeting room (bottom-right) -->
  <rect x="488" y="408" width="294" height="174" fill="#d9a05f"/>
  <rect x="488" y="408" width="294" height="174" fill="none" stroke="#8a5a33" stroke-width="8"/>
  <rect x="548" y="422" width="174" height="44" fill="#f4ead8"/><rect x="558" y="430" width="70" height="8" fill="#7e93b8"/><rect x="558" y="444" width="110" height="8" fill="#b8c4cc"/>
  <circle cx="635" cy="528" r="46" fill="#33415c"/><circle cx="635" cy="528" r="34" fill="#42557a"/>
  ${[0,45,90,135,180,225,270,315].map(a=>{const r=a*Math.PI/180;
    return `<rect x="${635+Math.cos(r)*58-11}" y="${528+Math.sin(r)*58-11}" width="22" height="22" rx="5" fill="#2b2b2b"/>`;}).join("")}
  ${plant(500,540)}${plant(738,540)}
  <text x="504" y="576" font-size="17" font-weight="700" fill="#4a2f14">MEETING</text>
  </svg>`;
}

const WEATHERS = { morning:"Bright morning", afternoon:"Afternoon",
                   evening:"Evening", rainy:"Rainy", night:"Night" };
function officeHTML(){
  const s = state.settings;
  const latest = [...state.workers].filter(w=>w.latestReport)
                   .sort((a,b)=>new Date(b.lastActive)-new Date(a.lastActive))[0];
  const bubble = latest
    ? `${esc(latest.name)}: ${esc(latest.latestReport.slice(0,90))}${latest.latestReport.length>90?"…":""}`
    : "Discussion: No report";
  const rain = s.weather==="rainy"
    ? `<div class="rain">${Array.from({length:36},(_,i)=>
        `<i style="left:${(i*2.8)%100}%;animation-delay:${(i%9)*0.11}s"></i>`).join("")}</div>` : "";
  return `
  <h2>Pixel Office</h2><div class="rule"></div>
  <div class="sub">Your virtual AI office — tap a worker to open</div>
  <div class="office-scene" id="scene">
    ${floorPlanSVG()}
    <div class="weather-tint w-${s.weather}"></div>${rain}
    ${s.seasonal?'<div class="seasonal"></div>':""}
    <div class="bubble" style="right:4%;top:6%">${bubble}</div>
    ${state.workers.map(w=>`
      <button class="sprite" id="sprite-${w.id}" style="left:${w.x}%;top:${w.y}%"
        onclick="openWorker('${w.id}')" aria-label="Open ${esc(w.name)}">
        ${spriteSVG(w)}<span class="name">• ${esc(w.name)}</span>
      </button>`).join("")}
  </div>
  <p>Pixel workers type in the work area, then walk the hallway to the meeting
     room, kitchen, lounge or boss office. Speech bubbles show each worker's
     latest report — not real-time monitoring. Staff: ${state.workers.length} of 10.
     Long-press / edit a worker to rename them; the office label changes too.</p>
  <p class="bn">Worker-এ tap করলে তার detail খুলবে। Bubble-এ শেষ report দেখায়, live monitoring না।</p>
  <div class="card">
    <label>Office window weather: ${WEATHERS[s.weather]}</label>
    <select onchange="setSetting('weather',this.value)">
      ${Object.keys(WEATHERS).map(k=>`<option value="${k}" ${s.weather===k?"selected":""}>${WEATHERS[k]}</option>`).join("")}
    </select>
    <button class="primary" style="width:100%" onclick="officeOptions()">✦ Office: meetings, photo, sound, seasonal</button>
  </div>`;
}

function monitorHTML(){
  const totalTasks = state.sessions.reduce((n,s)=>n+(s.tasks?s.tasks.length:0),0);
  const doneTasks  = state.sessions.reduce((n,s)=>n+(s.tasks?s.tasks.filter(t=>t.status==="done").length:0),0);
  const active = state.workers.filter(w=>w.status!=="Ready").length;
  /* 7-day activity from real stored sessions */
  const days=[]; const today=new Date(); today.setHours(0,0,0,0);
  for(let i=6;i>=0;i--){ const d=new Date(today); d.setDate(d.getDate()-i);
    const count = state.sessions.filter(s=>{ const sd=new Date(s.created); sd.setHours(0,0,0,0);
      return sd.getTime()===d.getTime(); }).length;
    days.push({label:d.toLocaleDateString(undefined,{weekday:"short"}),count}); }
  const max = Math.max(1,...days.map(d=>d.count));
  return `
  <h2>Monitor</h2><div class="sub">Accounts linked on this device</div>
  <h3>Session Summary</h3>
  <div class="grid c4">
    <div class="card"><div class="bn">Profiles</div><div class="big-num">${state.workers.length}</div>Accounts</div>
    <div class="card"><div class="bn">Session data</div><div class="big-num">${doneTasks}/${totalTasks}</div>Tasks done</div>
    <div class="card"><div class="bn">Warm / active</div><div class="big-num">${active}</div>Working now</div>
    <div class="card"><div class="bn">Total sessions</div><div class="big-num">${state.sessions.length}</div>All time</div>
  </div>
  <div class="card"><h3>7-Day Session Activity</h3>
    <div class="bn">আসল saved data থেকে হিসাব — fake number না</div>
    <div class="bars">${days.map(d=>`<div class="bar-col">
      <div>${d.count}</div><div class="bar" style="height:${8+d.count/max*72}px"></div>${d.label}</div>`).join("")}
    </div></div>
  <div class="card"><h3>All Slots Progress — Report Monitor</h3>
    <div class="bn">প্রতিটা worker-এর শেষ report এখানে</div>
    ${state.workers.map(w=>`<div class="row" style="padding:10px 0;border-top:1px solid var(--line)">
      ${avatarHTML(w,40)}<div style="flex:1;min-width:0"><b>${esc(w.name)}</b>
      <div class="bn">${w.latestReport?esc(w.latestReport.slice(0,140)):"No report yet — এখনো report নেই"}</div></div>
      ${w.latestReport?`<button class="small" onclick="copyText(workerById('${w.id}').latestReport)">Copy</button>`:""}
    </div>`).join("")}
  </div>`;
}

function sessionsHTML(){
  if(openSessionId){ const s=state.sessions.find(x=>x.id===openSessionId);
    if(s) return sessionDetailHTML(s); openSessionId=null; }
  return `<h2>Sessions</h2><div class="sub">Broadcast + discussion history</div>
  ${state.sessions.length? [...state.sessions].reverse().map(s=>`
    <div class="card"><div class="row"><div style="flex:1;min-width:0">
      <h3>${esc(s.type==="agenttalk"?"Agent Talk":"Broadcast")}: ${esc(s.task.slice(0,70))}</h3>
      <div class="bn">${fmtDate(s.created)} • ${s.tasks?s.tasks.length:0} worker(s) •
      ${s.tasks?s.tasks.filter(t=>t.status==="done").length:0} done</div></div>
      <button class="small" onclick="openSessionId='${s.id}';render()">Open</button>
      <button class="small danger" onclick="deleteSession('${s.id}')">Delete</button>
    </div></div>`).join("")
  : `<div class="card">No sessions yet. <span class="bn">Broadcast পাঠালে এখানে history জমবে।</span></div>`}`;
}
function sessionDetailHTML(s){
  return `<button class="small" onclick="openSessionId=null;render()">← Back</button>
  <h2>${esc(s.type==="agenttalk"?"Agent Talk":"Broadcast")}</h2>
  <div class="card"><b>Task:</b> ${esc(s.task)}<div class="bn">${fmtDate(s.created)}</div></div>
  ${(s.tasks||[]).map((t,i)=>{ const w=workerById(t.workerId);
    return `<div class="card"><div class="row">${w?avatarHTML(w,40):""}
      <b>${esc(w?w.name:t.workerName||"Worker")}</b>
      <span class="pill ${t.status}">${t.status}</span><div class="spacer"></div>
      <button class="small" onclick="copyTaskPacket('${s.id}',${i})">Copy task for this agent</button></div>
      ${t.report?`<p style="white-space:pre-wrap">${esc(t.report)}</p>`:`<p class="bn">No report yet.</p>`}
      <label>Paste report back — report এনে এখানে paste করুন</label>
      <textarea id="report-${s.id}-${i}" placeholder="Paste the agent's real reply here…"></textarea>
      <button class="primary small" onclick="saveReport('${s.id}',${i})">Save report ✓</button>
    </div>`;}).join("")}`;
}

function settingsHTML(){
  const s=state.settings;
  return `<h2>Settings</h2><div class="sub">Theme, office, data</div>
  <div class="card"><h3>Theme</h3>
    <div class="row">
      <button class="${s.theme==='plum'?'primary':''}" onclick="setSetting('theme','plum')">Plum (default)</button>
      <button class="${s.theme==='mint'?'primary':''}" onclick="setSetting('theme','mint')">Mint / Light</button>
    </div>
    <label>Office weather</label>
    <select onchange="setSetting('weather',this.value)">
      ${Object.keys(WEATHERS).map(k=>`<option value="${k}" ${s.weather===k?"selected":""}>${WEATHERS[k]}</option>`).join("")}
    </select>
    <label class="check"><input type="checkbox" ${s.sound?"checked":""} onchange="setSetting('sound',this.checked)"> Sound (tiny click)</label>
    <label class="check"><input type="checkbox" ${s.seasonal?"checked":""} onchange="setSetting('seasonal',this.checked)"> Seasonal decoration</label>
  </div>
  <div class="card"><h3>Backup — data অন্য device-এ নিন</h3>
    <p class="bn">Data এই device-এর browser-এই থাকে (localStorage), auto-sync হয় না।
    অন্য phone/laptop-এ নিতে Export করে file পাঠান, সেখানে Import করুন।</p>
    <div class="row"><button class="primary" onclick="exportData()">Export JSON</button>
    <label style="margin:0"><span class="pill" style="padding:12px 16px;cursor:pointer">Import JSON</span>
    <input type="file" accept=".json,application/json" class="hidden" onchange="importData(this)"></label></div>
  </div>
  <div class="card"><h3>কীভাবে ব্যবহার করবেন (Bangla help)</h3>
    <p class="bn">1) Broadcast-এ task লিখে worker বেছে পাঠান।<br>
    2) প্রতিটা worker-এর "Copy task" চেপে task copy করুন।<br>
    3) সেই task আপনার আসল Muse / Gemini / ChatGPT / Claude account-এ paste করুন।<br>
    4) ওর উত্তর copy করে এখানে "Paste report back"-এ বসিয়ে Save করুন।<br>
    5) Worker-এর bubble, Monitor আর Sessions নিজে update হবে।<br><br>
    সৎ কথা: এই app আপনার অন্য account-এ নিজে login করতে পারে না।
    App-এর ভেতরের "Demo reply" শুধু practice/plan — আসল উত্তর না।
    কখনো API key এই app-এ লিখবেন না।</p>
  </div>
  <div class="card"><h3>Danger zone</h3>
    <button class="danger" onclick="resetData()">Reset all data</button></div>`;
}

/* ---------- Broadcast: one task to many workers ---------- */
function broadcastHTML(){
  if(!Object.keys(broadcastDraft.picked).length)
    state.workers.forEach(w=>broadcastDraft.picked[w.id]=true);
  return `<button class="small" onclick="go('accounts')">← Back</button>
  <h2>Broadcast</h2><div class="sub">One task for your whole team</div>
  <div class="card">
    <label>Task — কাজটা লিখুন</label>
    <textarea id="bcTask" placeholder="e.g. Research 5 free tools for CSE students and report the best one">${esc(broadcastDraft.task)}</textarea>
    <label>Send to — কাদের পাঠাবেন</label>
    ${state.workers.map(w=>`<label class="check">
      <input type="checkbox" ${broadcastDraft.picked[w.id]?"checked":""}
        onchange="broadcastDraft.picked['${w.id}']=this.checked">
      ${esc(w.name)} <span class="bn">(${esc(w.role)} • ${esc(w.provider)})</span></label>`).join("")}
    <button class="primary" style="width:100%" onclick="sendBroadcast()">Send Broadcast 📣</button>
    <p class="bn">পাঠালে প্রতিটা worker-এর জন্য আলাদা task তৈরি হবে। তারপর "Copy task"
    করে আসল account-এ paste করুন, উত্তর এনে report-এ বসান।</p>
  </div>
  <div id="bcResult"></div>`;
}
function taskPacket(worker, task){
  return `You are ${worker.name}, my AI worker. Your role: ${worker.role}.
You are part of my Agentverse (Pixel Office) team. Other workers may get the same task —
do YOUR role's part best.

TASK:
${task}

Please reply with a short report:
1) What you did / found
2) Your best answer or result
3) Any problem or question for me (Moho)
Keep it clear and short. Reply in easy English, with Bangla summary if possible.`;
}
function sendBroadcast(){
  const task = $("#bcTask").value.trim();
  if(!task){ toast("Write a task first — আগে task লিখুন"); return; }
  const picked = state.workers.filter(w=>broadcastDraft.picked[w.id]);
  if(!picked.length){ toast("Pick at least one worker"); return; }
  const session = { id:uid(), type:"broadcast", task, created:new Date().toISOString(),
    tasks:picked.map(w=>({workerId:w.id, workerName:w.name, status:"pending", report:""})) };
  picked.forEach(w=>{ w.status="Working"; w.lastActive=new Date().toISOString(); });
  state.sessions.push(session); broadcastDraft.task=""; save(); render();
  openSessionId = session.id; view="sessions"; render();
  toast("Broadcast sent ✓ এখন Copy task করে আসল account-এ পাঠান");
}
function copyTaskPacket(sessionId, i){
  const s=state.sessions.find(x=>x.id===sessionId); if(!s) return;
  const w=workerById(s.tasks[i].workerId) ||
          {name:s.tasks[i].workerName||"Worker", role:"Helper"};
  if(s.tasks[i].status==="pending"){ s.tasks[i].status="working"; save(); }
  copyText(taskPacket(w,s.task), "Task copied ✓ আসল account-এ paste করুন");
  render();
}
function saveReport(sessionId, i){
  const s=state.sessions.find(x=>x.id===sessionId); if(!s) return;
  const text=($("#report-"+sessionId+"-"+i)||{}).value||"";
  if(!text.trim()){ toast("Paste the report first"); return; }
  s.tasks[i].report=text.trim(); s.tasks[i].status="done";
  const w=workerById(s.tasks[i].workerId);
  if(w){ w.latestReport=text.trim(); w.status="Ready";
         w.lastActive=new Date().toISOString(); }
  save(); render(); toast("Report saved ✓ bubble + Monitor updated");
}

/* ---------- Muse Talk: group chat with demo replies ---------- */
function demoReply(w, msg){
  const m = msg.toLowerCase();
  const topic = msg.length>60 ? msg.slice(0,60)+"…" : msg;
  const byRole = {
    "Researcher":`I will research "${topic}" from good sources first, then give you a short, checked report.`,
    "Creative":`Nice task! For "${topic}" I will make 3 creative ideas, then pick the best one for you.`,
    "Security / Checker":`Before we start "${topic}", I will check: is it safe, legal and correct? Then I will report the risks.`,
    "Builder":`I will build "${topic}" step by step, test it, and report what works and what is left.`,
    "Writer":`I will write "${topic}" in easy, clear words and give you a ready draft.`,
    "Planner":`I will split "${topic}" into small steps with order and time, so nothing is missed.`,
    "Teacher":`I will explain "${topic}" from zero, in easy Bangla + English, with examples.`
  };
  return byRole[w.role] || `Got it, Moho. As your ${w.role}, I will work on "${topic}" and report back.`;
}
function musetalkHTML(){
  return `<button class="small" onclick="go('accounts')">← Back</button>
  <h2>Muse Talk</h2><div class="sub">Group chat — all workers together</div>
  <div class="card">
    <p class="bn">এখানকার উত্তর "Demo reply" — plan/practice-এর জন্য। আসল উত্তরের জন্য
    message copy করে আসল account-এ পাঠান, উত্তর এনে নিচে paste করুন।</p>
    <div id="chatBox">
    ${state.chat.length? state.chat.map(m=>`
      <div class="msg ${m.from==='me'?'me':'them'}">
        <span class="who">${esc(m.who)}${m.demo?" • Demo reply":""} • ${fmtDate(m.at)}</span>
        ${esc(m.text)}</div>`).join("")
      : `<p class="bn">No messages yet. নিচে message লিখুন।</p>`}
    </div>
    <label>Write a message — message লিখুন</label>
    <textarea id="chatInput" placeholder="e.g. Team, plan my study for this week"></textarea>
    <div class="row">
      <button class="primary" onclick="sendChat()">Send</button>
      <button onclick="copyChatForReal()">Copy for real agents</button>
    </div>
    <label>Paste a real reply back — আসল উত্তর paste করুন</label>
    <div class="row">
      <select id="pasteWho" style="flex:1">${state.workers.map(w=>
        `<option value="${w.id}">${esc(w.name)}</option>`).join("")}</select>
    </div>
    <textarea id="pasteReply" placeholder="Paste the real agent's reply here…"></textarea>
    <button class="gold" onclick="pasteRealReply()">Add real reply ✓</button>
  </div>`;
}
function sendChat(){
  const text=$("#chatInput").value.trim(); if(!text){ toast("Write a message first"); return; }
  state.chat.push({from:"me",who:"Moho (leader)",text,at:new Date().toISOString()});
  state.workers.forEach(w=>state.chat.push({from:w.id,who:w.name,demo:true,
    text:demoReply(w,text),at:new Date().toISOString()}));
  save(); render(); window.scrollTo(0,document.body.scrollHeight);
}
function copyChatForReal(){
  const text=($("#chatInput")||{}).value||"";
  if(!text.trim()){ toast("Write a message first"); return; }
  copyText("Team task from Moho:\n"+text+"\n\nReply with your part and a short report.",
           "Copied ✓ আসল account-এ paste করুন");
}
function pasteRealReply(){
  const w=workerById($("#pasteWho").value);
  const text=$("#pasteReply").value.trim();
  if(!w||!text){ toast("Pick worker + paste reply"); return; }
  state.chat.push({from:w.id,who:w.name,text,at:new Date().toISOString()});
  w.latestReport=text; w.lastActive=new Date().toISOString(); w.status="Ready";
  save(); render(); toast("Real reply added ✓");
}

/* ---------- Agent Talk: Muse + Gemini + ChatGPT + Claude discussion ---------- */
const AGENT_ROLES = { Muse:"Leader planner — makes the plan and final summary",
  Gemini:"Researcher — finds facts, options and examples",
  ChatGPT:"Builder — writes, codes and makes the draft",
  Claude:"Checker — checks quality, risks and mistakes" };
function agenttalkHTML(){
  const d=agentDraft;
  return `<button class="small" onclick="go('accounts')">← Back</button>
  <h2>Agent Talk</h2><div class="sub">Muse • Gemini • ChatGPT • Claude — you are the leader</div>
  <div class="card">
    <p class="bn">সৎ কথা: আসল Gemini/ChatGPT/Claude উত্তর পেতে আপনার নিজের account লাগবে।
    এখানে discussion plan + Demo turn তৈরি হয়; "Copy full prompt" করে আসল account-গুলোতে
    পাঠান, উত্তর এনে paste করুন। কখনো API key এখানে লিখবেন না।</p>
    <label>Task / topic — বিষয় লিখুন</label>
    <textarea id="agTask" placeholder="e.g. Best way to learn C programming in 30 days">${esc(d.task)}</textarea>
    <label>Members</label>
    ${Object.keys(AGENT_ROLES).map(a=>`<label class="check">
      <input type="checkbox" ${d.members[a]?"checked":""} onchange="agentDraft.members['${a}']=this.checked">
      ${a} <span class="bn">— ${AGENT_ROLES[a]}</span></label>`).join("")}
    <div class="grid c2">
      <div><label>Rounds</label><select onchange="agentDraft.rounds=+this.value">
        ${[1,2,3].map(n=>`<option ${d.rounds===n?"selected":""}>${n}</option>`).join("")}</select></div>
      <div><label>Leader (final summary)</label><select onchange="agentDraft.leader=this.value">
        ${Object.keys(AGENT_ROLES).map(a=>`<option ${d.leader===a?"selected":""}>${a}</option>`).join("")}</select></div>
    </div>
    <label>Language</label>
    <select onchange="agentDraft.lang=this.value">
      ${["Bangla","English","Bangla + English"].map(l=>`<option ${d.lang===l?"selected":""}>${l}</option>`).join("")}
    </select>
    <div class="row">
      <button class="primary" onclick="runAgentTalk()">Start discussion</button>
      <button onclick="copyAgentPrompt()">Copy full discussion prompt</button>
    </div>
  </div>
  <div id="agResult">${state.discussions.length?discussionHTML(state.discussions[state.discussions.length-1]):""}</div>`;
}
function agentPromptText(){
  const d=agentDraft, members=Object.keys(AGENT_ROLES).filter(a=>d.members[a]);
  return `MULTI-AI DISCUSSION — I (Moho) am the leader.
Members: ${members.join(", ")}. Rounds: ${d.rounds}. Leader for final summary: ${d.leader}.
Language: ${d.lang} (easy words).

TOPIC / TASK:
${d.task || "(write task)"}

Rules:
- Each member speaks in turn, doing their role:
${members.map(a=>`  • ${a}: ${AGENT_ROLES[a]}`).join("\n")}
- Round 1: your best idea/answer. Later rounds: improve others' ideas, fix mistakes.
- End: ${d.leader} gives final summary + checklist of next steps for me.
- Be honest: if unsure, say so. No fake facts.`;
}
function copyAgentPrompt(){
  agentDraft.task=($("#agTask")||{}).value||agentDraft.task;
  if(!agentDraft.task.trim()){ toast("Write the task first"); return; }
  copyText(agentPromptText(),"Prompt copied ✓ আসল AI-তে paste করুন");
}
function runAgentTalk(){
  const d=agentDraft; d.task=($("#agTask")||{}).value||"";
  if(!d.task.trim()){ toast("Write the task first"); return; }
  const members=Object.keys(AGENT_ROLES).filter(a=>d.members[a]);
  if(!members.length){ toast("Pick at least one member"); return; }
  const turns=[];
  for(let r=1;r<=d.rounds;r++) members.forEach(a=>{
    const base={ Muse:`Plan: I split "${d.task.slice(0,50)}" into small steps, give each member a part, and keep the final checklist.`,
      Gemini:`Research: I will find facts, good options and examples for this topic, and mark what is verified.`,
      ChatGPT:`Build: I will make the first draft / solution, simple and ready to use.`,
      Claude:`Check: I will check quality, risks and mistakes, and suggest fixes before we finish.` }[a];
    turns.push({who:a,round:r,text:(r>1?`Round ${r} improvement: `:"")+base});
  });
  const disc={ id:uid(), task:d.task, created:new Date().toISOString(), turns,
    leader:d.leader, realAnswers:"" };
  state.discussions.push(disc);
  state.sessions.push({id:uid(),type:"agenttalk",task:d.task,created:disc.created,tasks:[]});
  save(); render(); toast("Discussion ready (Demo) ✓");
}
function discussionHTML(disc){
  return `<div class="card"><h3>Discussion: ${esc(disc.task.slice(0,80))}</h3>
  <div class="bn">${fmtDate(disc.created)} • Demo turns — আসল উত্তর নিচে paste করুন</div>
  ${disc.turns.map(t=>`<div class="msg them"><span class="who">${esc(t.who)} • Round ${t.round} • Demo reply</span>${esc(t.text)}</div>`).join("")}
  <div class="msg them"><span class="who">${esc(disc.leader)} • Leader summary checklist (Demo)</span>
  ✓ Best idea chosen  ✓ Risks checked  ✓ Next step for Moho written  ✓ Report saved in Sessions</div>
  <label>Paste real answers back — আসল উত্তরগুলো paste করুন</label>
  <textarea id="realAnswers" placeholder="Paste real Gemini / ChatGPT / Claude / Muse answers here…">${esc(disc.realAnswers||"")}</textarea>
  <button class="gold small" onclick="saveRealAnswers('${disc.id}')">Save real answers ✓</button></div>`;
}
function saveRealAnswers(id){
  const disc=state.discussions.find(d=>d.id===id); if(!disc) return;
  disc.realAnswers=($("#realAnswers")||{}).value||""; save();
  toast("Real answers saved ✓");
}

/* ---------- Features page ---------- */
function featuresHTML(){
  const rows=[
    ["Pixel Office","Animated office, tap a worker, report bubbles, weather, meeting, seasonal, photo summary."],
    ["Accounts","Up to 10 workers, rename, role, provider, search, Muse/Social/Agent AI tabs."],
    ["Broadcast","One task to the whole team; copy task packet, paste report back."],
    ["Muse Talk","Group chat with demo replies + paste real replies."],
    ["Agent Talk","Muse + Gemini + ChatGPT + Claude discussion plan, rounds, leader summary."],
    ["Monitor","Real counts from your saved data, 7-day activity, all slots progress."],
    ["Sessions","Full history of broadcasts and discussions."],
    ["Backup","Export / Import JSON to move data between devices."],
    ["Offline","Works without internet. Data stays on this device (localStorage)."]];
  return `<button class="small" onclick="go('accounts')">← Back</button>
  <h2>Features</h2><div class="sub">What this app can do</div>
  ${rows.map(r=>`<div class="card"><h3>✦ ${r[0]}</h3><div class="bn">${r[1]}</div></div>`).join("")}
  <div class="card"><h3>Honest limit — সৎ কথা</h3>
  <p class="bn">এই app আপনার Muse/Gemini/ChatGPT/Claude account-এ নিজে login করতে পারে না।
  আসল কাজের flow: task copy → আসল account-এ paste → উত্তর copy → এখানে report paste।
  Demo reply শুধু plan/practice।</p></div>`;
}

/* ---------- 5. ACTIONS: navigation, modal, worker edit, office options ---------- */
const NAV=[["accounts","👤","Accounts"],["office","🏠","Office"],
           ["monitor","📈","Monitor"],["sessions","🗂","Sessions"],["settings","⚙️","Settings"]];
function renderNav(){
  $("#mainNav").innerHTML=NAV.map(([v,ic,label])=>
    `<button class="${v==='monitor'?'centre':''} ${view===v?'active':''}"
       onclick="go('${v}')" aria-label="${label}">
       <span class="ic">${ic}</span>${label}</button>`).join("");
}
function go(v){ view=v; if(v!=="sessions") openSessionId=null; render();
  window.scrollTo(0,0); clickSound(); }
function setTab(t){ accountTab=t; render(); }
function render(){
  document.body.className = state.settings.theme==="mint" ? "mint" : "";
  const views={accounts:accountsHTML,office:officeHTML,monitor:monitorHTML,
    sessions:sessionsHTML,settings:settingsHTML,broadcast:broadcastHTML,
    musetalk:musetalkHTML,agenttalk:agenttalkHTML,features:featuresHTML};
  $("#app").innerHTML=(views[view]||accountsHTML)();
  renderNav();
}
function openModal(html){
  $("#modalRoot").innerHTML=`<div class="modal-bg" onclick="if(event.target===this)closeModal()">
    <div class="modal">${html}</div></div>`;
}
function closeModal(){ $("#modalRoot").innerHTML=""; }

function openWorker(id){
  const w=workerById(id); if(!w) return;
  const myTasks=[];
  state.sessions.forEach(s=>(s.tasks||[]).forEach((t,i)=>{
    if(t.workerId===id) myTasks.push({s,t,i}); }));
  openModal(`
    <div class="row">${avatarHTML(w,64)}<div><h2 style="margin:0">${esc(w.name)}</h2>
    <div class="bn">${esc(w.role)} • ${esc(w.provider)} • ${esc(w.category)}</div>
    <div class="bn"><span class="dot"></span> ${esc(w.status)} • Last active ${fmtDate(w.lastActive)}</div></div></div>
    <div class="card"><h3>Latest report</h3>
      <p style="white-space:pre-wrap">${w.latestReport?esc(w.latestReport):"No report yet — এখনো report নেই।"}</p></div>
    ${myTasks.length?`<h3>My tasks</h3>`+myTasks.slice(-5).reverse().map(({s,t,i})=>`
      <div class="card"><b>${esc(s.task.slice(0,80))}</b>
      <span class="pill ${t.status}">${t.status}</span>
      <div class="row" style="margin-top:8px">
        <button class="small" onclick="copyTaskPacket('${s.id}',${i})">Copy task</button>
        <button class="small" onclick="closeModal();view='sessions';openSessionId='${s.id}';render()">Open session</button>
      </div></div>`).join(""):""}
    <div class="row">
      <button class="primary" onclick="editWorker('${w.id}')">Rename / Edit</button>
      <button onclick="go('broadcast');closeModal()">Give task (Broadcast)</button>
      <button onclick="closeModal()">Close</button>
    </div>`);
}
function editWorker(id){
  const w=id?workerById(id):null;
  if(!w && state.workers.length>=10){ toast("Max 10 workers"); return; }
  const d=w||{name:"",role:"Researcher",provider:"Muse",category:"Muse"};
  openModal(`<h2>${w?"Edit worker":"Add worker"}</h2>
    <label>Name — নাম</label><input id="ewName" value="${esc(d.name)}" placeholder="e.g. Nova">
    <label>Role — কাজ</label><select id="ewRole">
      ${ROLES.map(r=>`<option ${d.role===r?"selected":""}>${r}</option>`).join("")}</select>
    <label>Provider — কোন AI</label><select id="ewProvider">
      ${PROVIDERS.map(p=>`<option ${d.provider===p?"selected":""}>${p}</option>`).join("")}</select>
    <label>Tab / category</label><select id="ewCategory">
      ${CATEGORIES.map(c=>`<option ${d.category===c?"selected":""}>${c}</option>`).join("")}</select>
    <div class="row">
      <button class="primary" onclick="saveWorker('${id||""}')">Save ✓</button>
      ${w?`<button class="danger" onclick="deleteWorker('${w.id}')">Delete</button>`:""}
      <button onclick="closeModal()">Cancel</button>
    </div>`);
}
function saveWorker(id){
  const name=$("#ewName").value.trim();
  if(!name){ toast("Write a name first"); return; }
  const data={name,role:$("#ewRole").value,provider:$("#ewProvider").value,
              category:$("#ewCategory").value};
  if(id){ Object.assign(workerById(id),data); }
  else{ const i=state.workers.length;
    const spots=[[63,32],[82,48],[36,54],[84,76],[55,70],[25,80],[70,88],[45,40],[90,30],[20,40]];
    const [x,y]=spots[i%spots.length];
    state.workers.push({id:uid(),...data,colour:COLOURS[i%COLOURS.length],
      skin:SKINS[i%SKINS.length],shirt:SHIRTS[i%SHIRTS.length],
      x,y,homeX:x,homeY:y,status:"Ready",
      lastActive:new Date().toISOString(),latestReport:""});
  }
  save(); closeModal(); render(); toast("Worker saved ✓");
}
function deleteWorker(id){
  const w=workerById(id);
  if(!confirm("Delete "+(w?w.name:"worker")+"? মুছে ফেলবেন?")) return;
  state.workers=state.workers.filter(x=>x.id!==id);
  save(); closeModal(); render(); toast("Worker deleted");
}
function deleteSession(id){
  if(!confirm("Delete this session?")) return;
  state.sessions=state.sessions.filter(s=>s.id!==id);
  if(openSessionId===id) openSessionId=null;
  save(); render(); toast("Session deleted");
}

/* Office options: meeting / photo / sound / seasonal */
function officeOptions(){
  const s=state.settings;
  openModal(`<h2>Office options</h2><div class="bn">meetings, photo, sound, seasonal</div>
    <div class="grid" style="margin-top:12px">
      <button class="primary" onclick="toggleMeeting()">${s.meeting?"End meeting — সবাই নিজের জায়গায়":"Start meeting — সবাই meeting room-এ"}</button>
      <button onclick="officePhoto()">📸 Photo — office summary PNG download</button>
      <button onclick="officeSummaryTxt()">📄 Office summary (.txt)</button>
      <label class="check"><input type="checkbox" ${s.sound?"checked":""}
        onchange="setSetting('sound',this.checked)"> Sound (tiny click, off by default)</label>
      <label class="check"><input type="checkbox" ${s.seasonal?"checked":""}
        onchange="setSetting('seasonal',this.checked)"> Seasonal decoration</label>
      <button onclick="closeModal()">Close</button>
    </div>`);
}
function toggleMeeting(){
  state.settings.meeting=!state.settings.meeting;
  const seats=[[72,80],[79,72],[86,80],[79,90],[66,88],[90,66],[66,72],[86,92],[72,64],[92,88]];
  state.workers.forEach((w,i)=>{
    if(state.settings.meeting){ [w.x,w.y]=seats[i%seats.length]; w.status="In meeting"; }
    else{ w.x=w.homeX; w.y=w.homeY; if(w.status==="In meeting") w.status="Ready"; }
  });
  save(); closeModal(); if(view!=="office") view="office"; render();
  toast(state.settings.meeting?"Meeting started ✓":"Meeting ended ✓");
}
function officeSummaryText(){
  return "PIXEL OFFICE — SUMMARY\n"+new Date().toLocaleString()+"\n"+
    "Weather: "+WEATHERS[state.settings.weather]+"\n\nWORKERS ("+state.workers.length+")\n"+
    state.workers.map(w=>"- "+w.name+" ("+w.role+", "+w.provider+") — "+w.status+
      "\n  Latest report: "+(w.latestReport||"No report yet")).join("\n")+
    "\n\nSessions: "+state.sessions.length+"\n";
}
function officeSummaryTxt(){ download("agentverse-summary.txt",officeSummaryText());
  toast("Summary downloaded ✓"); }
/* Photo: draw a simple office summary picture on canvas and download PNG.
   Honest label: it is a summary picture, not a screenshot of the scene. */
function officePhoto(){
  const c=document.createElement("canvas"); c.width=900; c.height=620;
  const x=c.getContext("2d");
  x.fillStyle="#4a1530"; x.fillRect(0,0,900,620);
  x.fillStyle="#ffb347"; x.fillRect(0,0,900,110);
  x.fillStyle="#3a1503"; x.font="bold 44px Georgia"; x.fillText("Pixel Office",36,66);
  x.font="20px sans-serif"; x.fillText(state.workers.length+" AI staff • "+WEATHERS[state.settings.weather],36,94);
  state.workers.forEach((w,i)=>{
    const cx=90+(i%5)*165, cy=210+Math.floor(i/5)*190;
    x.fillStyle=w.colour; x.beginPath(); x.arc(cx,cy,42,0,7); x.fill();
    x.fillStyle="#fff"; x.font="bold 40px sans-serif"; x.textAlign="center";
    x.fillText(w.name.slice(0,1).toUpperCase(),cx,cy+14);
    x.font="bold 22px sans-serif"; x.fillText(w.name,cx,cy+76);
    x.font="16px sans-serif"; x.fillStyle="#f3c9d4"; x.fillText(w.role,cx,cy+100);
    x.textAlign="left";
  });
  x.fillStyle="#f3c9d4"; x.font="17px sans-serif";
  x.fillText(new Date().toLocaleString(),36,586);
  const a=document.createElement("a");
  a.href=c.toDataURL("image/png"); a.download="agentverse-photo.png"; a.click();
  toast("Photo PNG downloaded ✓");
}

/* Settings actions */
function setSetting(key,value){
  state.settings[key]=value; save(); render();
  if(key==="sound"&&value) clickSound();
}
function exportData(){
  download("agentverse-backup.json",JSON.stringify(state,null,2),"application/json");
  toast("Backup exported ✓");
}
function importData(input){
  const file=input.files[0]; if(!file) return;
  const reader=new FileReader();
  reader.onload=()=>{ try{
      const data=JSON.parse(reader.result);
      if(!data.workers||!data.settings) throw new Error("bad file");
      state=data; save(); render(); toast("Import done ✓ data এসেছে");
    }catch(e){ toast("Import failed — wrong file"); } };
  reader.readAsText(file);
}
function resetData(){
  if(!confirm("Reset ALL data? সব data মুছে যাবে। Sure?")) return;
  state=defaultState(); save(); view="accounts"; render(); toast("Data reset ✓");
}

/* Workers occasionally walk a little inside the office (visual only) */
setInterval(()=>{
  if(view!=="office"||state.settings.meeting||!state.workers.length) return;
  const w=state.workers[Math.floor(Math.random()*state.workers.length)];
  const dx=(Math.random()*10-5), dy=(Math.random()*6-3);
  w.x=Math.min(94,Math.max(6,w.homeX+dx));
  w.y=Math.min(94,Math.max(14,w.homeY+dy));
  const el=document.getElementById("sprite-"+w.id);
  if(el){ el.style.left=w.x+"%"; el.style.top=w.y+"%"; }
},4200);

/* ---------- 6. START ---------- */
save(); render();
