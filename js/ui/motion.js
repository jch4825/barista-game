/**
 * 움직이는 그림(엔딩의 모션 그래픽, 2026-12-25 사용자 "엔딩은 모션 그래픽으로 만들면 좋겠다", 검수 13.133)
 *  - 그림 한 장(assets/cg)과 그 원근 지도(assets/depth, tools/motion/make-depth.py)로 앞 · 뒤가 따로 움직이는 카메라,
 *    그 위의 꽃잎 · 눈 · 김 · 불빛 · 분필 글씨를 WebGL 로 그립니다. 컷마다의 카메라 · 움직임은 js/data/motion.js
 *  - 세 가지 모습: gl(원근 카메라) · css(그래픽 장치가 느리거나 없는 컴퓨터: 그림이 천천히 다가가기만) · still(움직임 줄이기 · 차분 모드: 멈춘 그림)
 *    어느 모습이든 글씨(칠판 이름 등)는 다 보입니다. 한 컷이 끝나야 넘어가는 시간 제한은 없습니다(움직임은 [다음]을 기다리지 않음)
 *  - 빛살은 쓰지 않습니다(원칙 12). 번쩍이지 않게 불빛은 천천히 밝아지고 조금만 흔들립니다
 */

import { h, isReducedMotion } from '../core/dom.js';
import { img } from '../core/assets.js';
import { MOTION } from '../data/motion.js';

const PIC = [1920, 1080]; // 그림을 이 크기로 줄여 올림(원본 2752px 은 그대로 올리면 무거움)
const PART = { snow: 1, petal: 2, leaf: 3, dust: 4 };
const N = { warp: 4, wave: 3, light: 6, steam: 2 };

const VERT = 'attribute vec2 a; varying vec2 vUv; void main(){ vUv = vec2(a.x*.5+.5, .5-a.y*.5); gl_Position = vec4(a,0.,1.); }';

