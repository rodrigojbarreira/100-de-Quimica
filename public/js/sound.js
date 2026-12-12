/* 100% de Química — efeitos sonoros sintetizados (sem ficheiros de áudio).
   O tema pode trocar o "timbre" (ex.: sinos no Natal) através de Q.theme().sound. */
(function () {
  'use strict';
  const Q = window.Q;
  let ac = null;
  let master = null;
  Q.muted = localStorage.getItem('q-muted') === '1';

  function ctx() {
    if (!ac) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      ac = new AC();
      master = ac.createGain();
      master.gain.value = 0.5;
      master.connect(ac.destination);
    }
    if (ac.state === 'suspended') ac.resume();
    return ac;
  }
  Q.unlockAudio = () => ctx();
  ['pointerdown', 'keydown'].forEach((ev) => window.addEventListener(ev, () => ctx(), { once: true, passive: true }));

  Q.setMuted = (m) => {
    Q.muted = m;
    localStorage.setItem('q-muted', m ? '1' : '0');
  };

  function tone(freq, start, dur, { type = 'sine', vol = 0.3, attack = 0.005, bell = false, slideTo = null } = {}) {
    const a = ctx();
    if (!a) return;
    const t0 = a.currentTime + start;
    const g = a.createGain();
    g.gain.setValueAtTime(0, t0);
    g.gain.linearRampToValueAtTime(vol, t0 + attack);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    g.connect(master);
    const o = a.createOscillator();
    o.type = type;
    o.frequency.setValueAtTime(freq, t0);
    if (slideTo) o.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
    o.connect(g);
    o.start(t0);
    o.stop(t0 + dur + 0.05);
    if (bell) {
      // harmónico inarmónico dá o brilho de sino
      const o2 = a.createOscillator();
      const g2 = a.createGain();
      o2.frequency.value = freq * 2.76;
      g2.gain.setValueAtTime(0, t0);
      g2.gain.linearRampToValueAtTime(vol * 0.35, t0 + attack);
      g2.gain.exponentialRampToValueAtTime(0.0001, t0 + dur * 0.6);
      o2.connect(g2);
      g2.connect(master);
      o2.start(t0);
      o2.stop(t0 + dur);
    }
  }

  function noise(start, dur, vol = 0.2) {
    const a = ctx();
    if (!a) return;
    const len = Math.floor(a.sampleRate * dur);
    const buf = a.createBuffer(1, len, a.sampleRate);
    const d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = a.createBufferSource();
    src.buffer = buf;
    const f = a.createBiquadFilter();
    f.type = 'bandpass';
    f.frequency.value = 1800;
    const g = a.createGain();
    g.gain.value = vol;
    src.connect(f);
    f.connect(g);
    g.connect(master);
    src.start(a.currentTime + start);
  }

  const N = { C5: 523.25, D5: 587.33, E5: 659.25, F5: 698.46, G5: 783.99, A5: 880, B5: 987.77, C6: 1046.5, E6: 1318.5, G6: 1568, G4: 392, C4: 261.63, E4: 329.63 };

  const SOUNDS = {
    tick: (b) => tone(1200, 0, 0.06, { type: 'square', vol: 0.06 }),
    tock: (b) => tone(800, 0, 0.12, { type: 'square', vol: 0.09 }),
    pop: (b) => tone(660, 0, 0.12, { vol: 0.25, slideTo: 990, bell: b }),
    join: (b) => [N.E5, N.G5, N.C6].forEach((f, i) => tone(f, i * 0.08, 0.5, { vol: 0.22, bell: b })),
    correct: (b) => [N.C5, N.E5, N.G5, N.C6].forEach((f, i) => tone(f, i * 0.07, 0.45, { vol: 0.22, bell: b, type: b ? 'sine' : 'triangle' })),
    wrong: () => {
      tone(220, 0, 0.25, { type: 'sawtooth', vol: 0.08 });
      tone(180, 0.18, 0.35, { type: 'sawtooth', vol: 0.08 });
    },
    reveal: (b) => {
      noise(0, 0.25, 0.08);
      tone(N.G4, 0.05, 0.6, { vol: 0.2, bell: b });
      tone(N.C5, 0.05, 0.6, { vol: 0.15, bell: b });
    },
    whoosh: () => noise(0, 0.45, 0.12),
    start: (b) => [N.C5, N.C5, N.G5].forEach((f, i) => tone(f, i * 0.18, i === 2 ? 0.7 : 0.15, { vol: 0.2, type: 'triangle', bell: b })),
    // "Jingle Bells" (domínio público) no tema de Natal; uma fanfarra genérica nos outros
    fanfare: (b) => {
      const notes = b
        ? [[N.E5, 0.2], [N.E5, 0.2], [N.E5, 0.4], [N.E5, 0.2], [N.E5, 0.2], [N.E5, 0.4], [N.E5, 0.2], [N.G5, 0.2], [N.C5, 0.3], [N.D5, 0.1], [N.E5, 0.8]]
        : [[N.C5, 0.15], [N.E5, 0.15], [N.G5, 0.15], [N.C6, 0.45], [N.G5, 0.15], [N.C6, 0.9]];
      let t = 0;
      for (const [f, d] of notes) {
        tone(f, t, d + 0.35, { vol: 0.22, bell: b, type: b ? 'sine' : 'triangle' });
        if (!b) tone(f / 2, t, d + 0.2, { vol: 0.08, type: 'triangle' });
        t += d;
      }
    },
  };

  Q.sfx = function (name) {
    if (Q.muted) return;
    const fn = SOUNDS[name];
    if (!fn) return;
    try {
      fn(!!(Q.theme && Q.theme().bells));
    } catch (_) {}
  };

  Q.buzz = (pattern) => {
    try {
      navigator.vibrate && navigator.vibrate(pattern);
    } catch (_) {}
  };
})();
