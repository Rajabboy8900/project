// Every sound is synthesised, so there is nothing to download. Off until the visitor asks for it.
const NOTES = [220, 261.63, 329.63, 440];
let ctx = null;
let bus = null;
let hiss = null;
let on = false;

function build() {
  ctx = new AudioContext();
  const limiter = ctx.createDynamicsCompressor();
  bus = ctx.createGain();
  bus.gain.value = 0.7;
  bus.connect(limiter).connect(ctx.destination);

  hiss = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
  const data = hiss.getChannelData(0);
  for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;

  // A quiet, slowly breathing chord under everything
  const filter = ctx.createBiquadFilter();
  filter.frequency.value = 320;
  const pad = ctx.createGain();
  pad.gain.setValueAtTime(0, ctx.currentTime);
  pad.gain.linearRampToValueAtTime(0.022, ctx.currentTime + 3);
  for (const [f, detune] of [[55, 0], [110, -5], [110, 6], [164.81, 3], [220, -4]]) {
    const osc = new OscillatorNode(ctx, { type: 'sawtooth', frequency: f, detune });
    osc.connect(filter);
    osc.start();
  }
  const breath = new OscillatorNode(ctx, { frequency: 0.08 });
  const depth = ctx.createGain();
  depth.gain.value = 160;
  breath.connect(depth).connect(filter.frequency);
  breath.start();
  filter.connect(pad).connect(bus);
}

/** A gain that jumps to `level` and dies away over `length` seconds. */
function envelope(level, length, attack = 0.004) {
  const now = ctx.currentTime;
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(level, now + attack);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + length);
  gain.connect(bus);
  return gain;
}
function tone(type, from, to, level, length) {
  const now = ctx.currentTime;
  const osc = new OscillatorNode(ctx, { type, frequency: from });
  osc.frequency.exponentialRampToValueAtTime(to, now + length * 0.6);
  osc.connect(envelope(level, length));
  osc.start(now);
  osc.stop(now + length);
}
function air(from, to, level, length) {
  const now = ctx.currentTime;
  const source = new AudioBufferSourceNode(ctx, { buffer: hiss, loop: true });
  const band = new BiquadFilterNode(ctx, { type: 'bandpass', frequency: from, Q: 1.2 });
  band.frequency.exponentialRampToValueAtTime(to, now + length);
  source.connect(band).connect(envelope(level, length, length * 0.35));
  source.start(now);
  source.stop(now + length);
}

const SOUNDS = {
  hover: () => tone('sine', 1500, 1300, 0.025, 0.05),
  click: () => tone('triangle', 520, 180, 0.22, 0.09),
  whoosh: () => air(300, 2200, 0.22, 0.4),
  note: (i) => {
    tone('triangle', NOTES[i], NOTES[i], 0.42, 0.9);
    tone('sine', NOTES[i] * 2, NOTES[i] * 2, 0.1, 1.3);
  },
  boom: () => {
    tone('sine', 130, 36, 0.9, 1.6);
    air(2400, 160, 0.4, 1.1);
  },
};

export function play(name, value) {
  if (on && ctx?.state === 'running') SOUNDS[name](value);
}

/** Must be called from a click: browsers only allow sound after one. */
export function setSound(next) {
  on = next;
  if (on && !ctx) build();
  if (on) ctx.resume().then(() => play('note', 3));
  else ctx?.suspend();
}

const TARGETS = 'a, button, .toy, .rows li, .cards article';
let over = null;
document.addEventListener('pointerover', (e) => {
  const target = e.target.closest?.(TARGETS) ?? null;
  if (target && target !== over && e.pointerType === 'mouse') play('hover');
  over = target;
}, { passive: true });
document.addEventListener('pointerdown', (e) => {
  if (e.target.closest?.(TARGETS)) play('click');
}, { passive: true });
document.addEventListener('visibilitychange', () => {
  if (on) document.hidden ? ctx.suspend() : ctx.resume();
});