const FRAG = `
precision highp float;
varying vec2 vUv;
uniform sampler2D uImg, uDep, uPrev, uDec;
uniform float uT, uMix, uSepia, uFoc, uDolly, uLid, uDecOn, uShade;
uniform vec3 uCam;               // 가운데 x, y, 크게 보기
uniform vec2 uOff;               // 가까운 것이 더 움직이는 양
uniform vec3 uGain, uLift;
uniform vec4 uDecR;
uniform vec4 uWarpA[${N.warp}];  // 가운데 x, y, 반지름 x, y
uniform vec4 uWarpB[${N.warp}];  // 축 x, y, 각도, 이보다 위는 그대로
uniform vec2 uWarpC[${N.warp}];  // 옮김
uniform vec4 uWaveA[${N.wave}];
uniform vec4 uWaveB[${N.wave}];  // 크기, 촘촘함, 흐름, 0
uniform vec4 uLitA[${N.light}];  // x, y, 반지름, 세기(음수면 아직 꺼진 자리)
uniform vec3 uLitC[${N.light}];
uniform vec4 uStA[${N.steam}];   // 바닥 x, y, 너비, 높이
uniform float uStB[${N.steam}];
uniform vec4 uPt;                // 종류, 양, 보일 깊이, 빠르기
uniform vec4 uSw;                // 계절이 바뀔 때 화면을 지나가는 것

const vec2 ASP = vec2(16./9., 1.);

float h1(vec2 p){ p = fract(p*vec2(123.34, 345.45)); p += dot(p, p+34.345); return fract(p.x*p.y); }
vec2 h2(vec2 p){ return vec2(h1(p), h1(p+17.7)); }
float vn(vec2 p){ vec2 i=floor(p), f=fract(p); f=f*f*(3.-2.*f);
  return mix(mix(h1(i),h1(i+vec2(1,0)),f.x), mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x), f.y); }
float fbm(vec2 p){ float s=0., a=.5; for(int i=0;i<4;i++){ s+=a*vn(p); p=p*2.03+7.1; a*=.5; } return s; }

float dep(vec2 p){ return texture2D(uDep, clamp(p, .002, .998)).r; }

/** 화면의 한 점이 그림의 어디인지: 앞에서부터 깊이를 짚어 가며 처음 닿는 곳 */
vec3 trace(vec2 uv){
  vec2 base = uCam.xy + (uv-.5)/uCam.z;
  vec2 dir = uOff + (uv-.5)*uDolly/uCam.z;
  float st = 1./22., d = 1., pd = 1., pg = 0.;
  vec2 p = base - (1.-uFoc)*dir;
  for(int i=0;i<23;i++){
    p = base - (d-uFoc)*dir;
    float g = dep(p) - d;
    if(g >= 0.){ float k = i==0 ? 0. : clamp(pg/(pg-g+1e-5), 0., 1.); float dd = mix(pd, d, k); p = base-(dd-uFoc)*dir; return vec3(p, dd); }
    pd = d; pg = g; d -= st;
  }
  return vec3(base + uFoc*dir, 0.);
}

vec2 living(vec2 p){
  for(int i=0;i<${N.warp};i++){
    vec4 A = uWarpA[i]; if(A.z <= 0.) continue;
    float w = 1.-smoothstep(.35, 1., length((p-A.xy)/A.zw)); if(w <= 0.) continue;
    vec4 B = uWarpB[i]; w *= smoothstep(B.w, B.w+.035, p.y); p -= uWarpC[i]*w;
    float a = -B.z*w, c = cos(a), s = sin(a);
    vec2 r = (p-B.xy)*ASP; p = B.xy + vec2(c*r.x-s*r.y, s*r.x+c*r.y)/ASP;
  }
  for(int i=0;i<${N.wave};i++){
    vec4 A = uWaveA[i]; if(A.z <= 0.) continue;
    float w = 1.-smoothstep(.55, 1., length((p-A.xy)/A.zw)); if(w <= 0.) continue;
    vec4 B = uWaveB[i];
    p.x += w*B.x*(sin(p.y*B.y+uT*B.z) + .6*sin(p.y*B.y*1.7+uT*B.z*1.31+2.));
  }
  return p;
}

/** 떨어지는 것 · 떠다니는 것: 칸마다 하나씩, 크기가 다른 네 겹 */
vec4 falling(vec2 uv, float kind, float amount, float speed, float t){
  vec4 acc = vec4(0.);
  for(int i=0;i<4;i++){
    float fi = float(i), s = (kind > 3.5 ? 7. : kind > 1.5 ? 4. : 6.) + fi*(kind > 1.5 && kind < 3.5 ? 1.8 : 4.);
    vec2 q = (uv + uOff*(1.6-.4*fi))*ASP*s;
    float dir = kind > 3.5 ? -.16 : 1.;
    q.y -= dir*t*speed*(1.25-.12*fi)*s*.09;
    q.x += (kind < 1.5 ? .22*sin(t*.35+fi) : kind < 3.5 ? -t*.16 : .05*t) + fi*3.7;
    vec2 id = floor(q), f = fract(q)-.5;
    vec2 r = h2(id+fi*19.); if(r.x > amount) continue;
    float ph = r.y*6.283;
    vec2 o = (h2(id+fi*7.3+3.)-.5)*.46 + vec2(.13*sin(t*(.7+r.y)+ph), .04*cos(t*.9+ph));
    vec2 v = f-o;
    if(kind < 1.5){ float d = length(v); float z = .045+.05*r.y; acc += vec4(vec3(.93,.96,1.),1.)*(1.-smoothstep(z*.25, z, d))*(.9-.13*fi)*(1.-acc.a); }
    else if(kind < 3.5){
      float a = ph + t*(.6+r.y*.8)*(r.y>.5?1.:-1.), c = cos(a), sn = sin(a);
      v = vec2(c*v.x-sn*v.y, sn*v.x+c*v.y); float flip = .35+.65*abs(cos(t*(1.1+r.y)+ph)); v.y /= flip;
      float L = kind < 2.5 ? .085 : .11, W = kind < 2.5 ? .056 : .05;
      float body = length(vec2(v.x/L, v.y/(W*(1.-.35*v.x/L))));
      float m = 1.-smoothstep(.82, 1., body);
      if(kind < 2.5) m *= smoothstep(.0, .02, length(v-vec2(L*1.02,0.))-.022);
      vec3 col = kind < 2.5 ? mix(vec3(.98,.76,.83), vec3(1.,.90,.93), r.y) : mix(vec3(.80,.42,.16), vec3(.93,.72,.28), r.y);
      if(kind > 2.5) col *= 1.-.25*(1.-smoothstep(.004,.012,abs(v.y)));
      col *= .78+.22*flip; m *= .92-.12*fi; acc += vec4(col,1.)*m*(1.-acc.a);
    } else { float d = length(v); float tw = .5+.5*sin(t*(.5+r.y*.7)+ph); acc += vec4(vec3(1.,.9,.68),1.)*(1.-smoothstep(.004,.03+.02*r.y,d))*tw*.5*(1.-acc.a); }
  }
  return acc;
}

void main(){
  vec3 tr = trace(vUv);
  vec2 p = living(tr.xy);
  vec3 col = texture2D(uImg, clamp(p, .001, .999)).rgb;
  if(uDecOn > 0.){ vec2 q = (p-uDecR.xy)/uDecR.zw; if(q.x>0.&&q.x<1.&&q.y>0.&&q.y<1.){ vec4 k = texture2D(uDec, q); col = col*(1.-k.a)+k.rgb; } }
  for(int i=0;i<${N.light};i++){
    vec4 A = uLitA[i]; if(A.z <= 0.) continue;
    float d = length((p-A.xy)*ASP)/A.z; float g = exp(-d*d*2.2);
    if(A.w < 0.){ float lum = dot(col, vec3(.35,.5,.15)); vec3 off = lum*vec3(.70,.95,1.34)*(1.-.45*smoothstep(.5,.85,lum))*uLitC[i].x; col = mix(col, off, min(1., g*1.6)*(-A.w)); } // 아직 꺼진 자리: 따뜻한 빛만 걷어 냄
    else col += (col*1.15+.10)*uLitC[i]*g*A.w;
  }
  col = col*uGain + uLift;
  float lum = dot(col, vec3(.3,.59,.11));
  col = mix(col, mix(vec3(lum), lum*vec3(1.09,1.,.86), 1.), uSepia);
  for(int i=0;i<${N.steam};i++){
    vec4 A = uStA[i]; if(A.z <= 0.) continue;
    vec2 q = vec2((p.x-A.x)/A.z, (A.y-p.y)/A.w); if(q.y < 0. || q.y > 1.) continue;
    float sway = .35*q.y*sin(q.y*5.-uT*.9+float(i)*2.);
    float n = fbm(vec2((q.x+sway)*2.2+float(i)*5., q.y*2.6-uT*.42));
    float wide = .16+.42*q.y, m = exp(-pow((q.x+sway)/wide, 2.));
    col = mix(col, vec3(1.,.985,.95), smoothstep(.36,.78,n)*m*smoothstep(0.,.08,q.y)*pow(1.-q.y,1.2)*uStB[i]);
  }
  if(uPt.y > 0. && tr.z < uPt.z){ vec4 k = falling(vUv, uPt.x, uPt.y, uPt.w, uT); float a = 1.-smoothstep(uPt.z-.06, uPt.z, tr.z); col = mix(col, k.rgb/max(k.a,1e-3), k.a*a); }
  // 그림 밖: 아래는 글 자리라 어둠으로 이어짐
  vec2 e = smoothstep(vec2(-.004), vec2(.012), p)*(1.-smoothstep(vec2(.985), vec2(1.004), p));
  col *= e.x*e.y;
  vec2 c = (vUv-vec2(.5,.44))*vec2(1.05,1.12);
  col *= 1.-uShade*smoothstep(.34,.86,length(c));
  if(uSw.y > 0.){ vec4 k = falling(vUv*.72, uSw.x, uSw.y, uSw.w, uT+3.); col = mix(col, k.rgb/max(k.a,1e-3), k.a*uSw.z); }
  if(uMix < 1.){
    vec3 old = texture2D(uPrev, vec2(vUv.x, 1.-vUv.y)).rgb;
    float n = fbm(vec2(vUv.x*3.2, vUv.y*2.4+uT*.35))*.62 + vUv.y*.0 + (1.-vUv.y)*.38;
    float th = uMix*1.5-.25, k = smoothstep(th-.22, th+.22, n);   // 1 = 앞 그림
    col = mix(col, old, k); float edge = k*(1.-k)*4.;
    col = mix(col, vec3(.93,.90,.83), edge*.34*sin(3.1416*clamp(uMix,0.,1.)));
  }
  if(uLid < 1.){
    float x = (vUv.x-.5)*2., arch = (1.-x*x*.72);
    float up = .47-uLid*.86*arch, lo = .47+uLid*.92*arch, soft = .015+.13*uLid;
    col *= smoothstep(up-soft, up+soft, vUv.y)*(1.-smoothstep(lo-soft, lo+soft, vUv.y))*smoothstep(0.,.06,uLid);
  }
  gl_FragColor = vec4(col, 1.);
}`;

