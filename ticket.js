const KEY='eventsphere_ke_mvp_v2';
const $=s=>document.querySelector(s);
function load(){try{return JSON.parse(localStorage.getItem(KEY)||'{"tickets":[]}')}catch(_){return {tickets:[]}}}
function paramPass(){const p=new URLSearchParams(location.search); return window.EventSphereQR?.extractPassCode(p.get('pass')||p.get('ticket')||p.get('code')||'') || ''}
const pass=paramPass();
$('#passCode').textContent=pass || 'No pass code';
$('#ticketTitle').textContent=pass ? 'EventSphere KE Ticket' : 'Ticket link missing pass code';
const staffUrl=new URL('staff-app.html', location.href); if(pass) staffUrl.searchParams.set('pass', pass); $('#staffLink').href=staffUrl.href;
const db=load();
const t=(db.tickets||[]).find(x=>String(x.id).toUpperCase()===String(pass).toUpperCase());
const status=$('#ticketStatus');
if(!pass){status.className='ticket-status bad'; status.textContent='This QR link did not include a ticket/pass code.';}
else if(t){
  status.className='ticket-status '+(t.checked?'warn':t.status==='Paid'?'ok':'bad');
  status.innerHTML='<strong>'+t.guest+' • '+t.type+'</strong><br>Payment: '+t.status+' • Checked in: '+(t.checked?'Yes':'No');
}else{
  status.className='ticket-status';
  status.innerHTML='Pass ID loaded: <strong>'+pass+'</strong><br>This phone does not have the command-center database, but gate staff can validate it with the scanner/backend.';
}
$('#copyPass').onclick=()=>navigator.clipboard?.writeText(pass);
