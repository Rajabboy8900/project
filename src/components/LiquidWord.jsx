import { useEffect, useRef, useState } from 'react';

const VERTEX = `
attribute vec2 position;
varying vec2 uv;
void main() {
  uv = vec2(position.x * .5 + .5, .5 - position.y * .5);
  gl_Position = vec4(position, 0., 1.);
}`;

const FRAGMENT = `
precision highp float;
varying vec2 uv;
uniform sampler2D word;
uniform vec2 pointer;
uniform vec3 color;
uniform float time, stir, melt, aspect;
void main() {
  vec2 d = (uv - pointer) * vec2(aspect, 1.);
  float force = exp(-dot(d, d) / .16) * stir + melt;
  vec2 wave = vec2(
    sin(uv.y * 31. + time * 3.1 + sin(uv.x * 9. + time) * 2.) + .5 * sin(uv.y * 67. - time * 4.3),
    sin(uv.x * 26. - time * 2.7 + sin(uv.y * 11.) * 2.)
  );
  float a = texture2D(word, uv + wave * vec2(.013, .02) * force).a;
  gl_FragColor = vec4(color * a, a);
}`;

const PAD = 0.05; // room around the letters for the waves

function link(gl) {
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

/** Draws the word stretched to fill the whole box, like wood type on a poster. */
function paint(text, width, height) {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  ctx.font = '400 200px Anton';
  const m = ctx.measureText(text);
  const w = m.actualBoundingBoxLeft + m.actualBoundingBoxRight;
  const h = m.actualBoundingBoxAscent + m.actualBoundingBoxDescent;
  ctx.translate(width * PAD, height * PAD);
  ctx.scale((width * (1 - 2 * PAD)) / w, (height * (1 - 2 * PAD)) / h);
  ctx.fillText(text, m.actualBoundingBoxLeft, m.actualBoundingBoxAscent);
  return canvas;
}

/** A poster word that melts into place once `ready`, and ripples under the cursor. */
export default function LiquidWord({ text, ready }) {
  const ref = useRef(null);
  const begin = useRef(() => {});
  const [plain, setPlain] = useState(false);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const gl = canvas.getContext('webgl', { alpha: true, premultipliedAlpha: true });
    const program = gl && link(gl);
    if (!program) {
      setPlain(true);
      return;
    }
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    gl.useProgram(program);
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
    const position = gl.getAttribLocation(program, 'position');
    gl.enableVertexAttribArray(position);
    gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    for (const [key, value] of [
      [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE],
      [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR],
    ]) gl.texParameteri(gl.TEXTURE_2D, key, value);
    const u = Object.fromEntries(
      ['pointer', 'color', 'time', 'stir', 'melt', 'aspect'].map((n) => [n, gl.getUniformLocation(program, n)])
    );

    let pointer = [0.5, 0.5];
    let last = null;
    let stir = 0;
    let melt = 0;
    let frame = 0;
    let gone = false;

    const draw = (now) => {
      const color = getComputedStyle(canvas).color.match(/[\d.]+/g).slice(0, 3).map((v) => v / 255);
      gl.uniform2fv(u.pointer, pointer);
      gl.uniform3fv(u.color, color);
      gl.uniform1f(u.time, now / 1000);
      gl.uniform1f(u.stir, stir);
      gl.uniform1f(u.melt, melt);
      gl.uniform1f(u.aspect, canvas.width / canvas.height);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    };
    // Runs only while something is moving, so a resting page costs nothing.
    const loop = (now) => {
      stir *= 0.965;
      melt *= 0.968;
      if (stir < 0.004) stir = 0;
      if (melt < 0.004) melt = 0;
      draw(now);
      frame = stir || melt ? requestAnimationFrame(loop) : 0;
    };
    const wake = () => {
      if (!frame && !still) frame = requestAnimationFrame(loop);
    };
    begin.current = () => {
      melt = 2.6;
      wake();
    };

    const fit = () => {
      if (gone || !canvas.clientWidth) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(canvas.clientWidth * dpr);
      canvas.height = Math.round(canvas.clientHeight * dpr);
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, paint(text, canvas.width, canvas.height));
      draw(performance.now());
    };
    const resize = new ResizeObserver(fit);
    document.fonts.load('200px Anton', text).then(() => !gone && resize.observe(canvas), () => setPlain(true));

    const onMove = (e) => {
      const box = canvas.getBoundingClientRect();
      pointer = [(e.clientX - box.left) / box.width, (e.clientY - box.top) / box.height];
      if (last) stir = Math.min(2.4, stir + Math.hypot(pointer[0] - last[0], pointer[1] - last[1]) * 2.6);
      last = pointer;
      wake();
    };
    const onLeave = () => {
      last = null;
    };
    canvas.addEventListener('pointermove', onMove, { passive: true });
    canvas.addEventListener('pointerleave', onLeave);

    return () => {
      gone = true;
      cancelAnimationFrame(frame);
      resize.disconnect();
      canvas.removeEventListener('pointermove', onMove);
      canvas.removeEventListener('pointerleave', onLeave);
    };
  }, [text]);

  useEffect(() => {
    if (ready) begin.current();
  }, [ready]);

  return plain ? <span className="plain">{text}</span> : <canvas ref={ref} aria-hidden="true" />;
}