const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
const ease = (x) => { const t = clamp(x, 0, 1); return t * t * (3 - 2 * t); };

/** 움직여도 되는 설정인지(움직임 줄이기 · 차분 모드면 멈춘 그림) */
export const moMoves = () => !isReducedMotion() && !document.body.classList.contains('theme-calm');

let weak = false; // 이번에 켠 동안 그래픽이 느렸으면 그 뒤로는 css 로

/** 그림을 받아 1920×1080 으로 풀어 둠(같은 그림은 한 번만). 화면이 멈칫하지 않게 다음 컷을 미리 부름. 한 장이 8MB 라 최근 여덟 장(그림 넷 + 원근 지도 넷)만 */
const bitmaps = new Map();
const KEEP = 8;
function bitmap(url, [w, hgt]) {
  if (!url) return Promise.resolve(null);
  if (!bitmaps.has(url)) {
    bitmaps.set(url, (async () => {
      const im = new Image();
      im.src = url;
      await im.decode();
      try { return await createImageBitmap(im, { resizeWidth: w, resizeHeight: hgt, resizeQuality: 'high' }); } catch (e) { return im; }
    })().catch(() => { bitmaps.delete(url); return null; }));
    if (bitmaps.size > KEEP) { const [k, p] = bitmaps.entries().next().value; bitmaps.delete(k); setTimeout(() => p.then((b) => b?.close?.()), 4000); }
  }
  return bitmaps.get(url);
}
const picOf = (id) => bitmap(img.url('cg', `cg_${id}`), PIC);
const depOf = (id) => bitmap(img.url('depth', `cg_${id}`), [1024, 576]);
/** 곧 나올 그림을 미리 풀어 둠 */
export function moWarm(...ids) { if (moMoves()) ids.filter(Boolean).forEach((id) => { picOf(id); depOf(id); }); }
/** 다 본 그림을 놓아 줌(엔딩이 끝나면) */
export function moForget() { for (const p of bitmaps.values()) p.then((b) => b?.close?.()); bitmaps.clear(); }

