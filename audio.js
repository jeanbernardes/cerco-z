// Efeitos originais gerados localmente. O combate independe do dispositivo de áudio.
(() => {
  'use strict';
  const Audio = window.AudioContext || window.webkitAudioContext;
  let ctx, master, noise, enabled = !!Audio;
  const next = new Map();
  const voices = new Set();

  function unlock() {
    if (!enabled) return;
    try {
      if (!ctx) {
        ctx = new Audio();
        master = ctx.createGain();
        master.gain.value = .32;
        master.connect(ctx.destination);
        noise = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * .5), ctx.sampleRate);
        const samples = noise.getChannelData(0);
        for (let i = 0; i < samples.length; i++) samples[i] = Math.random() * 2 - 1;
      }
      if (ctx.state === 'suspended') ctx.resume().catch(() => {});
    } catch {
      enabled = false;
    }
  }
  for (const event of ['pointerdown', 'keydown', 'click']) {
    document.addEventListener(event, unlock, {capture:true, passive:true});
  }

  // Forma, frequências inicial e final, duração, volume e atraso em segundos.
  const cues = {
    build: [['triangle',390,115,.095,.44], ['triangle',670,320,.08,.32,.08]],
    wave: [['sawtooth',180,360,.34,.16], ['triangle',90,180,.36,.28]],
    special: [['sine',1250,84,.32,.38], ['noise',3400,180,.34,.36,.045]],
    shot: [['noise',2500,450,.06,.22], ['triangle',230,68,.09,.19]],
    hurt: [['square',132,46,.23,.18], ['noise',680,120,.19,.32]],
    won: [['sine',420,1160,.4,.33], ['triangle',840,2320,.36,.12,.04]],
    lost: [['triangle',330,42,.65,.44], ['sawtooth',167,32,.55,.14]]
  };
  function voice([shape, from, to, length, level, delay = 0]) {
    const at = ctx.currentTime + delay;
    const amp = ctx.createGain();
    let src, pitch;
    if (shape === 'noise') {
      src = ctx.createBufferSource();
      src.buffer = noise;
      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      pitch = filter.frequency;
      src.connect(filter);
      filter.connect(amp);
    } else {
      src = ctx.createOscillator();
      src.type = shape;
      pitch = src.frequency;
      src.connect(amp);
    }
    pitch.setValueAtTime(from, at);
    pitch.exponentialRampToValueAtTime(to, at + length);
    amp.gain.setValueAtTime(0, at);
    amp.gain.linearRampToValueAtTime(level, at + .004);
    amp.gain.exponentialRampToValueAtTime(.0001, at + length);
    amp.connect(master);
    voices.add(src);
    src.onended = () => { voices.delete(src); amp.disconnect(); };
    src.start(at);
    src.stop(at + length + .005);
  }
  function play(name) {
    if (!ctx || !enabled || document.hidden || !Object.hasOwn(cues,name)) return;
    if (ctx.currentTime < (next.get(name) || 0)) return;
    if (name === 'shot' && voices.size >= 6) return;
    next.set(name, ctx.currentTime + (name === 'shot' ? .11 : .09));
    cues[name].forEach(voice);
  }
  function stop() {
    for (const src of voices) src.stop();
    voices.clear();
    next.clear();
  }
  document.addEventListener('visibilitychange', () => { if (document.hidden) stop(); });
  window.fx = {
    play, stop,
    toggle() {
      enabled = !!Audio && !enabled;
      if (enabled) unlock();
      else stop();
      return enabled;
    }
  };
})();
