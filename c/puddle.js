// Puddle: the words lie under water. Move through it and the ripples bend them.
import { rig, css, calm, print, paint, linesOf } from './play.js';

export default function puddle(el, { depth = 1, calmness = .985 } = {}) {
  const gl = document.createElement('canvas').getContext('webgl', { antialias: false });
  if (!gl) return () => {}; // no WebGL: the plain text stays
  css('puddle-css', `.puddle { position: relative; touch-action: pan-y; } .puddle canvas { position: absolute; inset: 0; width: 100%; height: 100%; }`);
  const r = rig(el), lines = linesOf(el), cs = getComputedStyle(el), cv = gl.canvas;
  el.classList.add('puddle');
  el.replaceChildren(cv); cv.setAttribute('role', 'img'); cv.setAttribute('aria-label', lines.join(' '));
  const make = (type, code) => { const s = gl.createShader(type); gl.shaderSource(s, code); gl.compileShader(s); return s; };
  const prog = gl.createProgram();
  gl.attachShader(prog, make(gl.VERTEX_SHADER, 'attribute vec2 p;varying vec2 u;void main(){u=p*vec2(.5,-.5)+.5;gl_Position=vec4(p,0,1);}'));
  gl.attachShader(prog, make(gl.FRAGMENT_SHADER, `precision mediump float;varying vec2 u;uniform sampler2D art,slope;uniform float depth;
void main(){vec2 n=texture2D(slope,u).xy*2.-1.+.0039;vec3 c=texture2D(art,u+n*.11*depth).rgb;
float l=dot(n,vec2(-.7,-.7));c+=smoothstep(.12,.5,l)*.55;c*=1.-smoothstep(.05,.6,-l)*.35;gl_FragColor=vec4(c,1.);}`));
  gl.linkProgram(prog); gl.useProgram(prog);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0); gl.bindAttribLocation(prog, 0, 'p'); gl.vertexAttribPointer(gl.getAttribLocation(prog, 'p'), 2, gl.FLOAT, false, 0, 0);
  const texture = unit => {
    gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
  };
  texture(0); texture(1);
  gl.uniform1i(gl.getUniformLocation(prog, 'art'), 0); gl.uniform1i(gl.getUniformLocation(prog, 'slope'), 1); gl.uniform1f(gl.getUniformLocation(prog, 'depth'), depth);
  const cellSize = 5;
  let C = 2, R = 2, now, was, bytes, last = null, nextShow = 0;
  const draw = () => {
    const dpr = Math.min(devicePixelRatio, 2), art = document.createElement('canvas'), g = art.getContext('2d');
    cv.width = art.width = Math.max(2, el.clientWidth * dpr); cv.height = art.height = Math.max(2, el.clientHeight * dpr);
    g.fillStyle = paint(el, '--accent', '#167'); g.fillRect(0, 0, art.width, art.height); print(g, lines, art.width, art.height, cs);
    gl.viewport(0, 0, cv.width, cv.height); gl.activeTexture(gl.TEXTURE0); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, art);
    C = Math.max(8, Math.floor(el.clientWidth / cellSize)); R = Math.max(8, Math.floor(el.clientHeight / cellSize));
    now = new Float32Array(C * R); was = new Float32Array(C * R); bytes = new Uint8Array(C * R * 4).fill(255);
  };
  r.resize(draw); document.fonts.ready.then(() => now && draw());
  const drop = (x, y, size, force) => { for (let q = -size; q <= size; q++) for (let c = -size; c <= size; c++) { const X = Math.round(x + c), Y = Math.round(y + q), d = Math.hypot(c, q) / size; if (d < 1 && X > 0 && Y > 0 && X < C - 1 && Y < R - 1) now[Y * C + X] -= force * (1 + Math.cos(d * Math.PI)) / 2; } };
  const cell = e => { const p = r.at(e); return { x: p.x / cellSize, y: p.y / cellSize }; };
  r.on('pointermove', e => { const p = cell(e); if (last) drop(p.x, p.y, 4, Math.min(2.2, Math.hypot(p.x - last.x, p.y - last.y) * .5)); last = p; });
  r.on('pointerdown', e => { const p = cell(e); drop(p.x, p.y, 8, 9); }); r.on('pointerleave', () => { last = null; });
  let debt = 0;
  r.loop((t, dt) => {
    if (r.idle(1.5) && t > nextShow) { nextShow = t + .35 + Math.random() * .9; drop(Math.random() * C, Math.random() * R, 4 + Math.random() * 4, 5); }
    debt = Math.min(debt + dt, .04);
    while (debt > 1 / 70) {
      debt -= 1 / 70;
      for (let y = 1; y < R - 1; y++) for (let x = 1; x < C - 1; x++) { const i = y * C + x; was[i] = ((now[i - 1] + now[i + 1] + now[i - C] + now[i + C]) / 2 - was[i]) * calmness; }
      [now, was] = [was, now];
    }
    if (calm()) now.fill(0);
    for (let y = 1; y < R - 1; y++) for (let x = 1; x < C - 1; x++) { const i = y * C + x, o = i * 4; bytes[o] = Math.max(0, Math.min(255, 127 + (now[i - 1] - now[i + 1]) * 60)); bytes[o + 1] = Math.max(0, Math.min(255, 127 + (now[i - C] - now[i + C]) * 60)); }
    for (let i = 0; i < C * R; i++) { const x = i % C, y = (i / C) | 0; if (!x || !y || x === C - 1 || y === R - 1) bytes[i * 4] = bytes[i * 4 + 1] = 127; }
    gl.activeTexture(gl.TEXTURE1); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, C, R, 0, gl.RGBA, gl.UNSIGNED_BYTE, bytes);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  });
  return () => { r.stop(); gl.getExtension('WEBGL_lose_context')?.loseContext(); };
}