/* ---------- 그림 위의 글씨(분필 · 메모): 한 글자씩 써짐 ---------- */
function drawDecal(cv, spec, prog) {
  const g = cv.getContext('2d');
  g.setTransform(1, 0, 0, 1, 0, 0);
  g.clearRect(0, 0, cv.width, cv.height);
  if (spec.patch) { // 물결줄로만 그려진 메모: 종이색으로 덮고 그 위에 글씨
    const [x, y, w, hh] = spec.patch.box;
    g.save(); g.filter = 'blur(5px)'; g.fillStyle = spec.patch.color; g.fillRect(x * cv.width, y * cv.height, w * cv.width, hh * cv.height); g.restore();
  }
  spec.items.forEach((it, n) => {
    const p = prog[n]; if (p <= 0) return;
    const size = it.size * cv.height;
    const chalk = it.kind !== 'ink';
    const total = it.lines.reduce((s, l) => s + [...l].length, 0);
    g.save();
    g.translate(it.x * cv.width, it.y * cv.height);
    g.transform(1, it.skew || 0, 0, 1, 0, 0);
    g.rotate(((it.rot || 0) * Math.PI) / 180);
    g.font = `700 ${size}px Hahmlet, "Pretendard Variable", Pretendard, serif`;
    g.textBaseline = 'middle';
    let k = 0;
    it.lines.forEach((line, li) => {
      const wide = g.measureText(line).width;
      let x = it.align === 'left' ? 0 : -wide / 2;
      const y = (li - (it.lines.length - 1) / 2) * size * (it.gap || 1.3);
      for (const ch of line) {
        const cw = g.measureText(ch).width;
        const cp = clamp(p * total - k, 0, 1); // 이 글자가 써진 만큼
        if (cp > 0 && ch !== ' ') {
          const jy = Math.sin(k * 2.3 + 1) * size * 0.045;
          const jr = Math.sin(k * 1.7 + 0.4) * 0.05;
          g.save();
          g.translate(x + cw / 2, y + jy);
          g.rotate(jr);
          g.beginPath(); g.rect(-cw * 0.65, -size, cw * 1.3 * cp, size * 2); g.clip(); // 왼쪽부터 드러남
          g.globalAlpha = (it.alpha ?? 0.92) * (it.fade ? p : 1);
          g.fillStyle = chalk ? '#F7F4EA' : '#3A2C20';
          if (chalk) { g.shadowColor = 'rgba(255,255,255,.5)'; g.shadowBlur = size * 0.06; }
          g.textAlign = 'center';
          g.fillText(ch, 0, 0);
          g.restore();
        }
        x += cw; k += 1;
      }
    });
    g.restore();
    if (chalk) { // 분필 가루처럼 군데군데 빈 곳
      g.save(); g.globalCompositeOperation = 'destination-out';
      let s = 7;
      for (let i = 0; i < 900; i++) { s = (s * 16807) % 2147483647; const a = s / 2147483647; s = (s * 16807) % 2147483647; const b = s / 2147483647; g.globalAlpha = 0.25 + 0.4 * ((i % 7) / 7); g.fillRect(a * cv.width, b * cv.height, 1.6, 1.6); }
      g.restore();
    }
  });
}

