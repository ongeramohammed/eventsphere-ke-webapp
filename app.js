const titles = {
  dashboard: 'Command Dashboard',
  planner: 'Planning & Tasks',
  ticketing: 'Ticketing & M-Pesa',
  gate: 'Phone Gate Scanner',
  sports: 'Sports Scoring',
  race: 'Race Timing',
  replay: 'Camera Replay',
  ai: 'AI Event Assistant',
  integrations: 'Integrations'
};

const state = {
  scans: 2847,
  finishes: 3,
  bibs: [204, 118, 311],
  replaySecond: 10,
  speed: 1,
  frame: 0
};

function $(selector, root = document){ return root.querySelector(selector); }
function $$(selector, root = document){ return [...root.querySelectorAll(selector)]; }

function showView(view){
  const target = document.getElementById(view);
  if(!target) return;
  $$('#nav button').forEach(b => b.classList.toggle('active', b.dataset.view === view));
  $$('.view').forEach(v => v.classList.toggle('active', v.id === view));
  $('#pageTitle').textContent = titles[view] || 'EventSphere KE';
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function toast(message){
  let el = $('#actionToast');
  if(!el){
    el = document.createElement('div');
    el.id = 'actionToast';
    el.setAttribute('role', 'status');
    el.style.cssText = 'position:fixed;right:16px;bottom:16px;z-index:20;background:#10243e;color:#fff;border:1px solid rgba(255,255,255,.18);border-radius:16px;padding:12px 14px;box-shadow:0 18px 50px rgba(0,0,0,.35);max-width:min(340px,calc(100vw - 32px));font-weight:800';
    document.body.appendChild(el);
  }
  el.textContent = message;
  clearTimeout(toast._timer);
  toast._timer = setTimeout(() => { el.remove(); }, 3200);
}

function downloadText(filename, text){
  const blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}

function conceptReport(){
  return [
    'EVENTSPHERE KE — CONCEPT REPORT',
    'Generated: ' + new Date().toLocaleString('en-KE'),
    '',
    'Tickets sold: 3,215',
    'M-Pesa confirmed: KSh 1,420,500',
    'Active devices: 38',
    'Current scans shown: ' + state.scans,
    'Race finishes captured in demo: ' + state.finishes,
    'Replay window: ' + state.replaySecond + ' seconds',
    'Replay speed: ' + state.speed + 'x',
    '',
    'Next practical step: open the Functional MVP for real ticket generation, QR scanning, scoring, timing, and exports.'
  ].join('\n');
}

function openMvp(tab){
  const url = new URL('mvp.html', location.href);
  if(tab) url.hash = tab;
  location.href = url.href;
}

function openStaff(){
  location.href = new URL('staff-app.html', location.href).href;
}

function updateGateDemo(){
  const gate = $('#gate');
  if(!gate) return;
  const scanned = gate.querySelector('.valid');
  if(scanned) scanned.textContent = 'READY FOR NEXT SCAN #' + state.scans;
  const scoreline = $$('.scoreline').find(row => row.textContent.includes('Tickets scanned'));
  if(scoreline) $('b', scoreline).textContent = state.scans.toLocaleString('en-KE');
}

function updateRaceTable(){
  const tbody = $('#race tbody');
  if(!tbody) return;
  tbody.innerHTML = state.bibs.map((bib, index) => `<tr><td>${index+1}</td><td>${bib}</td><td>${index<3 ? ['Kiptoo M.','Mutheu S.','Ochieng D.'][index] : 'New Runner'}</td><td>${index===1 ? '21K Women' : '21K Men'}</td><td>01:${String(14+index).padStart(2,'0')}:${String(31+index).padStart(2,'0')}.${String(245 + index*111).slice(0,3)}</td></tr>`).join('');
}

function updateReplayPanel(){
  const fake = $('.video-fake em');
  if(fake) fake.textContent = `${state.replaySecond} sec before • frame ${state.frame} • speed ${state.speed}x`;
}

function wireConceptButtons(){
  $$('#nav button').forEach(btn => btn.addEventListener('click', () => showView(btn.dataset.view)));

  $$('.top-actions button').forEach(btn => {
    const label = btn.textContent.trim();
    if(label === 'Export Report') btn.addEventListener('click', () => { downloadText('eventsphere-ke-concept-report.txt', conceptReport()); toast('Concept report exported.'); });
    if(label === 'Create Event') btn.addEventListener('click', () => openMvp('events'));
  });

  $$('.hero-actions button').forEach(btn => {
    const label = btn.textContent.trim();
    if(label === 'Open Live Control Room') btn.addEventListener('click', () => openMvp('overview'));
    if(label === 'View Mobile App') btn.addEventListener('click', openStaff);
  });

  const scanNext = $$('#gate button').find(btn => btn.textContent.trim() === 'Scan Next');
  scanNext?.addEventListener('click', () => { state.scans += 1; updateGateDemo(); toast('Demo scan captured and duplicate checks are ready in the Functional MVP.'); });

  const captureFinish = $$('#race button').find(btn => btn.textContent.trim() === 'Capture Finish');
  captureFinish?.addEventListener('click', () => { state.finishes += 1; state.bibs.push(400 + state.finishes); updateRaceTable(); toast('Finish captured in the demo timing table.'); });

  const addBib = $$('#race button').find(btn => btn.textContent.trim() === 'Add Bib Number');
  addBib?.addEventListener('click', () => { const next = 500 + state.bibs.length; state.bibs.push(next); updateRaceTable(); toast('Added bib ' + next + ' to the race list.'); });

  $$('#replay .controls button').forEach(btn => btn.addEventListener('click', () => {
    const label = btn.textContent.trim();
    if(label.includes('-10s')) state.replaySecond = Math.max(0, state.replaySecond - 10);
    else if(label.includes('0.25x')) state.speed = 0.25;
    else if(label.includes('Frame')) state.frame += 1;
    else if(label.includes('Fast')) state.replaySecond += 10;
    else if(label.includes('Export')) { downloadText('eventsphere-ke-replay-clip-marker.txt', `Replay marker exported at ${state.replaySecond}s, frame ${state.frame}, speed ${state.speed}x`); toast('Replay clip marker exported.'); }
    updateReplayPanel();
    if(!label.includes('Export')) toast(label + ' applied.');
  }));
}

wireConceptButtons();
updateGateDemo();
updateRaceTable();
updateReplayPanel();

if('serviceWorker' in navigator){ navigator.serviceWorker.register('sw.js').catch(()=>{}); }
