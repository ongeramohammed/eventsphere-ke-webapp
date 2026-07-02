const KEY='eventsphere_ke_mvp_v2';
const $=s=>document.querySelector(s);
let realtimeSocket=null;

function staffRealtimeEventId(){const db=load(); return $('#gameEvent')?.value.trim() || $('#scoreEvent')?.value.trim() || $('#raceEvent')?.value.trim() || $('#incidentEvent')?.value.trim() || db.events[0]?.id || 'EV-DEMO'}
function connectStaffLive(){
  if(realtimeSocket){realtimeSocket.close(); realtimeSocket=null;}
  if(!apiConfig().enabled){ if($('#realtimeState')) $('#realtimeState').textContent='Realtime off — enable backend API first'; logSync('Phone live connection skipped: backend API is disabled.', false); return; }
  realtimeSocket=connectRealtime(staffRealtimeEventId(), msg=>{ if(msg.type==='connection.ready') logSync('Phone live ready: '+msg.event_id,true); else logSync('Phone live update: '+msg.type,true); }, state=>{ if($('#realtimeState')) $('#realtimeState').textContent=state; });
}

function load(){return JSON.parse(localStorage.getItem(KEY)||'{"events":[{"id":"EV-DEMO","name":"Demo"}],"tickets":[],"checks":[],"scores":[],"races":[],"replays":[],"sportResults":[],"syncLog":[]}')}
function save(db){localStorage.setItem(KEY,JSON.stringify(db))}
function logSync(msg, ok=true){const db=load(); db.syncLog ||= []; db.syncLog.unshift({msg, ok, ts:Date.now()}); db.syncLog=db.syncLog.slice(0,12); save(db); updateApiPanel();}
function setupApiPanel(){ $('#staffLiveBtn')?.addEventListener('click',connectStaffLive);const cfg=apiConfig(); $('#apiBase').value=cfg.baseUrl; $('#apiToggle').checked=cfg.enabled; updateApiPanel(); $('#apiSave').onclick=async()=>{setApiConfig({enabled:$('#apiToggle').checked, baseUrl:$('#apiBase').value.trim()||DEFAULT_API.baseUrl}); updateApiPanel(); if(apiConfig().enabled){try{const h=await testBackend(); logSync('Backend connected: '+h.service,true); connectStaffLive();}catch(err){logSync('Backend connection failed: '+err.message,false)}}else{logSync('Offline staff mode saved. Validation will use local tickets.', true); if($('#realtimeState')) $('#realtimeState').textContent='Realtime off — backend disabled';}};}
function updateApiPanel(){if($('#apiState')) $('#apiState').textContent=apiStatusText(); const db=load(); if($('#syncLog')) $('#syncLog').innerHTML=(db.syncLog||[]).map(x=>`<li class="${x.ok?'oktxt':'badtxt'}">${new Date(x.ts).toLocaleTimeString()} — ${x.msg}</li>`).join('') || '<li>No sync activity yet.</li>';}
let qrScanner=null;
function setQrState(msg){ if($('#qrScanState')) $('#qrScanState').textContent=msg; }
function passFromValue(value){return window.EventSphereQR?.extractPassCode ? window.EventSphereQR.extractPassCode(value) : (value||'').trim()}
function acceptScannedPass(value){
  const id=passFromValue(value);
  if(!id){ setQrState('No QR code found. Try again or use manual entry.'); return; }
  $('#staffPass').value=id;
  setQrState('Scanned '+id+' — validating now.');
  $('#staffCheck').click();
}
function setupQrScanner(){
  const params=new URLSearchParams(location.search);
  const preset=passFromValue(params.get('pass')||params.get('ticket')||params.get('code')||'');
  if(preset){ $('#staffPass').value=preset; setQrState('Ticket loaded from QR link: '+preset+'. Tap Validate Ticket to check in.'); }
  $('#startQrScan')?.addEventListener('click',()=>{
    try{
      if(qrScanner) qrScanner.stop();
      $('#qrVideo').style.display='block';
      qrScanner=window.EventSphereQR.startQrCamera({video:$('#qrVideo'), canvas:$('#qrCanvas'), onResult:acceptScannedPass, onState:setQrState});
    }catch(err){ setQrState(err.message); }
  });
  $('#stopQrScan')?.addEventListener('click',()=>{ if(qrScanner) qrScanner.stop(); qrScanner=null; $('#qrVideo').style.display='none'; setQrState('Scanner stopped.'); });
  $('#qrImageInput')?.addEventListener('change',async e=>{
    try{ const value=await window.EventSphereQR.decodeImageFile(e.target.files[0]); acceptScannedPass(value); }
    catch(err){ setQrState('Could not decode QR image: '+err.message); }
    e.target.value='';
  });
}
document.querySelectorAll('.staff-tabs button').forEach(b=>b.onclick=()=>{document.querySelectorAll('.staff-pane').forEach(p=>p.classList.remove('active'));document.getElementById(b.dataset.pane).classList.add('active')});
setInterval(()=>{$('#clock').textContent=new Date().toLocaleTimeString('en-KE',{hour12:false})+'.'+String(Date.now()%1000).padStart(3,'0')},73);
$('#staffCheck').onclick=async()=>{let db=load(), id=$('#staffPass').value.trim(), box=$('#staffResult'); if(!id)return; try{const api=await apiRequest('/checkins',{method:'POST',body:JSON.stringify({pass_code:id,gate_name:'Phone Staff App'})}); box.className='result-box '+(api.result==='valid'?'ok':api.result==='duplicate'?'warn':'bad')+' staff-result'; box.innerHTML='<h3>'+api.result.toUpperCase()+'</h3><p>Backend/Edge Hub validation for '+id+'</p>'; let t=db.tickets.find(x=>x.id.toUpperCase()===id.toUpperCase()); if(t&&api.result==='valid')t.checked=true; db.checks.push({passId:id,gate:'Phone Staff App',result:api.result,apiSynced:true,ts:Date.now()}); save(db); logSync('Phone check-in synced: '+api.result,true); return;}catch(err){logSync('Phone check-in offline fallback: '+err.message,false)} let t=db.tickets.find(x=>x.id.toUpperCase()===id.toUpperCase()); if(!t){box.className='result-box bad staff-result';box.innerHTML='<h3>INVALID</h3><p>Pass not found.</p>';return} if(t.checked){box.className='result-box warn staff-result';box.innerHTML='<h3>ALREADY USED</h3><p>'+t.guest+'</p>';return} if(t.status!=='Paid'){box.className='result-box bad staff-result';box.innerHTML='<h3>PAYMENT PENDING</h3><p>'+t.guest+'</p>';return} t.checked=true; db.checks.push({passId:t.id,gate:'Phone Staff App',result:'valid',ts:Date.now()}); save(db); box.className='result-box ok staff-result'; box.innerHTML='<h3>VALID</h3><p>'+t.guest+' • '+t.type+'</p>'};
$('#scoreNow').onclick=async()=>{let db=load(), now=new Date(), min=now.getMinutes(), sec=now.getSeconds(), eventId=$('#scoreEvent').value.trim() || db.events[0]?.id || 'EV-DEMO'; db.scores.push({eventId,minute:min,second:sec,kind:$('#scoreKind').value,player:$('#scorePlayer').value,team:'',note:'Captured from staff phone',ts:Date.now()}); save(db); try{await apiRequest('/sports/match-events',{method:'POST',body:JSON.stringify({event_id:eventId,match_clock_ms:(min*60+sec)*1000,event_kind:$('#scoreKind').value.toLowerCase().replaceAll(' ','_'),player_name:$('#scorePlayer').value,notes:'Captured from staff phone'})}); logSync('Phone score synced',true)}catch(err){logSync('Phone score saved offline: '+err.message,false)} $('#scoreOut').textContent='Saved at '+min+':'+String(sec).padStart(2,'0')};

