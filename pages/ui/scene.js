// The 3D scenes, drawn live with WebGL2. World units are cm, z is up, the board's ranks run along +y.
import {P, Q, K} from "./profiles.js";

const TAU = Math.PI * 2, SEG = 192, SQ = 5.2, START = 3, SHADOW = 2048, YAW = 18, RANKS = 5;
const clamp = v => v < 0 ? 0 : v > 1 ? 1 : v;
const ease = v => { v = clamp(v); return v * v * v * (v * (v * 6 - 15) + 10); };

// ---- the reshaping: pawn profile to queen profile, point for point ----
const SHARED = 74; // base, stem and first collar correspond index for index
const RIM = Q.findIndex(([r, z]) => r === 1.08 && z === 7.62);
function along(line) { // normalised arc length of each point
  const d = [0];
  for (let i = 1; i < line.length; i++) d.push(d[i - 1] + Math.hypot(line[i][0] - line[i - 1][0], line[i][1] - line[i - 1][1]));
  return d.map(v => v / d[d.length - 1]);
}
function sample(line, at, t) {
  let i = 1;
  while (i < at.length - 1 && at[i] <= t) i++;
  const k = (t - at[i - 1]) / ((at[i] - at[i - 1]) || 1);
  return line[i - 1].map((a, c) => a + (line[i][c] - a) * k);
}
// the pawn's ball, resampled to flow into everything above the queen's first collar
const ball = P.slice(SHARED), ballAt = along(ball);
const FROM = P.slice(0, SHARED).concat(along(Q.slice(SHARED)).map(t => sample(ball, ballAt, t)));
// weights follow arc length, so coincident points move together
const atQ = along(Q), DELAY_Z = atQ.map(s => 0.16 * s);
const anchors = [0, atQ[SHARED - 13], atQ[SHARED], atQ[SHARED + 13], 1].map((s, i) => [s, [0, .1, .22, .34, .46][i]]);
const DELAY_R = atQ.map(s => sample(anchors, anchors.map(a => a[0]), s)[1]);

/** Profile at u (0 pawn, 1 queen) as flat r,z pairs written into out. Height leads, then base, collars and crown. */
export function morph(u, out = new Float32Array(Q.length * 2)) {
  for (let i = 0; i < Q.length; i++) {
    const kr = ease((u - DELAY_R[i]) / .5), kz = ease((u - DELAY_Z[i]) / .64);
    out[2 * i] = FROM[i][0] + (Q[i][0] - FROM[i][0]) * kr;
    out[2 * i + 1] = FROM[i][1] + (Q[i][1] - FROM[i][1]) * kz;
  }
  return out;
}

const SETTLE = {11: .965, 12: 1.01, 19: .965, 20: 1.01, 27: .965, 41: 1.012, 42: 1.028, 43: 1.008, 44: .988, 45: 1.006};
const settle = n => SETTLE[n] || 1;
/** Where the piece is at a frame of 0..47: distance from the near rank, lift, vertical stretch, morph. */
export function pose(f, out = {}) {
  let y = START * SQ, lift = 0;
  for (let m = 0; m < 3; m++) {
    const t = ease((f - (3 + 8 * m)) / 7);
    y -= SQ * t; lift += .75 * Math.sin(Math.PI * t);
  }
  const n = Math.floor(f);
  out.y = y > 1e-6 ? y : 0; out.lift = lift > 1e-6 ? lift : 0; out.u = clamp((f - 27) / 15);
  out.stretch = settle(n) + (settle(n + 1) - settle(n)) * (f - n);
  return out;
}

