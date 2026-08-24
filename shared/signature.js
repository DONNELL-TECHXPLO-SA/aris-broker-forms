// Generic mouse/touch signature pad. Attaches to any <canvas> element and exposes
// hasSignature()/toDataURL()/clear() on it via canvas.sigPad, so a form can have
// more than one signature field (e.g. "Insured" + "Witness").
function attachSignaturePad(canvas) {
  const ctx = canvas.getContext('2d');
  let drawing = false;
  let hasInk = false;
  let last = null;

  function resizeForDPR() {
    const ratio = window.devicePixelRatio || 1;
    const rect = canvas.getBoundingClientRect();
    canvas.width = rect.width * ratio;
    canvas.height = rect.height * ratio;
    ctx.scale(ratio, ratio);
    ctx.lineWidth = 2;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.strokeStyle = '#1a1a1a';
  }
  resizeForDPR();
  window.addEventListener('resize', () => {
    const dataBefore = hasInk ? canvas.toDataURL() : null;
    resizeForDPR();
    if (dataBefore) {
      const img = new Image();
      img.onload = () => ctx.drawImage(img, 0, 0, canvas.getBoundingClientRect().width, canvas.getBoundingClientRect().height);
      img.src = dataBefore;
    }
  });

  function pos(evt) {
    const rect = canvas.getBoundingClientRect();
    const point = evt.touches ? evt.touches[0] : evt;
    return { x: point.clientX - rect.left, y: point.clientY - rect.top };
  }
  function start(evt) { evt.preventDefault(); drawing = true; last = pos(evt); }
  function move(evt) {
    if (!drawing) return;
    evt.preventDefault();
    const p = pos(evt);
    ctx.beginPath();
    ctx.moveTo(last.x, last.y);
    ctx.lineTo(p.x, p.y);
    ctx.stroke();
    last = p;
    hasInk = true;
  }
  function end() { drawing = false; }

  canvas.addEventListener('mousedown', start);
  canvas.addEventListener('mousemove', move);
  window.addEventListener('mouseup', end);
  canvas.addEventListener('touchstart', start, { passive: false });
  canvas.addEventListener('touchmove', move, { passive: false });
  canvas.addEventListener('touchend', end);

  canvas.sigPad = {
    hasSignature: () => hasInk,
    toDataURL: () => canvas.toDataURL('image/png'),
    clear: () => {
      const rect = canvas.getBoundingClientRect();
      ctx.clearRect(0, 0, rect.width, rect.height);
      hasInk = false;
    },
  };
  return canvas.sigPad;
}
