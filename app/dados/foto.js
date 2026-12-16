/* Deixa a foto leve o bastante para caber num documento do banco (no Firestore, até 1 MB). */
function desenhar(img, lado, q) {
  const k = Math.min(1, lado / Math.max(img.naturalWidth, img.naturalHeight)), c = document.createElement('canvas');
  c.width = Math.max(1, Math.round(img.naturalWidth * k)); c.height = Math.max(1, Math.round(img.naturalHeight * k));
  const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(img, 0, 0, c.width, c.height);
  return { src: c.toDataURL('image/jpeg', q), w: c.width, h: c.height };
}

export async function encolher(arquivo, limite) {
  const url = URL.createObjectURL(arquivo);
  try {
    const img = new Image(); img.src = url; await img.decode();
    let lado = 1280, q = 0.82;
    for (let i = 0; i < 14; i++) {
      const f = desenhar(img, lado, q);
      if (f.src.length <= limite) {
        const mini = Math.max(f.w, f.h) > 420 ? desenhar(img, 420, 0.72).src : f.src;
        return { ...f, mini };
      }
      if (q > 0.64) q -= 0.06; else lado = Math.round(lado * 0.86);
    }
  } finally { URL.revokeObjectURL(url); }
  throw new Error('grande');
}