// ---- shaders ----
const VS = `#version 300 es
layout(location=0) in vec4 a; layout(location=1) in vec3 b;
uniform mat4 uVP; uniform vec3 uPos, uScale; uniform vec2 uNotch; uniform float uTurn; uniform int uLathe;
out vec3 vW, vN; out float vAO;
void main() {
  vec3 p = a.xyz, n = b; vAO = 1.;
  if (uLathe == 1) { // a: radius, height, normal; b: occlusion, coronet part
    float th = float(gl_InstanceID + (gl_VertexID & 1)) * ${(TAU / SEG).toFixed(9)};
    vec2 d = vec2(cos(th), sin(th));
    float z = a.y; vAO = b.x; n = vec3(a.z * d, a.w);
    if (b.y > .5 && uNotch.y > 0.) { // eight V notches sink into the rim
      float m = mod(th + ${Math.PI / 8}, ${Math.PI / 4}) - ${Math.PI / 8};
      float cut = uNotch.x - uNotch.y * max(0., .255 - abs(m) * a.x);
      if (z > cut) { z = cut; if (b.y > 1.5) n = vec3(sign(m) * uNotch.y * vec2(d.y, -d.x), 1.); }
    }
    p = vec3(a.x * d, z);
  }
  float c = cos(uTurn), s = sin(uTurn); mat3 R = mat3(c, s, 0, -s, c, 0, 0, 0, 1);
  vW = uPos + R * (p * uScale); vN = R * (n / uScale);
  gl_Position = uVP * vec4(vW, 1);
}`;
const DEPTH_FS = `#version 300 es
precision mediump float; void main() {}`;
const FS = `#version 300 es
precision highp float; precision highp sampler2DShadow;
in vec3 vW, vN; in float vAO; out vec4 o;
uniform mat4 uLight; uniform vec3 uEye, uKey, uFill, uRim; uniform int uMat; uniform vec4 uFoot;
uniform sampler2DShadow uShadow; uniform sampler2D uDepth;
vec3 lin(vec3 c) { return pow((c + .055) / 1.055, vec3(2.4)); }
vec2 vogel(int i, int n, float turn) { float r = sqrt((float(i) + .5) / float(n)), t = float(i) * 2.39996 + turn; return r * vec2(cos(t), sin(t)); }
float hash(vec2 p) { return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
float noise(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + 1.), f.x), f.y); }
float lit(vec3 n) { // soft shadow: the penumbra widens with the distance to the blocker
  vec4 l = uLight * vec4(vW + n * .04, 1); vec3 p = l.xyz * .5 + .5;
  if (any(lessThan(p, vec3(0))) || any(greaterThan(p, vec3(1)))) return 1.;
  float turn = fract(52.9829 * fract(dot(gl_FragCoord.xy, vec2(.06711, .00584)))) * 6.2832, sum = 0., k = 0.;
  for (int i = 0; i < 12; i++) { float d = texture(uDepth, p.xy + vogel(i, 12, turn) * .022).r; if (d < p.z - .001) { sum += d; k++; } }
  if (k == 0.) return 1.;
  float r = clamp((p.z - sum / k) * .16, .0012, .022), v = 0.;
  for (int i = 0; i < 24; i++) v += texture(uShadow, vec3(p.xy + vogel(i, 24, turn) * r, p.z - .0012));
  return v / 24.;
}
void main() {
  vec3 n = normalize(vN), v = normalize(uEye - vW);
  if (uMat == 3) { // turntable floor: only the shadow, premultiplied black
    float d = length(vW.xy), a = (.3 * (1. - lit(n)) + .24 * (1. - smoothstep(1.6, 2.9, d))) * (1. - smoothstep(2., 4., d));
    o = vec4(0, 0, 0, a); return;
  }
  vec3 base = uMat == 1 ? vec3(.026, .025, .028) : vec3(.76, .64, .45);
  float ao = vAO;
  if (uMat == 2) {
    // squares filtered by hand: MSAA only smooths geometry edges
    vec2 q = (vW.xy + vec2(${SQ * 1.5}, ${SQ / 2})) / ${SQ.toFixed(4)}, w = fwidth(q), t = (abs(fract(q * .5 + .25) - .5) - .25) * 4. / w;
    vec2 rim = min(q, vec2(3, ${RANKS}) - q) / w + .5;
    t = clamp(t, -1., 1.);
    base = mix(lin(vec3(230, 228, 204) / 255.), lin(vec3(110, 143, 77) / 255.), .5 + .5 * t.x * t.y);
    base = mix(lin(vec3(90, 69, 50) / 255.), base, n.z > .9 ? clamp(min(rim.x, rim.y), 0., 1.) : 0.);
    base *= .97 + .045 * noise(vW.xy * 2.3) + .02 * noise(vW.xy * 11.);
    ao *= 1. - uFoot.w * (1. - smoothstep(uFoot.z * .85, uFoot.z * 1.7, distance(vW.xy, uFoot.xy))); // contact under the piece
  }
  float sh = lit(n), k = max(0., (dot(n, uKey) + .12) / 1.12);
  vec3 c = base * (mix(vec3(.17, .157, .14), vec3(.39, .4, .43), n.z * .5 + .5) * ao
    + vec3(1., .95, .87) * .88 * k * sh * mix(1., ao, .35)
    + vec3(.66, .74, .9) * .16 * max(0., dot(n, uFill)) * ao
    + vec3(.95, .97, 1.) * .34 * max(0., dot(n, uRim)) * pow(1. - max(0., dot(n, v)), 1.5) * ao);
  c += .028 * pow(max(0., dot(n, normalize(uKey + v))), 7.) * sh * ao;
  if (uMat == 0) c = mix(c, vec3(dot(c, vec3(.2126, .7152, .0722))), .3); // as muted as the sprites
  c = mix(c, (c - .8) / (1. + (c - .8) * 5.) + .8, step(.8, c)); // roll off instead of clipping
  o = vec4(mix(c * 12.92, 1.055 * pow(c, vec3(1. / 2.4)) - .055, step(.0031308, c)), 1);
}`;

