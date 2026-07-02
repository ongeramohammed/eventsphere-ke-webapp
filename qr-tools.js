// EventSphere KE QR utilities: real QR generation + camera/file QR decoding.
// Bundled dependencies: assets/vendor/qrcode-generator.js and assets/vendor/jsQR.js
(function(){
  function ticketUrl(passCode){
    const id = String(passCode || '').trim();
    try{
      const url = new URL('ticket.html', window.location.href);
      url.searchParams.set('pass', id);
      return url.href;
    }catch(_){
      return 'ticket.html?pass=' + encodeURIComponent(id);
    }
  }

  function extractPassCode(value){
    const raw = String(value || '').trim();
    if(!raw) return '';
    // New QR payloads are openable URLs, e.g. ticket.html?pass=ES-...
    try{
      const url = new URL(raw, window.location.href);
      const fromParam = url.searchParams.get('pass') || url.searchParams.get('ticket') || url.searchParams.get('code');
      if(fromParam) return fromParam.trim();
      const pathMatch = url.pathname.match(/(ES-[A-Z0-9-]+)/i);
      if(pathMatch) return pathMatch[1].toUpperCase();
    }catch(_){ /* Fall through to legacy parsing. */ }
    // Legacy QR payloads were only the pass ID, e.g. ES-VIP-001.
    const idMatch = raw.match(/\bES-[A-Z0-9-]+\b/i);
    return (idMatch ? idMatch[0] : raw).trim().toUpperCase();
  }

  function renderTicketQRCodes(root){
    if(!window.qrcode) return;
    (root || document).querySelectorAll('[data-qr-value]').forEach(function(box){
      const value = box.getAttribute('data-qr-value') || '';
      if(!value || box.dataset.qrRendered === value) return;
      box.dataset.qrRendered = value;
      box.innerHTML = '';
      try{
        const qr = qrcode(0, 'M');
        qr.addData(value);
        qr.make();
        const count = qr.getModuleCount();
        const canvas = document.createElement('canvas');
        const scale = 6;
        const quiet = 4;
        canvas.width = canvas.height = (count + quiet * 2) * scale;
        const ctx = canvas.getContext('2d');
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        ctx.fillStyle = '#07111f';
        for(let row=0; row<count; row++){
          for(let col=0; col<count; col++){
            if(qr.isDark(row, col)) ctx.fillRect((col+quiet)*scale, (row+quiet)*scale, scale, scale);
          }
        }
        const passCode = extractPassCode(value);
        canvas.setAttribute('aria-label', 'Openable ticket QR for ' + passCode);
        box.appendChild(canvas);
        const link = document.createElement('a');
        link.href = value;
        link.className = 'qr-open-link';
        link.textContent = 'Open ticket';
        box.appendChild(link);
      }catch(err){
        box.textContent = value;
        box.title = 'QR generation failed: ' + err.message;
      }
    });
  }

  function decodeCanvas(canvas){
    if(!window.jsQR) throw new Error('QR scanner library not loaded');
    const ctx = canvas.getContext('2d', {willReadFrequently:true});
    const image = ctx.getImageData(0, 0, canvas.width, canvas.height);
    const code = jsQR(image.data, image.width, image.height, {inversionAttempts:'attemptBoth'});
    return code && code.data ? code.data.trim() : '';
  }

  function decodeImageFile(file){
    return new Promise(function(resolve, reject){
      if(!file) return reject(new Error('No image selected'));
      const img = new Image();
      img.onload = function(){
        try{
          const canvas = document.createElement('canvas');
          canvas.width = img.naturalWidth || img.width;
          canvas.height = img.naturalHeight || img.height;
          canvas.getContext('2d').drawImage(img, 0, 0);
          resolve(decodeCanvas(canvas));
        }catch(err){ reject(err); }
        URL.revokeObjectURL(img.src);
      };
      img.onerror = function(){ reject(new Error('Could not read QR image')); };
      img.src = URL.createObjectURL(file);
    });
  }

  function startQrCamera(opts){
    const video = opts.video;
    const canvas = opts.canvas || document.createElement('canvas');
    const onResult = opts.onResult;
    const onState = opts.onState || function(){};
    let stopped = false;
    let stream = null;
    if(!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia){
      throw new Error('Camera scanning is not available in this browser. Use Upload QR Image or manual entry.');
    }
    const constraints = {video:{facingMode:{ideal:'environment'}, width:{ideal:1280}, height:{ideal:720}}, audio:false};
    navigator.mediaDevices.getUserMedia(constraints).then(function(s){
      stream = s;
      video.srcObject = stream;
      video.setAttribute('playsinline','true');
      video.muted = true;
      return video.play();
    }).then(function(){
      onState('Camera scanner running — point the phone at the ticket QR.');
      const ctx = canvas.getContext('2d', {willReadFrequently:true});
      function tick(){
        if(stopped) return;
        if(video.readyState >= 2 && video.videoWidth && video.videoHeight){
          canvas.width = video.videoWidth;
          canvas.height = video.videoHeight;
          ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
          try{
            const value = decodeCanvas(canvas);
            if(value){
              const passCode = extractPassCode(value);
              onState('QR found: ' + passCode);
              onResult(passCode, value);
              stop();
              return;
            }
          }catch(err){ onState('Scanner error: ' + err.message); }
        }
        requestAnimationFrame(tick);
      }
      requestAnimationFrame(tick);
    }).catch(function(err){ onState('Camera blocked/unavailable: ' + err.message); });
    function stop(){
      stopped = true;
      if(stream) stream.getTracks().forEach(function(t){t.stop();});
      if(video) video.srcObject = null;
    }
    return {stop:stop};
  }

  window.EventSphereQR = { renderTicketQRCodes, decodeImageFile, startQrCamera, decodeCanvas, ticketUrl, extractPassCode };
})();
