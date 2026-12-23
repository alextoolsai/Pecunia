// Lädt die verschlüsselte App, schließt sie mit dem Passwort auf und startet sie.
(async () => {
  const K = 'pecunia_schluessel', tor = document.getElementById('tor'), m = document.getElementById('m');
  const b64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
  if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
  try { navigator.storage?.persist?.(); } catch {}
  let paket;
  try { paket = await (await fetch('pecunia.json')).json(); }
  catch { document.body.innerHTML = '<form><h1>Pecunia</h1><p>Beim ersten Start brauchst du Internet. Versuch es gleich noch einmal.</p><button>Neu laden</button></form>'; return; }

  async function oeffne(roh) {
    const k = await crypto.subtle.importKey('raw', roh, 'AES-GCM', false, ['decrypt']);
    const klar = await crypto.subtle.decrypt({name: 'AES-GCM', iv: b64(paket.iv)}, k, b64(paket.daten));
    return JSON.parse(new TextDecoder().decode(klar));
  }
  function starte(app) {
    document.getElementById('huelle').remove();
    const st = document.createElement('style'); st.textContent = app.css; document.head.append(st);
    document.body.innerHTML = app.html;
    for (const js of app.js) { const s = document.createElement('script'); s.textContent = js; document.body.append(s); }
  }
  let alt = null; try { alt = localStorage.getItem(K); } catch {}
  if (alt) { let app = null; try { app = await oeffne(b64(alt)); } catch {} if (app) return starte(app); }
  tor.hidden = false;
  tor.onsubmit = async e => {
    e.preventDefault(); m.textContent = 'Einen Moment …';
    let roh, app;
    try {
      const pw = document.getElementById('pw').value.trim();
      const p = await crypto.subtle.importKey('raw', new TextEncoder().encode(pw), 'PBKDF2', false, ['deriveBits']);
      roh = new Uint8Array(await crypto.subtle.deriveBits({name: 'PBKDF2', hash: 'SHA-256', salt: b64(paket.salz), iterations: paket.runden}, p, 256));
      app = await oeffne(roh);
    } catch { m.textContent = 'Das Passwort stimmt nicht.'; return; }
    try { localStorage.setItem(K, btoa(String.fromCharCode(...roh))); } catch {}
    starte(app);
  };
})();
