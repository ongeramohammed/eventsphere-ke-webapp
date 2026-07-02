// EventSphere KE browser API connector.
// Works with the FastAPI backend when available and falls back to offline localStorage.
const API_CONFIG_KEY = 'eventsphere_ke_api_config';
const DEFAULT_API = { enabled:false, baseUrl:'http://127.0.0.1:8010' };

function apiConfig(){
  try { return {...DEFAULT_API, ...JSON.parse(localStorage.getItem(API_CONFIG_KEY)||'{}')}; }
  catch { return {...DEFAULT_API}; }
}
function setApiConfig(next){ localStorage.setItem(API_CONFIG_KEY, JSON.stringify({...apiConfig(), ...next})); }
function apiStatusText(){ const c=apiConfig(); return c.enabled ? `Backend ON: ${c.baseUrl}` : 'Offline demo mode'; }
function websocketUrlFor(eventId){
  const cfg=apiConfig();
  const raw=cfg.baseUrl.replace(/\/$/,'');
  const wsBase=raw.startsWith('https://') ? raw.replace('https://','wss://') : raw.replace('http://','ws://');
  return `${wsBase}/ws/events/${encodeURIComponent(eventId)}`;
}
async function apiRequest(path, options={}){
  const cfg=apiConfig();
  if(!cfg.enabled) throw new Error('Backend sync disabled');
  const res = await fetch(cfg.baseUrl.replace(/\/$/,'') + path, {
    headers:{'Content-Type':'application/json', ...(options.headers||{})},
    ...options
  });
  let data=null;
  try{ data=await res.json(); }catch{ data={}; }
  if(!res.ok){ throw new Error(data.detail || `API ${res.status}`); }
  return data;
}
async function testBackend(){ return apiRequest('/health'); }
function connectRealtime(eventId, onMessage, onState){
  const cfg=apiConfig();
  if(!cfg.enabled || !eventId || !('WebSocket' in window)){
    onState && onState('Realtime off');
    return null;
  }
  const ws = new WebSocket(websocketUrlFor(eventId));
  ws.onopen = () => onState && onState('Realtime connected: '+eventId);
  ws.onmessage = (event) => {
    try { onMessage && onMessage(JSON.parse(event.data)); }
    catch { onMessage && onMessage({type:'raw', payload:event.data}); }
  };
  ws.onerror = () => onState && onState('Realtime error');
  ws.onclose = () => onState && onState('Realtime disconnected');
  return ws;
}