// ---- geometry ----
const sub = (a, b) => a.map((v, i) => v - b[i]), dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const unit = a => { const l = Math.hypot(...a); return a.map(v => v / l); };
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];

const COS45 = Math.cos(Math.PI / 4), COS28 = Math.cos(28 * Math.PI / 180), RAYS = [-1.25, -.9, -.55, -.2, .2, .55, .9, 1.25];

/** Strip data for a profile of n points: 4 vertices per segment, 6 floats each. Allocation free. */
function strip(n) {
  const data = new Float32Array((n - 1) * 24), nr = new Float32Array(n - 1), nz = new Float32Array(n - 1),
    ok = new Uint8Array(n - 1), ao = new Float32Array(n), pn = new Float32Array(n * 2);
  // occlusion seen from a point of the profile: rays in the radial plane against the profile and the board
  function occlude(line, x, y, ax, ay) {
    let sum = 0, total = 0;
    for (let j = 0; j < 8; j++) {
      const c = Math.cos(RAYS[j]), s = Math.sin(RAYS[j]), dx = ax * c - ay * s, dy = ax * s + ay * c, ox = x + ax * .015, oy = y + ay * .015;
      let near = 1.3;
      if (dy < 0) near = Math.min(near, -oy / dy);
      for (let i = 0; i < n - 1; i++) {
        const px = line[2 * i], py = line[2 * i + 1], ex = line[2 * i + 2] - px, ey = line[2 * i + 3] - py, den = dx * ey - dy * ex;
        if (den > -1e-9 && den < 1e-9) continue;
        const t = ((px - ox) * ey - (py - oy) * ex) / den, k = ((px - ox) * dy - (py - oy) * dx) / den;
        if (t > 0 && t < near && k >= 0 && k <= 1) near = t;
      }
      sum += c * (1 - near / 1.3); total += c;
    }
    return 1 - .8 * sum / total;
  }
  function build(line, rim = -1) {
    for (let i = 0; i < n - 1; i++) {
      const dr = line[2 * i + 2] - line[2 * i], dz = line[2 * i + 3] - line[2 * i + 1], l = Math.hypot(dr, dz);
      ok[i] = l > 2e-3; nr[i] = ok[i] ? dz / l : 0; nz[i] = ok[i] ? -dr / l : 0;
    }
    for (let i = 0; i < n; i++) {
      let p = i - 1, q = i;
      while (p >= 0 && !ok[p]) p--;
      while (q < n - 1 && !ok[q]) q++;
      let x = (p >= 0 ? nr[p] : 0) + (q < n - 1 ? nr[q] : 0), y = (p >= 0 ? nz[p] : 0) + (q < n - 1 ? nz[q] : 0);
      const l = Math.hypot(x, y) || 1;
      pn[2 * i] = x /= l; pn[2 * i + 1] = y /= l;
      ao[i] = occlude(line, line[2 * i], line[2 * i + 1], x, y);
    }
    let o = 0;
    for (let i = 0; i < n - 1; i++) for (let end = 0; end < 2; end++) {
      // smooth into the neighbouring segment, crisp where the profile turns a corner
      let j = end ? i + 1 : i - 1;
      while (j >= 0 && j < n - 1 && !ok[j]) j += end ? 1 : -1;
      let x = nr[i], y = nz[i];
      if (j >= 0 && j < n - 1) {
        const w = ease((x * nr[j] + y * nz[j] - COS45) / (COS28 - COS45));
        x += nr[j] * w; y += nz[j] * w;
      }
      const l = Math.hypot(x, y) || 1, v = i + end;
      const part = rim < 0 || i < rim - 2 || i > rim + 1 ? 0 : i === rim ? 2 : 1;
      for (let side = 0; side < 2; side++) {
        data[o++] = line[2 * v]; data[o++] = line[2 * v + 1]; data[o++] = x / l; data[o++] = y / l; data[o++] = ao[v]; data[o++] = part;
      }
    }
    return data;
  }
  return {data, build};
}