/* ---------- WebGL ---------- */
function makeGL(cv) {
  const force = Boolean(globalThis.__moForce); // 시험용
  const gl = cv.getContext('webgl', { alpha: false, antialias: false, depth: false, stencil: false, powerPreference: 'low-power', preserveDrawingBuffer: true, failIfMajorPerformanceCaveat: !force });
  if (!gl) return null;
  const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); return s; };
  const pr = gl.createProgram();
  const parts = [sh(gl.VERTEX_SHADER, VERT), sh(gl.FRAGMENT_SHADER, FRAG)];
  parts.forEach((s) => gl.attachShader(pr, s));
  gl.linkProgram(pr);
  if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) { console.warn('motion shader', gl.getShaderInfoLog(parts[1]) || gl.getProgramInfoLog(pr)); return null; }
  gl.useProgram(pr);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  gl.enableVertexAttribArray(0);
  gl.bindAttribLocation(pr, 0, 'a');
  gl.vertexAttribPointer(gl.getAttribLocation(pr, 'a'), 2, gl.FLOAT, false, 0, 0);
  const loc = {};
  const u = (n) => (n in loc ? loc[n] : (loc[n] = gl.getUniformLocation(pr, n)));
  const tex = ['uImg', 'uDep', 'uPrev', 'uDec'].map((n, i) => {
    const t = gl.createTexture();
    gl.activeTexture(gl.TEXTURE0 + i);
    gl.bindTexture(gl.TEXTURE_2D, t);
    for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([0, 0, 0, 255]));
    gl.uniform1i(u(n), i);
    return t;
  });
  const bind = (i) => { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, tex[i]); };
  return {
    gl,
    u,
    put(i, src, premul = false) { bind(i); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, premul); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src); },
    keep() { bind(2); gl.copyTexImage2D(gl.TEXTURE_2D, 0, gl.RGB, 0, 0, cv.width, cv.height, 0); }, // 지금 화면을 '앞 그림'으로
    lost: () => gl.isContextLost(),
    free() { gl.getExtension('WEBGL_lose_context')?.loseContext(); },
  };
}

/**
 * 움직이는 그림판 하나. el 을 화면에 붙이고 show(id) 로 그림을 바꿈
 *  - show(id, { lid, cut, sweep }): 그 그림으로(김처럼 번지며 바뀜). lid: true 면 감은 눈을 뜨듯이, cut: true 면 번지지 않고 바로, sweep: 계절이 지나감('petal'…)
 *  - line(n): 이야기의 n 번째 줄이 시작됨(-1 = 글이 나오기 전). 카메라 · 불빛 · 글씨가 그 줄에 맞춰 움직임
 *  - shut(): 눈을 감듯이 어두워짐 · destroy(): 정리 · home: 이 그림을 쓰는 화면(지워지면 스스로 정리)
 */