$('#gameSave').onclick=async()=>{let db=load(), eventId=$('#gameEvent').value.trim() || db.events[0]?.id || 'EV-DEMO', now=Date.now(); db.sportResults ||= []; const row={eventId,sport:$('#gameSport').value,gameName:'Phone Capture',competitorA:$('#gameA').value,competitorB:$('#gameB').value,scoreA:Number($('#gameScoreA').value||0),scoreB:Number($('#gameScoreB').value||0),resultKind:$('#gameKind').value,status:'live',ts:now}; db.sportResults.push(row); db.replays ||= []; if(['goal_sport','set_score','checkmate','timed_run','final_result'].includes(row.resultKind)){db.replays.push({eventId,kind:row.resultKind+' review',camera:'Phone Sports Desk',note:`${row.sport}: ${row.competitorA} vs ${row.competitorB} ${row.scoreA}-${row.scoreB}`,time:new Date(now).toLocaleTimeString('en-KE',{hour12:false}),ts:now});} save(db); try{await apiRequest('/sports/game-results',{method:'POST',body:JSON.stringify({event_id:eventId,sport_type:row.sport,game_name:row.gameName,competitor_a:row.competitorA,competitor_b:row.competitorB,score_a:row.scoreA,score_b:row.scoreB,result_kind:row.resultKind,clock_ms:now%86400000,status:'live',notes:'Captured from phone staff games tab'})}); logSync('Phone multi-sport result synced',true)}catch(err){logSync('Phone multi-sport saved offline: '+err.message,false)} $('#gameOut').textContent='Saved '+row.sport.replaceAll('_',' ')+' '+row.scoreA+'-'+row.scoreB};

$('#finishNow').onclick=async()=>{let db=load(), now=Date.now(), eventId=$('#raceEvent').value.trim() || db.events[0]?.id || 'EV-DEMO', bib=$('#bib').value.trim(); db.races.push({eventId,bib,name:'',category:'Mobile Capture',ts:now,ms:now%1000}); save(db); try{await apiRequest('/race/finish-captures',{method:'POST',body:JSON.stringify({event_id:eventId,bib_number:bib,category:'Mobile Capture',source:'manual_phone'})}); logSync('Phone race finish synced',true)}catch(err){logSync('Phone race finish saved offline: '+err.message,false)} $('#finishOut').textContent='Finish saved: '+new Date(now).toLocaleTimeString('en-KE',{hour12:false})+'.'+String(now%1000).padStart(3,'0')};
$('#incidentSave').onclick=async()=>{let db=load(), now=Date.now(), eventId=$('#incidentEvent').value.trim() || db.events[0]?.id || 'EV-DEMO', tag={eventId,kind:$('#incidentKind').value,camera:'Phone Camera',note:$('#incidentNote').value,time:new Date(now).toLocaleTimeString('en-KE',{hour12:false})+'.'+String(now%1000).padStart(3,'0'),ts:now}; db.replays.push(tag); save(db); try{await apiRequest('/replay-tags',{method:'POST',body:JSON.stringify({event_id:eventId,tag_kind:tag.kind,camera_name:'Phone Camera',video_time_ms:now,notes:tag.note})}); logSync('Phone replay/incident tag synced',true)}catch(err){logSync('Phone replay tag saved offline: '+err.message,false)} $('#incidentOut').textContent='Saved: '+tag.kind+' at '+tag.time};
setupApiPanel(); setupQrScanner();