/** A box with rounded edges, as triangles of position+normal. */
function box(half, r, at) {
  const out = [], steps = h => [...[4, 3, 2, 1, 0].map(i => -(h - r) - r * Math.tan(i * Math.PI / 16)), ...[0, 1, 2, 3, 4].map(i => h - r + r * Math.tan(i * Math.PI / 16))];
  for (let axis = 0; axis < 3; axis++) for (const side of [-1, 1]) {
    const u = (axis + 1) % 3, v = (axis + 2) % 3, us = steps(half[u]), vs = steps(half[v]);
    const vert = (i, j) => {
      const p = []; p[axis] = side * half[axis]; p[u] = us[i]; p[v] = vs[j];
      const core = p.map((c, k) => Math.max(r - half[k], Math.min(half[k] - r, c))), n = unit(sub(p, core));
      out.push(...core.map((c, k) => at[k] + c + n[k] * r), 0, ...n);
    };
    for (let i = 0; i < us.length - 1; i++) for (let j = 0; j < vs.length - 1; j++) { vert(i, j); vert(i + 1, j); vert(i + 1, j + 1); vert(i, j); vert(i + 1, j + 1); vert(i, j + 1); }
  }
  return new Float32Array(out);
}

// ---- matrices (column major) ----
function mul(a, b) {
  const o = new Float32Array(16);
  for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) o[c * 4 + r] = a[r] * b[c * 4] + a[4 + r] * b[c * 4 + 1] + a[8 + r] * b[c * 4 + 2] + a[12 + r] * b[c * 4 + 3];
  return o;
}
function camera(yaw, elev, target, dist) {
  const y = yaw * Math.PI / 180, e = elev * Math.PI / 180;
  const f = [-Math.sin(y) * Math.cos(e), Math.cos(y) * Math.cos(e), -Math.sin(e)];
  const r = [Math.cos(y), Math.sin(y), 0], u = cross(r, f), eye = target.map((t, i) => t - f[i] * dist);
  const view = new Float32Array([r[0], u[0], -f[0], 0, r[1], u[1], -f[1], 0, r[2], u[2], -f[2], 0, -dot(r, eye), -dot(u, eye), dot(f, eye), 1]);
  const seen = p => { const d = sub(p, eye), w = dot(d, f); return [dot(d, r) / w, dot(d, u) / w]; };
  return {view, eye, seen};
}
/** Projection that puts `foot` at [x, y] of a square frame (y from the top) with `head` a fraction `tall` above it. */
function framed(cam, foot, head, x, y, tall, aspect) {
  const a = cam.seen(foot), k = tall / (cam.seen(head)[1] - a[1]);
  const sx = Math.min(1, 1 / aspect), sy = Math.min(1, aspect), ox = 2 * (x - k * a[0]) - 1, oy = 1 - 2 * y - 2 * k * a[1];
  const near = 4, far = 200;
  return mul(new Float32Array([2 * k * sx, 0, 0, 0, 0, 2 * k * sy, 0, 0, -ox * sx, -oy * sy, -(far + near) / (far - near), -1, 0, 0, -2 * far * near / (far - near), 0]), cam.view);
}
function sun(dir, centre, half) {
  const f = unit(dir.map(v => -v)), r = unit(cross(f, [0, 0, 1])), u = cross(r, f), d = 60;
  return new Float32Array([r[0] / half, u[0] / half, f[0] / d, 0, r[1] / half, u[1] / half, f[1] / d, 0, r[2] / half, u[2] / half, f[2] / d, 0,
    -dot(r, centre) / half, -dot(u, centre) / half, -dot(f, centre) / d, 1]);
}