export function moPlayer({ cls = '', sepia = 0, shade = 0.5, manual = false } = {}) {
  const moving = moMoves();
  const flat = h('div', { class: 'mo-flat' });
  const el = h('div', { class: `mo ${cls}`.trim(), 'aria-hidden': 'true' }, flat);
  const cv = h('canvas', { class: 'mo-gl' });
  let gx = null;
  let mode = moving ? 'css' : 'still';
  if (moving && !weak) {
    cv.width = 1600; cv.height = 900;
    try { gx = makeGL(cv); } catch (e) { gx = null; }
    if (gx) { el.append(cv); mode = 'gl'; }
  }
  el.dataset.mode = mode;
  cv.addEventListener('webglcontextlost', (e) => { e.preventDefault(); if (!dead) toFlat(); });

  let cur = null;      // { id, spec, t0, lines: { n: 시작 시각 }, cam, vel, decal }
  let clock = 0;       // 초
  let mixT = 1; let mixing = false; let mixDur = 1.5;
  let lid = 1; let lidTo = 1; let lidDur = 1.2; let lidWait = null;
  let sweep = null;
  let raf = 0; let last = 0; let dead = false; let token = 0;
  let homeOn = false;
  let loading = false; let early = null; // 그림을 푸는 동안 시작된 줄
  const slow = { n: 0, sum: 0, cut: 0 };

  const began = (at) => { // [줄, 늦춤(초)] 이 시작된 뒤 흐른 시간(아직이면 음수)
    if (!cur) return -1;
    if (at === undefined) return clock - cur.t0;
    const [n, d = 0] = [].concat(at);
    const s = cur.lines[n];
    return s === undefined ? -1 : clock - s - d;
  };
  const camGoal = () => {
    let g = null;
    for (const c of cur.spec.cams) { const [n, d, x, y, z] = c; if (began([n, d]) >= 0) g = [x, y, z]; }
    return g || cur.spec.cams[0].slice(2);
  };
  const fit = ([x, y, z]) => { // 그림 밖이 보이지 않는 곳까지만(아래는 글 그늘에 덮이는 만큼 더)
    const m = 0.012 + (z - 1) * 0.02;
    const hx = 0.5 / z + m;
    return [hx >= 0.5 ? 0.5 : clamp(x, hx, 1 - hx), clamp(y, Math.min(0.5, 0.5 / z + m), Math.max(0.5, 1 - (cur.spec.floor ?? 0.36) / z)), z];
  };

  function toFlat() {
    if (mode !== 'gl') return;
    mode = 'css'; el.dataset.mode = mode; weak = true;
    cv.remove(); gx = null;
  }

  function toStill() {
    mode = 'still'; el.dataset.mode = mode; dead = true;
    cancelAnimationFrame(raf);
    cv.remove(); gx = null;
    flat.style.transform = '';
    paint();
  }

  function step(dt) {
    clock += dt;
    if (mixing) { mixT = Math.min(1, mixT + dt / mixDur); if (mixT >= 1) mixing = false; }
    if (lid !== lidTo) {
      lid = lidTo > lid ? Math.min(lidTo, lid + dt / lidDur) : Math.max(lidTo, lid - dt / lidDur);
      if (lid === lidTo && lidWait) { lidWait(); lidWait = null; }
    }
    if (!cur) return;
    const goal = fit(camGoal());
    const w = cur.spec.pace || 0.85; // 카메라가 따라가는 빠르기(되돌아 튀지 않는 용수철)
    const n = Math.max(1, Math.ceil(dt / 0.02));
    for (let k = 0; k < n; k++) {
      const d = dt / n;
      for (let i = 0; i < 3; i++) {
        cur.vel[i] += (w * w * (goal[i] - cur.cam[i]) - 2 * w * cur.vel[i]) * d;
        cur.cam[i] += cur.vel[i] * d;
      }
    }
  }

  function decal() {
    const sp = cur.spec.decal;
    if (!sp) return;
    const prog = sp.items.map((it) => (mode === 'still' ? 1 : clamp(began(it.at) / (it.dur || 1.5), 0, 1)));
    const sig = prog.map((p) => Math.round(p * 60)).join();
    if (sig === cur.decalSig) return;
    cur.decalSig = sig;
    drawDecal(cur.decal, sp, prog);
    if (gx) gx.put(3, cur.decal, true);
  }

  function paint() {
    if (!cur) return;
    decal();
    const [cx, cy, z] = cur.cam;
    if (mode === 'css') {
      flat.style.transform = `scale(${z.toFixed(4)}) translate(${((0.5 - cx) * 100).toFixed(3)}%, ${((0.5 - Math.min(cy, 1 - 0.5 / z)) * 100).toFixed(3)}%)`;
      el.style.setProperty('--lid', String(ease(lid)));
      return;
    }
    if (mode !== 'gl') { el.style.setProperty('--lid', String(lidTo)); return; }
    const { gl, u } = gx;
    const s = cur.spec;
    gl.viewport(0, 0, cv.width, cv.height);
    gl.uniform1f(u('uT'), clock % 1000);
    gl.uniform1f(u('uMix'), mixing ? ease(mixT) : 1);
    gl.uniform1f(u('uSepia'), sepia);
    gl.uniform1f(u('uShade'), shade);
    gl.uniform1f(u('uFoc'), s.foc ?? 0.3);
    gl.uniform1f(u('uDolly'), (z - 1) * (s.dolly ?? 0.24));
    gl.uniform1f(u('uLid'), ease(lid));
    gl.uniform3f(u('uCam'), cx + 0.0022 * Math.sin(clock * 0.31), cy + 0.0016 * Math.sin(clock * 0.23 + 1), z);
    const k = s.para ?? 0.15;
    gl.uniform2f(u('uOff'), (cx - 0.5) * k + 0.008 * Math.sin(clock * 0.31), (cy - 0.5) * k * 0.6 + 0.004 * Math.sin(clock * 0.23 + 1));
    let gain = [1, 1, 1]; let lift = [0, 0, 0];
    for (const g of s.grade || []) { const e = ease(began(g.at) / (g.dur || 3)); if (e > 0) { gain = gain.map((v, i) => v + (g.gain[i] - v) * e); lift = lift.map((v, i) => v + (g.lift[i] - v) * e); } }
    gl.uniform3f(u('uGain'), ...gain);
    gl.uniform3f(u('uLift'), ...lift);
    const A = new Float32Array(N.warp * 4); const B = new Float32Array(N.warp * 4); const C = new Float32Array(N.warp * 2);
    (s.warps || []).slice(0, N.warp).forEach((w, i) => {
      const t = began(w.at);
      const on = w.at ? ease(t / 1.2) * (w.until ? 1 - ease(began(w.until) / 1.2) : 1) : 1;
      const osc = Math.sin((clock * (w.hz || 0.2) + (w.ph || 0)) * Math.PI * 2);
      const osc2 = Math.sin((clock * (w.hz || 0.2) * 1.37 + (w.ph || 0) + 0.3) * Math.PI * 2);
      const st = w.settle ? Math.exp(-Math.max(0, t) / (w.tau || 0.9)) : 0; // 처음에 옮겨져 있다가 제자리로
      A.set([...w.c, ...w.r], i * 4);
      B.set([...(w.pivot || w.c), ((w.ang || 0) * Math.PI) / 180 * (0.75 * osc + 0.25 * osc2) * on, w.top ?? -1], i * 4);
      C.set([(w.move?.[0] || 0) * osc * on + (w.settle?.[0] || 0) * st, (w.move?.[1] || 0) * osc * on + (w.settle?.[1] || 0) * st], i * 2);
    });
    gl.uniform4fv(u('uWarpA'), A); gl.uniform4fv(u('uWarpB'), B); gl.uniform2fv(u('uWarpC'), C);
    const WA = new Float32Array(N.wave * 4); const WB = new Float32Array(N.wave * 4);
    (s.waves || []).slice(0, N.wave).forEach((w, i) => { WA.set([...w.c, ...w.r], i * 4); WB.set([w.amp, w.freq, w.speed, 0], i * 4); });
    gl.uniform4fv(u('uWaveA'), WA); gl.uniform4fv(u('uWaveB'), WB);
    const LA = new Float32Array(N.light * 4); const LC = new Float32Array(N.light * 3);
    (s.lights || []).slice(0, N.light).forEach((w, i) => {
      const e = w.at ? ease(began(w.at) / (w.dur || 1.4)) : 1;
      const f = 1 + (w.flick || 0) * (0.6 * Math.sin(clock * 5.1 + i) * Math.sin(clock * 1.9 + i * 2) + 0.4 * Math.sin(clock * 0.8 + i));
      LA.set([...w.p, w.r, w.lit ? -(1 - e) : w.i * e * f], i * 4);
      LC.set(w.lit ? [w.dim ?? 0.82, 0, 0] : w.rgb || [1, 0.72, 0.38], i * 3);
    });
    gl.uniform4fv(u('uLitA'), LA); gl.uniform3fv(u('uLitC'), LC);
    const SA = new Float32Array(N.steam * 4); const SB = new Float32Array(N.steam);
    (s.steams || []).slice(0, N.steam).forEach((w, i) => { SA.set([...w.p, w.w, w.h], i * 4); SB[i] = w.a; });
    gl.uniform4fv(u('uStA'), SA); gl.uniform1fv(u('uStB'), SB);
    const pt = s.parts;
    const fade = pt?.until ? 1 - ease(began(pt.until) / 3) : 1;
    gl.uniform4f(u('uPt'), pt ? PART[pt.type] : 0, pt ? pt.n * fade : 0, pt?.depth ?? 2, pt?.speed ?? 1);
    let sw = [0, 0, 0, 1];
    if (sweep) {
      const t = clock - sweep.t0;
      if (t > sweep.dur) sweep = null;
      else sw = [PART[sweep.type], 0.5, ease(t / 0.7) * (1 - ease((t - sweep.dur + 1.6) / 1.6)), 2.6];
    }
    gl.uniform4f(u('uSw'), ...sw);
    gl.uniform1f(u('uDecOn'), s.decal ? 1 : 0);
    if (s.decal) gl.uniform4f(u('uDecR'), ...s.decal.rect);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }

  function loop(now) {
    if (dead) return;
    // 이 그림을 쓰던 화면이 지워졌으면(되감기 · 나가기) 스스로 정리: 고리와 그래픽 메모리가 남지 않게
    if (api.home?.isConnected) homeOn = true;
    else if (homeOn) { api.destroy(); return; }
    raf = requestAnimationFrame(loop);
    if (!el.isConnected) return;
    if (!moMoves()) { toStill(); return; } // 보는 동안 설정에서 움직임을 줄임
    const ms = last ? now - last : 16;
    last = now;
    // 느린 컴퓨터: 먼저 그리는 크기를 줄이고, 그래도 느리면 그림이 천천히 다가가기만 하는 모습으로
    if (mode === 'gl' && ms < 400) {
      slow.n += 1; slow.sum += ms;
      if (slow.n >= 45) {
        const avg = slow.sum / slow.n;
        slow.n = 0; slow.sum = 0;
        if (avg > 34 && !globalThis.__moForce) {
          slow.cut += 1;
          if (slow.cut === 1) { cv.width = 1120; cv.height = 630; mixing = false; } else if (slow.cut === 2) { cv.width = 800; cv.height = 450; mixing = false; } else toFlat();
        }
      }
    }
    step(Math.min(0.1, ms / 1000));
    paint();
  }

  const api = {
    el,
    home: null, // 이 그림을 쓰는 화면(앨범 · 사장의 눈 · 크레디트 · CG 층). 화면이 지워지면 함께 정리
    get mode() { return mode; },
    async show(id, { lid: open = false, cut = false, sweep: sw = null, spec = MOTION[id] || MOTION.default } = {}) {
      const my = ++token;
      loading = true; early = null;
      const url = img.url('cg', `cg_${id}`);
      const [pic, dep] = mode === 'gl' ? await Promise.all([picOf(id), depOf(id)]) : [null, null];
      if (dead || my !== token) return;
      const old = cur;
      cur = { id, spec, t0: clock, lines: { [-1]: clock }, cam: [], vel: [0, 0, 0], decalSig: null, decal: null };
      if (spec.decal) { cur.decal = h('canvas', { class: 'mo-dec', width: 900, height: Math.round((900 * spec.decal.rect[3] * 9) / (spec.decal.rect[2] * 16)) }); }
      cur.cam = fit(spec.cams[0].slice(2));
      if (mode === 'still') cur.cam = [0.5, 0.5, 1];
      const r = spec.decal?.rect;
      const pics = [h('img', { src: url, alt: '', draggable: 'false' })];
      if (cur.decal) { Object.assign(cur.decal.style, { left: `${r[0] * 100}%`, top: `${r[1] * 100}%`, width: `${r[2] * 100}%`, height: `${r[3] * 100}%` }); pics.push(cur.decal); }
      flat.replaceChildren(...pics);
      if (spec.decal) { try { await document.fonts.load('700 60px Hahmlet', spec.decal.items.map((i) => i.lines.join('')).join('')); } catch (e) { /* 글꼴이 없으면 다른 글꼴로 */ } if (dead || my !== token) return; }
      if (gx) {
        if (!pic) toFlat();
        else {
          if (old && !open && !cut) { gx.keep(); mixT = 0; mixing = true; } else mixing = false;
          gx.put(0, pic);
          if (dep) gx.put(1, dep); else gx.put(1, h('canvas', { width: 2, height: 2 }));
        }
      }
      if (open) { lid = 0; lidTo = 1; lidDur = 1.5; } else if (lidTo < 1) { lidTo = 1; lidDur = 1.1; }
      loading = false;
      if (early !== null) api.line(early);
      sweep = sw && mode === 'gl' ? { type: sw, t0: clock, dur: 4.6 } : null;
      el.classList.remove('is-in');
      void el.offsetWidth;
      el.classList.add('is-in');
      paint();
    },
    line(n) { if (loading) { early = n; return; } if (cur && cur.lines[n] === undefined) { cur.lines[n] = clock; for (let i = n - 1; i >= 0; i--) if (cur.lines[i] === undefined) cur.lines[i] = clock; } },
    shut(sec = 0.9) {
      lidTo = 0; lidDur = sec;
      if (mode === 'still') { el.style.setProperty('--lid', '0'); return Promise.resolve(); }
      return new Promise((res) => { lidWait = res; setTimeout(res, sec * 1000 + 400); });
    },
    /** 시험 · 미리 보기: 시계를 손으로 돌려 한 장면을 그림 */
    tick(dt) { step(dt); paint(); return cv; },
    destroy() { dead = true; token += 1; cancelAnimationFrame(raf); if (gx) { const g = gx; gx = null; g.free(); } el.remove(); },
  };
  if (moving && !manual) raf = requestAnimationFrame(loop);
  return api;
}
