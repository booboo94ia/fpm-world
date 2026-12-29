/* Sensations : sons synthétisés, vibration et inclinaison. Rien ne démarre sans un appui sur le bouton. */
import { des, clamp } from "./kit.js";
export const incl = { x: 0, y: 0 };
let ac = null, sortie, bruitTampon, feu, gres, actif = false; const h = des(77);
const source = (boucle, type, f, q = 1) => { const s = ac.createBufferSource(), b = ac.createBiquadFilter(), g = ac.createGain(); s.buffer = bruitTampon; s.loop = boucle; b.type = type; b.frequency.value = f; b.Q.value = q; g.gain.value = 0; s.connect(b).connect(g).connect(sortie); s.start(0, h()); return { s, b, g: g.gain }; };
const claque = (f, d, v, type = "bandpass") => { const n = source(false, type, f, 1.4), t = ac.currentTime; n.g.setValueAtTime(v, t); n.g.exponentialRampToValueAtTime(.0001, t + d); n.s.stop(t + d + .02); };
const ton = (a, b, d, v, forme = "sine") => { const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime; o.type = forme; o.frequency.setValueAtTime(a, t); o.frequency.exponentialRampToValueAtTime(b, t + d); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0001, t + d); o.connect(g).connect(sortie); o.start(); o.stop(t + d + .02); };
let dernier = 0;
export const son = {
  pose(grave = 1) { vibre(6); if (!actif || performance.now() - dernier < 38) return; dernier = performance.now(); ton(210 * grave + h() * 60, 70 * grave, .11, .16); claque(900 * grave, .05, .1); },
  coupe() { vibre([12, 30, 12]); if (!actif) return; claque(3800, .22, .28, "highpass"); ton(130, 55, .12, .2); },
  cloche() { vibre(25); if (!actif) return; for (const [f, v] of [[1318, .12], [2637, .05], [3951, .025]]) ton(f, f * .998, 1.5, v); },
  feu(v) { feu && feu.g.setTargetAtTime(v * .13, ac.currentTime, .25); feuV = v; },
  gresille(v) { gres && gres.g.setTargetAtTime(v * .07, ac.currentTime, .12); }
};
let feuV = 0;
const vibre = m => { if (actif && navigator.vibrate) try { navigator.vibrate(m); } catch {} };
setInterval(() => { if (actif && feuV > .05 && h() < .5 * feuV) claque(1200 + h() * 3200, .02 + h() * .05, .05 + h() * .12); }, 130);
const pencher = e => { if (e.gamma === null) return; incl.x = clamp(e.gamma / 35, -1, 1); incl.y = clamp((e.beta - 45) / 35, -1, 1); };

export const bouton = b => {
  b.hidden = false;
  b.addEventListener("click", async () => {
    actif = !actif;
    if (actif) {
      const M = window.DeviceOrientationEvent;
      try { if (!M?.requestPermission || await M.requestPermission() === "granted") addEventListener("deviceorientation", pencher); } catch {}
      if (!ac) {
        ac = new (window.AudioContext || window.webkitAudioContext)(); sortie = ac.createDynamicsCompressor(); sortie.connect(ac.destination);
        bruitTampon = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate); const d = bruitTampon.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = h() * 2 - 1;
        feu = source(true, "lowpass", 260, .5); gres = source(true, "highpass", 5200, .4);
      }
      await ac.resume(); son.cloche(); son.feu(feuV);
    } else { removeEventListener("deviceorientation", pencher); incl.x = incl.y = 0; ac && ac.suspend(); }
    b.setAttribute("aria-pressed", actif); b.setAttribute("aria-label", actif ? "Couper le son et les sensations" : "Activer le son et les sensations");
  });
  document.addEventListener("visibilitychange", () => { if (ac && actif) document.hidden ? ac.suspend() : ac.resume(); });
};