// ---- renderer ----
/** Context, programs and shadow map for one canvas; build(api) creates the scene and returns its paint(value). */
function stage(canvas, build) {
  const gl = canvas.getContext("webgl2", {antialias: true, premultipliedAlpha: true});
  if (!gl) return null;
  let paint, made, last = null, lost = false;

  function init() {
    made = [];
    const keep = (what, o) => { made.push([what, o]); return o; };
    function program(fs) {
      const p = keep("Program", gl.createProgram());
      for (const [type, src] of [[gl.VERTEX_SHADER, VS], [gl.FRAGMENT_SHADER, fs]]) {
        const s = keep("Shader", gl.createShader(type));
        gl.shaderSource(s, src); gl.compileShader(s); gl.attachShader(p, s);
      }
      gl.linkProgram(p);
      if (!gl.getProgramParameter(p, gl.LINK_STATUS)) return null;
      const u = {};
      for (const n of ["uVP", "uPos", "uScale", "uNotch", "uTurn", "uLathe", "uLight", "uEye", "uKey", "uFill", "uRim", "uMat", "uFoot", "uShadow", "uDepth"]) u[n] = gl.getUniformLocation(p, n);
      return {p, u};
    }
    const main = program(FS), depth = program(DEPTH_FS);
    if (!main || !depth) return false;

    const tex = keep("Texture", gl.createTexture()), fbo = keep("Framebuffer", gl.createFramebuffer()), raw = keep("Sampler", gl.createSampler());
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texStorage2D(gl.TEXTURE_2D, 1, gl.DEPTH_COMPONENT24, SHADOW, SHADOW);
    for (const [k, v] of [[gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR],
      [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
    // the same depth texture, read raw, for the blocker search
    for (const k of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.samplerParameteri(raw, k, gl.NEAREST);
    for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.samplerParameteri(raw, k, gl.CLAMP_TO_EDGE);
    gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, tex, 0);

    function mesh(data, stride, lathe, usage = gl.STATIC_DRAW) {
      const vao = keep("VertexArray", gl.createVertexArray()), buf = keep("Buffer", gl.createBuffer());
      gl.bindVertexArray(vao); gl.bindBuffer(gl.ARRAY_BUFFER, buf); gl.bufferData(gl.ARRAY_BUFFER, data, usage);
      gl.enableVertexAttribArray(0); gl.enableVertexAttribArray(1);
      gl.vertexAttribPointer(0, 4, gl.FLOAT, false, stride * 4, 0);
      gl.vertexAttribPointer(1, stride - 4, gl.FLOAT, false, stride * 4, 16);
      return {vao, buf, lathe, count: data.length / stride};
    }
    let prog;
    /** Draw one mesh: material 0 ivory, 1 charcoal, 2 board, 3 shadow floor. */
    function put(m, mat, x = 0, y = 0, z = 0, sx = 1, sz = sx, turn = 0, zTop = 0, notch = 0) {
      if (mat === 3 && prog === depth) return;
      const u = prog.u;
      gl.uniform1i(u.uMat, mat); gl.uniform1i(u.uLathe, m.lathe);
      gl.uniform3f(u.uPos, x, y, z); gl.uniform3f(u.uScale, sx, sx, sz); gl.uniform1f(u.uTurn, turn); gl.uniform2f(u.uNotch, zTop, notch);
      gl.bindVertexArray(m.vao);
      if (m.lathe) gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, m.count, SEG);
      else gl.drawArrays(gl.TRIANGLES, 0, m.count);
    }
    function update(m, data) { gl.bindBuffer(gl.ARRAY_BUFFER, m.buf); gl.bufferSubData(gl.ARRAY_BUFFER, 0, data); }

    /** Shadow pass, then the picture. scene(put) issues the draws. */
    function render(view, scene) {
      gl.enable(gl.DEPTH_TEST);
      for (prog of [depth, main]) {
        const shade = prog === main, u = prog.u;
        gl.bindFramebuffer(gl.FRAMEBUFFER, shade ? null : fbo);
        gl.viewport(0, 0, shade ? gl.drawingBufferWidth : SHADOW, shade ? gl.drawingBufferHeight : SHADOW);
        gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
        gl.useProgram(prog.p);
        gl.uniformMatrix4fv(u.uVP, false, shade ? view.vp : view.light);
        gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, shade ? tex : null);
        gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, shade ? tex : null); gl.bindSampler(1, raw);
        if (shade) {
          gl.uniformMatrix4fv(u.uLight, false, view.light);
          gl.uniform3fv(u.uEye, view.eye); gl.uniform3fv(u.uKey, view.key); gl.uniform3fv(u.uFill, view.fill); gl.uniform3fv(u.uRim, view.rim);
          gl.uniform4fv(u.uFoot, view.foot);
          gl.uniform1i(u.uShadow, 0); gl.uniform1i(u.uDepth, 1);
        }
        scene(put);
      }
    }
    paint = build({mesh, update, render});
    return true;
  }
  if (!init()) return null;

  const draw = v => { last = v; if (!lost) paint(v, gl.drawingBufferWidth / gl.drawingBufferHeight); };
  function resize() {
    const dpr = Math.min(devicePixelRatio || 1, 2), w = Math.round(canvas.clientWidth * dpr), h = Math.round(canvas.clientHeight * dpr);
    if (!w || !h || (w === canvas.width && h === canvas.height)) return;
    canvas.width = w; canvas.height = h;
    if (last !== null) draw(last);
  }
  const onLost = e => { e.preventDefault(); lost = true; };
  const onRestored = () => { lost = !init(); if (last !== null) draw(last); };
  canvas.addEventListener("webglcontextlost", onLost);
  canvas.addEventListener("webglcontextrestored", onRestored);
  function dispose() {
    canvas.removeEventListener("webglcontextlost", onLost);
    canvas.removeEventListener("webglcontextrestored", onRestored);
    for (const [what, o] of made) gl[`delete${what}`](o);
    lost = true;
  }
  return {draw, resize, dispose};
}

