import { forwardRef, useEffect, useImperativeHandle, useRef } from 'react';

const COUNT = 16000;
const WAVE_MS = 1100;

const VERTEX = `
attribute vec3 position;
uniform float time, size, waveAt, waveOn;
uniform vec2 tilt, pointer;
uniform vec3 waveColor;
varying vec4 tint;

// Cheap smooth noise: layered sines, no texture needed
float swell(vec3 p) {
  return (sin(p.x * 2.3 + time * .5) + sin(p.y * 2.9 - time * .42 + p.x) + sin(p.z * 2.6 + time * .36 + p.y * 1.7)) / 3.;
}
mat2 turn(float a) { float c = cos(a), s = sin(a); return mat2(c, -s, s, c); }

void main() {
  float n = swell(position * 1.25);
  float wave = waveOn * exp(-pow((position.y - waveAt) / .17, 2.));
  vec3 p = position * (1. + n * .2 + wave * .13);
  p.xz *= turn(time * .11 + tilt.x);
  p.yz *= turn(.28 + tilt.y);

  float depth = 3.1 - p.z;
  vec2 at = p.xy * 2.4 / depth;
  vec2 away = at - pointer;
  float near = exp(-dot(away, away) / .045);
  at += normalize(away + .0001) * near * .075;

  // Bright at the limb, faint in the middle, so text on top stays readable
  float rim = 1. - abs(normalize(p).z);
  float alpha = mix(.13, 1., pow(rim, 1.25)) * (p.z > 0. ? 1. : .5) * (.75 + .5 * smoothstep(-.3, .6, n));
  vec3 color = mix(vec3(.49, .40, 1.), vec3(.33, .84, 1.), smoothstep(-.75, .85, p.x * .6 - p.y * .7 + n * .5));
  color = mix(color, waveColor, wave * .85);

  tint = vec4(color, clamp(alpha + wave * .5 + near * .45, 0., 1.));
  gl_Position = vec4(at, 0., 1.);
  gl_PointSize = size * (1. + wave * .9 + near * .8) * (3.1 / depth);
}`;

const FRAGMENT = `
precision mediump float;
varying vec4 tint;
void main() {
  float d = length(gl_PointCoord - .5);
  gl_FragColor = vec4(tint.rgb, tint.a * smoothstep(.5, .28, d));
}`;

const WAVES = { request: [1, 1, 1], ok: [0.45, 1, 0.85], error: [1, 0.4, 0.45] };

function createProgram(gl) {
  const program = gl.createProgram();
  for (const [type, source] of [[gl.VERTEX_SHADER, VERTEX], [gl.FRAGMENT_SHADER, FRAGMENT]]) {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
  }
  gl.linkProgram(program);
  return gl.getProgramParameter(program, gl.LINK_STATUS) ? program : null;
}

// Fibonacci sphere: evenly spread points without poles
function spherePoints() {
  const points = new Float32Array(COUNT * 3);
  for (let i = 0; i < COUNT; i++) {
    const y = 1 - (2 * (i + 0.5)) / COUNT;
    const r = Math.sqrt(1 - y * y);
    const a = i * 2.399963;
    points.set([Math.cos(a) * r, y, Math.sin(a) * r], i * 3);
  }
  return points;
}

/**
 * A breathing sphere of particles. `wave('request')` sweeps down through it,
 * `wave('ok' | 'error')` sweeps back up: a request and its response.
 */
const Orb = forwardRef(function Orb(_props, ref) {
  const canvasRef = useRef(null);
  const wave = useRef(null);

  useImperativeHandle(ref, () => ({
    wave(type) {
      wave.current = { type, start: performance.now() };
    },
  }));

  useEffect(() => {
    const canvas = canvasRef.current;
    const gl = canvas.getContext('webgl', { alpha: true, antialias: false, premultipliedAlpha: false });
    const program = gl && createProgram(gl);
    if (!program) return; // The CSS glow behind the canvas remains.

    gl.useProgram(program);
    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, spherePoints(), gl.STATIC_DRAW);
    const position = gl.getAttribLocation(program, 'position');
    gl.enableVertexAttribArray(position);
    gl.vertexAttribPointer(position, 3, gl.FLOAT, false, 0, 0);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE);
    const u = Object.fromEntries(
      ['time', 'size', 'waveAt', 'waveOn', 'tilt', 'pointer', 'waveColor'].map((n) => [n, gl.getUniformLocation(program, n)])
    );

    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const target = [0, 0];
    const tilt = [0, 0];
    let pointer = [9, 9];
    let visible = true;
    let frame = 0;

    const draw = (now) => {
      const w = wave.current;
      const progress = w ? (now - w.start) / WAVE_MS : 1;
      tilt[0] += (target[0] - tilt[0]) * 0.05;
      tilt[1] += (target[1] - tilt[1]) * 0.05;

      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.uniform1f(u.time, still ? 4 : now / 1000);
      gl.uniform1f(u.size, Math.max(2.1, canvas.clientWidth / 250) * (canvas.width / canvas.clientWidth));
      gl.uniform2fv(u.tilt, tilt);
      gl.uniform2fv(u.pointer, pointer);
      gl.uniform1f(u.waveOn, !still && progress < 1 ? 1 : 0);
      gl.uniform1f(u.waveAt, w?.type === 'request' ? 1.4 - progress * 2.8 : progress * 2.8 - 1.4);
      gl.uniform3fv(u.waveColor, WAVES[w?.type ?? 'request']);
      gl.drawArrays(gl.POINTS, 0, COUNT);
    };
    const loop = (now) => {
      draw(now);
      frame = visible && !document.hidden ? requestAnimationFrame(loop) : 0;
    };
    const start = () => {
      if (!still && !frame && visible && !document.hidden) frame = requestAnimationFrame(loop);
    };

    const resize = new ResizeObserver(() => {
      if (!canvas.clientWidth) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = canvas.height = Math.round(canvas.clientWidth * dpr);
      gl.viewport(0, 0, canvas.width, canvas.height);
      draw(performance.now());
    });
    resize.observe(canvas);
    const seen = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      start();
    });
    seen.observe(canvas);

    const onMove = (e) => {
      if (e.pointerType === 'touch') return;
      const box = canvas.getBoundingClientRect();
      pointer = [((e.clientX - box.left) / box.width) * 2 - 1, 1 - ((e.clientY - box.top) / box.height) * 2];
      target[0] = (e.clientX / window.innerWidth - 0.5) * 0.9;
      target[1] = (e.clientY / window.innerHeight - 0.5) * 0.6;
    };
    const onLeave = () => {
      pointer = [9, 9];
    };
    if (!still) {
      window.addEventListener('pointermove', onMove, { passive: true });
      document.documentElement.addEventListener('pointerleave', onLeave);
    }
    document.addEventListener('visibilitychange', start);

    return () => {
      cancelAnimationFrame(frame);
      resize.disconnect();
      seen.disconnect();
      window.removeEventListener('pointermove', onMove);
      document.documentElement.removeEventListener('pointerleave', onLeave);
      document.removeEventListener('visibilitychange', start);
      gl.deleteBuffer(buffer);
      gl.deleteProgram(program);
    };
  }, []);

  return <canvas ref={canvasRef} aria-hidden="true" />;
});

export default Orb;