// lights sit relative to the camera: key upper left, cool fill from the right, rim from behind
function lights(yaw, centre, half) {
  const y = yaw * Math.PI / 180, turn = ([x, f, z]) => unit([x * Math.cos(y) - f * Math.sin(y), x * Math.sin(y) + f * Math.cos(y), z]);
  const key = turn([-.75, -.45, .8]);
  return {key, fill: turn([.9, -.5, .25]), rim: turn([.55, .75, .55]), light: sun(key, centre, half)};
}
function sphere() { // a unit ball as a lathed semicircle, without the profile's ground occlusion
  const data = strip(25).build(new Float32Array([...Array(25).keys()].flatMap(i => [Math.sin(Math.PI * i / 24), -Math.cos(Math.PI * i / 24)])));
  for (let i = 4; i < data.length; i += 6) data[i] = 1;
  return data;
}

/** The hero: a pawn walks up the board and is reshaped into a queen. draw(frame 0..47). Null without WebGL2. */
export function promotion(canvas) {
  const cam = camera(YAW, 13, [0, 0, 4.25], 29);
  return stage(canvas, ({mesh, update, render}) => {
    const form = strip(Q.length), line = new Float32Array(Q.length * 2), piece = mesh(form.build(morph(0, line)), 6, 1, 35048 /* DYNAMIC_DRAW */);
    const pearl = mesh(sphere(), 6, 1);
    const slab = mesh(box([SQ * 1.5 + .8, SQ * RANKS / 2 + .8, 1.2], .28, [0, SQ * (RANKS - 1) / 2, -1.202]), 7, 0);
    const view = {eye: cam.eye, ...lights(YAW, [0, 10, 0], 22), foot: new Float32Array(4), vp: null};
    const at = {};
    let aspect = 0, shaped = 0;
    const scene = put => {
      const {y, lift, stretch, u} = at, wide = 1 / Math.sqrt(stretch), k = ease((u - .66) / .34);
      put(slab, 2);
      const rim = 2 * RIM, z = line[rim + 1], r = (line[rim] + line[rim + 2]) / 2 + .02;
      put(piece, 0, 0, y, lift, wide, stretch, 0, z, k > .02 ? k : 0);
      // the coronet's balls rise last, between the notches
      if (k > .02) for (let i = 0; i < 8; i++) {
        const b = (i + .5) * TAU / 8;
        put(pearl, 0, r * Math.cos(b) * wide, y + r * Math.sin(b) * wide, lift + (z + .02 * k) * stretch, .12 * k);
      }
    };
    return (frame, a) => {
      pose(Math.max(0, Math.min(47, frame)), at);
      if (a !== aspect) { aspect = a; view.vp = framed(cam, [0, 0, 0], [0, 0, 8.5], .44, .875, .715, a); }
      if (at.u !== shaped) { shaped = at.u; update(piece, form.build(morph(at.u, line), RIM)); }
      view.foot[1] = at.y; view.foot[2] = 1.45 + .35 * ease(at.u / .5); view.foot[3] = .45 * (1 - at.lift / .9);
      render(view, scene);
    };
  });
}

/** A turnable ivory king. draw(degrees). Null without WebGL2. */
export function piece(canvas, kind) {
  if (kind !== "K") return null;
  const cam = camera(0, 15, [0, 0, 4.7], 46);
  return stage(canvas, ({mesh, render}) => {
    const king = mesh(strip(K.length).build(new Float32Array(K.flat())), 6, 1), pearl = mesh(sphere(), 6, 1);
    const cross = [box([.16, .16, .37], .05, [0, 0, 9.13]), box([.45, .14, .14], .05, [0, 0, 9.2])].map(d => mesh(d, 7, 0));
    const floor = mesh(box([4.5, 4.5, .02], .01, [0, 0, -.022]), 7, 0);
    const view = {eye: cam.eye, ...lights(0, [0, 0, 3], 9), foot: new Float32Array(4), vp: null};
    let aspect = 0, turn = 0;
    const scene = put => {
      put(floor, 3);
      put(king, 0, 0, 0, 0, 1, 1, turn);
      for (const c of cross) put(c, 0, 0, 0, 0, 1, 1, turn);
      for (let i = 0; i < 22; i++) { const a = i * TAU / 22 + turn; put(pearl, 0, 1.1 * Math.cos(a), 1.1 * Math.sin(a), 7.9, .08); }
    };
    return (degrees, a) => {
      turn = degrees * Math.PI / 180;
      // framed in the largest centred square of the canvas, so any aspect contains the king
      if (a !== aspect) { aspect = a; view.vp = framed(cam, [0, 0, 0], [0, 0, 9.4], .5, .91, .83, a); }
      render(view, scene);
    };
  });
}
