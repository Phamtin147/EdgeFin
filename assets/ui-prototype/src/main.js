import './style.css';

/* ============================================================================
 * 1. WebGL Liquid-Glass Refraction Engine (adapted from Uberdesigner LG shader)
 * ============================================================================ */
function createLiquidGlass(canvas, W, H) {
  const dpr = Math.min(1.5, window.devicePixelRatio || 1);
  canvas.width = Math.round(W * dpr);
  canvas.height = Math.round(H * dpr);
  const gl = canvas.getContext('webgl', {
    preserveDrawingBuffer: false,
    antialias: false,
    alpha: false,
    powerPreference: 'high-performance',
  });
  if (!gl) return null;

  const vs = 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}';
  const fs = `precision highp float;
  uniform vec2 uR; uniform float uD;
  uniform sampler2D uS, uB;
  uniform vec4 uQ[8]; uniform vec4 uP[8]; uniform vec4 uE[8];
  uniform int uN; uniform vec2 uO; uniform float uDim; uniform vec3 uTint; uniform float uLight; uniform vec4 uW;

  float sd(vec2 p, vec2 b, float r){ vec2 q=abs(p)-b+r; return min(max(q.x,q.y),0.)+length(max(q,0.))-r; }
  float bev(float d, float z){ if(d<=0.)return 0.; if(d>=z)return z; return sqrt(d*(2.*z-d)); }
  vec3 T(sampler2D s, vec2 p){ return texture2D(s, clamp((p+uO+40.)/(uR+80.), .001, .999)).rgb; }
  float hs(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }

  void main(){
    vec2 px = vec2(gl_FragCoord.x, uR.y*uD - gl_FragCoord.y)/uD;
    vec3 sharpBg = T(uS, px) * uDim;
    // Uberdesigner lucid-style full-screen frosted mist with soft radial defogging (uW.z = clearRadius, uW.w = frostAmount)
    vec3 mistTint = uLight > .5 ? vec3(.945, .94, .928) : vec3(.055, .062, .078);
    vec3 frostedBg = mix(T(uB, px) * uDim, mistTint, uLight > .5 ? .34 : .28);
    float ds = distance(px, uW.xy);
    float clearMask = uW.w > .001 ? smoothstep(uW.z + 110., uW.z - 110., ds) : 1.0;
    float frostAmt = uW.w * (1.0 - clearMask);
    // Subtle refractive edge along the defogging front (zero neon ring)
    float edgeBand = uW.w * smoothstep(20., 140., uW.z) * exp(-pow((ds - uW.z)/72., 2.));
    vec2 rd = normalize(px - uW.xy + .001);
    vec3 refractedBg = T(uS, px - rd * edgeBand * 22.) * uDim;
    vec3 col = mix(refractedBg, frostedBg, frostAmt);
    col += edgeBand * (uLight > .5 ? vec3(.035) : vec3(.065, .072, .085));
    for(int i=0; i<8; i++){
      if(i >= uN) break;
      vec4 q = uQ[i], p = uP[i], e = uE[i];
      if(p.y < .004) continue;
      vec2 c = q.xy + q.zw*.5, b = q.zw*.5, l = px - c;
      float r = min(p.x, min(b.x, b.y)), D = sd(l, b, r);
      if(D > 2.) continue;
      float z = min(min(b.x, b.y)*.58, e.z);
      float h0 = bev(-D, z), k = 1.6;
      float gx = bev(-sd(l+vec2(k,0.),b,r),z) - bev(-sd(l-vec2(k,0.),b,r),z);
      float gy = bev(-sd(l+vec2(0.,k),b,r),z) - bev(-sd(l-vec2(0.,k),b,r),z);
      vec2 gr = vec2(gx, gy)/(2.*k);
      gr *= min(1., 3./max(length(gr), .001));
      vec3 N = normalize(vec3(-gr, 1.));
      float dp = h0/z, ed = max(1. - dp, 1e-4);
      vec2 s = px - l*e.x*dp - gr*e.w*pow(ed, 1.2);
      vec2 ca = N.xy * (uLight > .5 ? 2.5 : 6.5) * pow(ed, 1.5);
      vec3 sh = vec3(T(uS, s+ca).r, T(uS, s).g, T(uS, s-ca).b) * uDim;
      vec3 bl = vec3(T(uB, s+ca).r, T(uB, s).g, T(uB, s-ca).b) * uDim;
      vec3 gc = mix(sh, bl, p.z*(1. - .52*ed*ed));
      gc = mix(gc, uTint, p.w) + e.y;
      float a = -2.15 + (c.x - uR.x*.5)/900.;
      vec2 Ld = vec2(cos(a), sin(a));
      vec2 n2 = normalize(N.xy + .0001);
      float t1 = pow(max(dot(n2, Ld), 1e-4), 3.), t2 = pow(max(dot(n2, -Ld), 1e-4), 4.);
      float spScale = uLight > .5 ? .16 : 1.0;
      gc += pow(ed, 2.5)*(t1*.32 + t2*.18)*spScale;
      gc += pow(max(1. - N.z, 1e-4), 3.)*.06*spScale;
      float rim = smoothstep(2.4, .6, abs(D + 1.4));
      gc += rim*(uLight > .5 ? (.18 + .25*t1) : (.06 + .44*t1 + .24*t2));
      gc *= 1. - (uLight > .5 ? .04 : .14)*smoothstep(-16., -2., D)*(1. - t1);
      col = mix(col, gc, (1. - smoothstep(-1., .6, D))*p.y);
    }
    col += (hs(gl_FragCoord.xy) - .5)/170.;
    gl_FragColor = vec4(col, 1.);
  }`;

  const compile = (type, src) => {
    const s = gl.createShader(type);
    gl.shaderSource(s, src);
    gl.compileShader(s);
    return s;
  };
  const prog = gl.createProgram();
  gl.attachShader(prog, compile(gl.VERTEX_SHADER, vs));
  gl.attachShader(prog, compile(gl.FRAGMENT_SHADER, fs));
  gl.linkProgram(prog);
  gl.useProgram(prog);

  const buf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(prog, 'a');
  gl.enableVertexAttribArray(loc);
  gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);

  const u = {};
  ['uR', 'uD', 'uS', 'uB', 'uN', 'uO', 'uDim', 'uTint', 'uLight', 'uW', 'uQ', 'uP', 'uE'].forEach(
    (k) => (u[k] = gl.getUniformLocation(prog, k))
  );

  const makeTex = (unit) => {
    const t = gl.createTexture();
    gl.activeTexture(gl.TEXTURE0 + unit);
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    return t;
  };
  makeTex(0);
  makeTex(1);

  const bw = W + 80, bh = H + 80;
  const base = document.createElement('canvas');
  base.width = bw; base.height = bh;
  const bx = base.getContext('2d');

  const upload = (unit, img) => {
    gl.activeTexture(gl.TEXTURE0 + unit);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, img);
  };

  const A = new Float32Array(32), B = new Float32Array(32), C = new Float32Array(32);

  return {
    setBackground(img) {
      const k = Math.max(bw / img.width, bh / img.height) * 1.45;
      const w = img.width * k, h = img.height * k;
      bx.drawImage(img, (bw - w) * 0.22, (bh - h) * 0.85, w, h);
      let c = base;
      for (const s of [4, 10, 20]) {
        const n = document.createElement('canvas');
        n.width = Math.ceil(bw / s); n.height = Math.ceil(bh / s);
        const q = n.getContext('2d');
        q.imageSmoothingQuality = 'high';
        q.drawImage(c, 0, 0, n.width, n.height);
        c = n;
      }
      const f = document.createElement('canvas');
      f.width = bw >> 2; f.height = bh >> 2;
      const q = f.getContext('2d');
      q.imageSmoothingQuality = 'high';
      for (let i = 0; i < 9; i++) {
        q.globalAlpha = 1 / (i + 1);
        const a = i * 0.698, R = i ? 7 : 0;
        q.drawImage(c, Math.cos(a) * R, Math.sin(a) * R, f.width, f.height);
      }
      upload(1, f);
      upload(0, base);
    },
    draw(shapes, offX, offY, isLight = false, wave = [214, 430, 0, 0], pulse = 0) {
      const n = Math.min(8, shapes.length);
      for (let i = 0; i < n; i++) {
        const s = shapes[i];
        A[i * 4] = s.x; A[i * 4 + 1] = s.y; A[i * 4 + 2] = s.w; A[i * 4 + 3] = s.h;
        B[i * 4] = s.r; B[i * 4 + 1] = 1; B[i * 4 + 2] = s.blur; B[i * 4 + 3] = isLight ? 0.44 : s.tint;
        C[i * 4] = s.mag; C[i * 4 + 1] = (isLight ? 0.012 : s.lift) + pulse * 0.025; C[i * 4 + 2] = s.bev; C[i * 4 + 3] = (isLight ? 44 : s.bend) + pulse * 10;
      }
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.uniform2f(u.uR, W, H);
      gl.uniform1f(u.uD, dpr);
      gl.uniform1i(u.uS, 0);
      gl.uniform1i(u.uB, 1);
      gl.uniform1i(u.uN, n);
      gl.uniform2f(u.uO, offX, offY);
      gl.uniform1f(u.uDim, isLight ? 1.0 : 1.32);
      gl.uniform3fv(u.uTint, isLight ? [0.972, 0.968, 0.956] : [0.065, 0.072, 0.088]);
      gl.uniform1f(u.uLight, isLight ? 1.0 : 0.0);
      gl.uniform4fv(u.uW, wave);
      gl.uniform4fv(u.uQ, A);
      gl.uniform4fv(u.uP, B);
      gl.uniform4fv(u.uE, C);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    },
  };
}

/* ============================================================================
 * 2. Crisp Phosphor-style SVG Icons (Zero Emojis)
 * ============================================================================ */
const ICONS = {
  home: `<svg width="21" height="21" viewBox="0 0 256 256" fill="currentColor"><path d="M219.31,108.68l-80-80a16,16,0,0,0-22.62,0l-80,80A15.87,15.87,0,0,0,32,120v96a8,8,0,0,0,8,8h64a8,8,0,0,0,8-8V160h32v56a8,8,0,0,0,8,8h64a8,8,0,0,0,8-8V120A15.87,15.87,0,0,0,219.31,108.68ZM208,208H160V152a8,8,0,0,0-8-8H104a8,8,0,0,0-8,8v56H48V120l80-80,80,80Z"/></svg>`,
  chart: `<svg width="21" height="21" viewBox="0 0 256 256" fill="currentColor"><path d="M224,200h-8V40a8,8,0,0,0-8-8H152a8,8,0,0,0-8,8V80H96a8,8,0,0,0-8,8v40H48a8,8,0,0,0-8,8v64H32a8,8,0,0,0,0,16H224a8,8,0,0,0,0-16ZM160,48h40V200H160ZM104,96h40V200H104ZM56,144H88v56H56Z"/></svg>`,
  spark: `<svg width="21" height="21" viewBox="0 0 256 256" fill="currentColor"><path d="M208,144a15.78,15.78,0,0,1-10.42,14.94l-51.65,19-19,51.61a15.92,15.92,0,0,1-29.88,0L78,178l-51.62-19a15.92,15.92,0,0,1,0-29.88l51.65-19,19-51.61a15.92,15.92,0,0,1,29.88,0l19,51.65,51.61,19A15.78,15.78,0,0,1,208,144ZM152,48h16V64a8,8,0,0,0,16,0V48h16a8,8,0,0,0,0-16H184V16a8,8,0,0,0-16,0V32H152a8,8,0,0,0,0,16Z"/></svg>`,
  shield: `<svg width="21" height="21" viewBox="0 0 256 256" fill="currentColor"><path d="M208,40H48A16,16,0,0,0,32,56v58.78c0,89.61,75.82,119.34,91,124.39a15.53,15.53,0,0,0,10,0c15.2-5.05,91-34.78,91-124.39V56A16,16,0,0,0,208,40Zm0,74.79c0,78.42-66.35,104.62-80,109.18-13.53-4.51-80-30.69-80-109.18V56H208ZM173.66,98.34a8,8,0,0,1,0,11.32l-56,56a8,8,0,0,1-11.32,0l-24-24a8,8,0,0,1,11.32-11.32L112,148.69l50.34-50.35A8,8,0,0,1,173.66,98.34Z"/></svg>`,
  scan: `<svg width="20" height="20" viewBox="0 0 256 256" fill="currentColor"><path d="M224,40V80a8,8,0,0,1-16,0V48H176a8,8,0,0,1,0-16h40A8,8,0,0,1,224,40ZM80,208H48V176a8,8,0,0,0-16,0v40a8,8,0,0,0,8,8H80a8,8,0,0,0,0-16Zm136-40a8,8,0,0,0-8,8v32H176a8,8,0,0,0,0,16h40a8,8,0,0,0,8-8V176A8,8,0,0,0,216,168ZM40,88a8,8,0,0,0,8-8V48H80a8,8,0,0,0,0-16H40a8,8,0,0,0-8,8V80A8,8,0,0,0,40,88Zm168,32H48a8,8,0,0,0,0,16H208a8,8,0,0,0,0-16Z"/></svg>`,
  mic: `<svg width="20" height="20" viewBox="0 0 256 256" fill="currentColor"><path d="M128,176a48.05,48.05,0,0,0,48-48V64a48,48,0,0,0-96,0v64A48.05,48.05,0,0,0,128,176ZM96,64a32,32,0,0,1,64,0v64a32,32,0,0,1-64,0Zm40,143.6V232a8,8,0,0,1-16,0V207.6A80.11,80.11,0,0,1,48,128a8,8,0,0,1,16,0,64,64,0,0,0,128,0,8,8,0,0,1,16,0A80.11,80.11,0,0,1,136,207.6Z"/></svg>`,
  nfc: `<svg width="26" height="26" viewBox="0 0 256 256" fill="currentColor"><path d="M128,24A104,104,0,1,0,232,128,104.11,104.11,0,0,0,128,24Zm0,192a88,88,0,1,1,88-88A88.1,88.1,0,0,1,128,216ZM97.07,100.26a59.33,59.33,0,0,1,0,55.48,8,8,0,1,1-14.14-7.48,42.79,42.79,0,0,0,0-40.52,8,8,0,0,1,14.14-7.48Zm56-32a126.67,126.67,0,0,1,0,119.54A8,8,0,0,1,139,180.23a110.62,110.62,0,0,0,0-104.46,8,8,0,0,1,14.12-7.54Zm-28,16a93,93,0,0,1,0,87.52,8,8,0,1,1-14.12-7.52,77,77,0,0,0,0-72.48,8,8,0,1,1,14.12-7.52Z"/></svg>`,
  coffee: `<svg width="18" height="18" viewBox="0 0 256 256" fill="currentColor"><path d="M208,80H32a8,8,0,0,0-8,8v48a96.3,96.3,0,0,0,32.54,72H32a8,8,0,0,0,0,16H208a8,8,0,0,0,0-16H183.46A96.59,96.59,0,0,0,206.32,176H208a40,40,0,0,0,0-80Zm-16,56a80.09,80.09,0,0,1-160,0V96H192Zm16,24h-.42a96.24,96.24,0,0,0,0-48H208a24,24,0,0,1,0,48Z"/></svg>`,
  car: `<svg width="18" height="18" viewBox="0 0 256 256" fill="currentColor"><path d="M240,112H229.2L201.42,49.5A16,16,0,0,0,186.8,40H69.2a16,16,0,0,0-14.62,9.5L26.8,112H16a8,8,0,0,0,0,16h8v80a16,16,0,0,0,16,16H64a16,16,0,0,0,16-16V192h96v16a16,16,0,0,0,16,16h24a16,16,0,0,0,16-16V128h8a8,8,0,0,0,0-16ZM69.2,56H186.8l24.89,56H44.31ZM64,208H40V192H64Zm152,0H192V192h24Zm0-32H40V128H216Z"/></svg>`,
  bag: `<svg width="18" height="18" viewBox="0 0 256 256" fill="currentColor"><path d="M216,40H40A16,16,0,0,0,24,56V200a16,16,0,0,0,16,16H216a16,16,0,0,0,16-16V56A16,16,0,0,0,216,40Zm0,160H40V56H216V200ZM176,88a48,48,0,0,1-96,0,8,8,0,0,1,16,0,32,32,0,0,0,64,0,8,8,0,0,1,16,0Z"/></svg>`,
  swap: `<svg width="18" height="18" viewBox="0 0 256 256" fill="currentColor"><path d="M213.66,181.66l-32,32a8,8,0,0,1-11.32-11.32L188.69,184H48a8,8,0,0,1,0-16H188.69l-18.35-18.34a8,8,0,0,1,11.32-11.32l32,32A8,8,0,0,1,213.66,181.66Zm-139.32-64a8,8,0,0,0,11.32-11.32L67.31,88H208a8,8,0,0,0,0-16H67.31L85.66,53.66A8,8,0,0,0,74.34,42.34l-32,32a8,8,0,0,0,0,11.32Z"/></svg>`,
  send: `<svg width="18" height="18" viewBox="0 0 256 256" fill="currentColor"><path d="M227.32,28.68a16,16,0,0,0-15.66-4.08l-.15,0L19.57,82.84a16,16,0,0,0-2.49,29.8L102,154l41.3,84.87A15.86,15.86,0,0,0,157.74,248q.69,0,1.38-.06a15.88,15.88,0,0,0,14-11.51l58.2-191.94c0-.05,0-.1,0-.15A16,16,0,0,0,227.32,28.68ZM157.83,231.85l-.05.14,0-.07-40.06-82.3,48-48a8,8,0,0,0-11.31-11.31l-48,48L24.08,98.25l-.07,0,.14,0L216,40Z"/></svg>`,
};

/* ============================================================================
 * 3. Reactive App State (Pure Multi-Account Personal Finance)
 * ============================================================================ */
const state = {
  tab: 'home', // home | analytics | rag | vault
  theme: 'dark', // dark | light
  accountIdx: 0,
  airplaneMode: true,
  zkSync: false,
  anomalyResolved: false,
  whitelist: { Vietcombank: true, MoMo: true, 'MB Bank': true, Techcombank: false },
  accounts: [
    { id: 'all', name: 'Tổng 4 tài khoản', type: 'Personal Vault · SQLCipher AES-256', last4: '4417', balance: 18450000 },
    { id: 'vcb', name: 'Vietcombank', type: 'Tài khoản thanh toán chính', last4: '4417', balance: 11200000 },
    { id: 'momo', name: 'Ví MoMo', type: 'Ví điện tử chi tiêu nhanh', last4: '8821', balance: 3850000 },
    { id: 'mb', name: 'MB Bank', type: 'Tài khoản tiết kiệm ngắn hạn', last4: '9012', balance: 2600000 },
    { id: 'cash', name: 'Tiền mặt', type: 'Nhập liệu OCR & Giọng nói', last4: 'CASH', balance: 800000 },
  ],
  transactions: [
    {
      id: 1, merchant: 'Highlands Coffee', category: 'Ăn uống', account: 'Vietcombank',
      amount: -65000, time: 'Hôm nay, 09:15', icon: 'coffee', source: 'NotificationListener',
      raw: 'SD TK 1029xx4417 -65,000 VND luc 09:15 25/12. ND: QR HIGHLANDS COFFEE QUY NHON',
      confidence: 0.98, internal: false,
    },
    {
      id: 2, merchant: 'GrabBike · ĐH FPT', category: 'Di chuyển', account: 'Ví MoMo',
      amount: -42000, time: 'Hôm nay, 07:48', icon: 'car', source: 'NotificationListener',
      raw: 'MoMo: Ban vua thanh toan thanh cong 42.000d cho Grab Transport',
      confidence: 0.96, internal: false,
    },
    {
      id: 3, merchant: 'WinMart+ Quy Nhơn', category: 'Mua sắm', account: 'Vietcombank',
      amount: -185000, time: 'Hôm qua, 18:22', icon: 'bag', source: 'OCR ML Kit',
      raw: 'OCR Receipt: WINMART+ 185,000 VND (Sua tuoi, trung, mi goi)',
      confidence: 0.94, internal: false,
    },
    {
      id: 4, merchant: 'VCB → Ví MoMo', category: 'Chuyển nội bộ', account: 'Nội bộ',
      amount: 1500000, time: '23/12, 20:10', icon: 'swap', source: 'Auto-Dedup SHA-256',
      raw: 'Matched pair: VCB -1,500,000 VND & MoMo +1,500,000 VND (delta 4s)',
      confidence: 0.99, internal: true,
    },
  ],
  ragMessages: [
    {
      role: 'ai',
      text: 'Xin chào. Trợ lý tài chính đang chạy 100% offline trên thiết bị (0 bytes gửi ra ngoài). Bạn muốn kiểm tra chi tiêu, ngân sách hay so sánh tài khoản nào?',
      trace: 'SQLCipher AES-256 · ObjectBox HNSW (384d) · Ready',
    },
  ],
  sheet: null, // null | { type: 'tx', id } | { type: 'ocr' } | { type: 'voice' }
  prevBalance: 18450000,
  lastNewTxId: null,
  cardSwitching: false,
  ragThinking: false,
};

let glassPulseUntil = 0;
let splashPhase = 'idle'; // idle | frosted | clearing
let clearStart = -1;
function triggerGlassPulse() {
  glassPulseUntil = performance.now() + 200;
}

function playAppLaunchSplash(freezeAtMid = false) {
  const screen = document.querySelector('.phone-screen');
  const host = document.getElementById('splash-overlay');
  const dockWrap = document.querySelector('.dock-wrap');
  if (!host || !screen) return;

  const isLight = state.theme === 'light';
  const word = 'EdgeFin';
  splashPhase = 'frosted';
  clearStart = -1;
  screen.classList.add('splash-active');

  host.className = 'splash-overlay';
  host.innerHTML = `
    <div class="splash-core">
      <div class="splash-icon" data-glass="splash">
        <svg width="64" height="64" viewBox="0 0 128 128" fill="none">
          <path d="M24 24 H104 L94 40 H24 V24 Z" fill="${isLight ? '#141416' : '#F7F8FA'}"/>
          <path d="M24 56 H80 L72 72 H24 V56 Z" fill="${isLight ? '#141416' : '#F7F8FA'}"/>
          <path d="M24 88 H104 L94 104 H24 V88 Z" fill="${isLight ? '#141416' : '#F7F8FA'}"/>
          <circle cx="96" cy="64" r="9.5" fill="${isLight ? '#059669' : '#34D399'}"/>
        </svg>
      </div>
      <div class="splash-wordmark">
        ${word.split('').map((ch, i) => `<span class="splash-char" style="animation-delay:${110 + i * 50}ms">${ch}</span>`).join('')}
      </div>
      <div class="splash-sub">ON-DEVICE AI · 0B CLOUD</div>
    </div>`;
  markShapesDirty();

  if (freezeAtMid) return;

  // Phase 2: Begin radial frost-clearing defog (Uberdesigner lucid style) at 720ms
  setTimeout(() => {
    splashPhase = 'clearing';
    clearStart = performance.now();
  }, 720);

  // Phase 3: Dissolve splash & cascade Home UI cleanly at 1050ms
  setTimeout(() => {
    host.classList.add('exit');
    screen.classList.remove('splash-active');
    state.tab = 'home';
    state.prevBalance = 0;
    renderScreen(true);
    if (dockWrap) {
      dockWrap.classList.remove('launch-in');
      void dockWrap.offsetWidth;
      dockWrap.classList.add('launch-in');
    }
  }, 1050);
}

function animateBalance(fromVal, toVal) {
  const heroEl = document.getElementById('hero-bal-num');
  const cardEl = document.getElementById('vault-bal-num');
  const heroWrap = document.getElementById('hero-bal-wrap');
  if (!heroEl && !cardEl) return;
  if (fromVal === toVal) return;

  if (heroWrap) {
    const cls = toVal < fromVal ? 'flash-neg' : 'flash-pos';
    heroWrap.classList.add(cls);
    setTimeout(() => heroWrap.classList.remove(cls), 520);
  }

  const start = performance.now();
  const dur = 480;
  const step = (now) => {
    const p = Math.min(1, (now - start) / dur);
    const k = 1 - Math.pow(1 - p, 4); // easeOutQuart
    const cur = Math.round(fromVal + (toVal - fromVal) * k);
    if (heroEl) heroEl.textContent = (cur / 1_000_000).toFixed(2);
    if (cardEl) cardEl.textContent = fmtVnd(cur);
    if (p < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}

const fmtVnd = (n) => Math.abs(n).toLocaleString('vi-VN') + ' ₫';
const fmtShort = (n) => {
  const abs = Math.abs(n);
  const sign = n < 0 ? '-' : '';
  if (abs >= 1_000_000) return sign + (abs / 1_000_000).toFixed(2) + 'M';
  if (abs >= 1_000) return sign + Math.round(abs / 1_000) + 'k';
  return sign + abs;
};

function recalcTotal() {
  state.accounts[0].balance = state.accounts.slice(1).reduce((s, a) => s + a.balance, 0);
}

/* ============================================================================
 * 4. Render & Interactive Event Wiring
 * ============================================================================ */
let lgEngine = null;
let darkBgImg = null;
let lightBgCanvas = null;
let toastTimer = null;

function buildLightBackdrop() {
  const c = document.createElement('canvas');
  c.width = 720; c.height = 1280;
  const g = c.getContext('2d');
  // Warm porcelain paper base (Uberdesigner paper-widgets #e7e5e0 -> #f4f2ed)
  const base = g.createLinearGradient(0, 0, 720, 1280);
  base.addColorStop(0, '#f3f1ec');
  base.addColorStop(0.5, '#e7e5e0');
  base.addColorStop(1, '#dcd9d1');
  g.fillStyle = base;
  g.fillRect(0, 0, 720, 1280);

  // Sculpted diagonal sunlit silk sweeps for crisp light liquid-glass refraction
  g.save();
  g.translate(360, 640);
  g.rotate(-0.62);
  const sweep1 = g.createLinearGradient(-500, -180, 500, 180);
  sweep1.addColorStop(0, 'rgba(255,255,255,0)');
  sweep1.addColorStop(0.35, 'rgba(255,255,255,0.85)');
  sweep1.addColorStop(0.5, 'rgba(186,230,253,0.34)');
  sweep1.addColorStop(0.65, 'rgba(255,255,255,0.72)');
  sweep1.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = sweep1;
  g.fillRect(-700, -210, 1400, 420);

  const sweep2 = g.createLinearGradient(-500, 180, 500, 420);
  sweep2.addColorStop(0, 'rgba(20,20,22,0)');
  sweep2.addColorStop(0.5, 'rgba(120,113,100,0.16)');
  sweep2.addColorStop(1, 'rgba(20,20,22,0)');
  g.fillStyle = sweep2;
  g.fillRect(-700, 140, 1400, 260);
  g.restore();
  return c;
}

const v5MarkSvg = (light) => `<svg width="15" height="15" viewBox="0 0 128 128" fill="none">
  <path d="M24 24 H104 L94 40 H24 V24 Z" fill="${light ? '#141416' : '#F7F8FA'}"/>
  <path d="M24 56 H80 L72 72 H24 V56 Z" fill="${light ? '#141416' : '#F7F8FA'}"/>
  <path d="M24 88 H104 L94 104 H24 V88 Z" fill="${light ? '#141416' : '#F7F8FA'}"/>
  <circle cx="96" cy="64" r="9.5" fill="${light ? '#059669' : '#34D399'}"/>
</svg>`;

function applyTheme(theme) {
  state.theme = theme === 'light' ? 'light' : 'dark';
  document.documentElement.setAttribute('data-theme', state.theme);
  document.body.setAttribute('data-theme', state.theme);
  if (lgEngine) {
    if (state.theme === 'light') {
      if (!lightBgCanvas) lightBgCanvas = buildLightBackdrop();
      lgEngine.setBackground(lightBgCanvas);
    } else if (darkBgImg) {
      lgEngine.setBackground(darkBgImg);
    }
  }
  document.querySelectorAll('[data-set-theme]').forEach((b) => {
    b.classList.toggle('active', b.dataset.setTheme === state.theme);
  });
  const simLogo = document.getElementById('sim-v5-logo');
  if (simLogo) simLogo.innerHTML = v5MarkSvg(state.theme === 'light');
}

function showIsland(msg) {
  const scr = document.querySelector('.phone-screen');
  const isl = document.querySelector('.dynamic-island');
  const txt = document.querySelector('.island-text');
  if (!isl || !txt) return;
  txt.textContent = msg;
  isl.classList.add('active');
  if (scr) scr.classList.add('island-open');
  setTimeout(() => {
    isl.classList.remove('active');
    if (scr) scr.classList.remove('island-open');
  }, 2600);
}

function triggerNotificationSim(kind) {
  const presets = {
    vcb: {
      src: 'Vietcombank · NotificationListener',
      latency: 'Gatekeeper 11ms · SLM Q4_K_M',
      raw: 'SD TK 1029xx4417 -120,000 VND luc 14:12. ND: QR PHO THIN BO HO',
      tx: {
        merchant: 'Phở Thìn Bờ Hồ', category: 'Ăn uống', account: 'Vietcombank',
        amount: -120000, time: 'Vừa xong', icon: 'coffee', source: 'NotificationListener',
        confidence: 0.97, internal: false,
      },
      accId: 'vcb',
    },
    momo: {
      src: 'Ví MoMo · NotificationListener',
      latency: 'Gatekeeper 9ms · SLM Q4_K_M',
      raw: 'MoMo: Thanh toan thanh cong 55.000d tai The Coffee House',
      tx: {
        merchant: 'The Coffee House', category: 'Ăn uống', account: 'Ví MoMo',
        amount: -55000, time: 'Vừa xong', icon: 'coffee', source: 'NotificationListener',
        confidence: 0.98, internal: false,
      },
      accId: 'momo',
    },
    internal: {
      src: 'Auto-Reconcile · SHA-256 (120s)',
      latency: 'Internal Transfer Detected · 0đ chi tiêu',
      raw: 'VCB -2,000,000 VND & MB Bank +2,000,000 VND -> Tự gộp nội bộ',
      tx: {
        merchant: 'VCB → MB Bank', category: 'Chuyển nội bộ', account: 'Nội bộ',
        amount: 2000000, time: 'Vừa xong', icon: 'swap', source: 'Auto-Dedup SHA-256',
        confidence: 0.99, internal: true,
      },
      accId: 'internal',
    },
  };
  const p = presets[kind];
  if (!p) return;

  if (p.accId === 'internal') {
    state.accounts[1].balance -= 2000000;
    state.accounts[3].balance += 2000000;
  } else {
    const acc = state.accounts.find((a) => a.id === p.accId);
    if (acc) acc.balance += p.tx.amount;
  }
  recalcTotal();

  const newId = Date.now();
  state.lastNewTxId = newId;
  state.transactions.unshift({
    id: newId,
    ...p.tx,
    raw: p.raw,
  });

  triggerGlassPulse();
  renderScreen(false);
  showIsland('AI đã phân loại · 0B Cloud');

  const toast = document.getElementById('noti-toast');
  if (toast) {
    toast.innerHTML = `
      <div class="noti-top">
        <span class="noti-src">${p.src}</span>
        <span class="noti-meta">${p.latency}</span>
      </div>
      <div class="noti-msg">${p.raw}</div>
      <div class="noti-parsed">
        <span>${p.tx.merchant} · ${p.tx.category}</span>
        <span style="color:${p.tx.internal ? '#7dd3fc' : '#fb7185'}">${p.tx.internal ? 'Nội bộ 2.00M' : fmtShort(p.tx.amount)}</span>
      </div>`;
    toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove('show'), 4200);
  }
}

function answerOfflineRag(question) {
  const q = question.toLowerCase();
  const expenses = state.transactions.filter((t) => !t.internal && t.amount < 0);
  const totalOut = expenses.reduce((s, t) => s + Math.abs(t.amount), 0);
  const foodOut = expenses
    .filter((t) => t.category === 'Ăn uống')
    .reduce((s, t) => s + Math.abs(t.amount), 0);

  let text = '';
  let trace = '';

  if (q.includes('cà phê') || q.includes('ăn uống') || q.includes('coffee')) {
    const coffeeItems = expenses.filter(
      (t) => t.merchant.toLowerCase().includes('coffee') || t.category === 'Ăn uống'
    );
    text = `Tổng chi mục Ăn uống hiện tại là ${fmtVnd(foodOut)} (${coffeeItems.length} giao dịch, gồm ${coffeeItems.map((c) => c.merchant).join(', ')}). Chuyển khoản nội bộ đã được tự động loại trừ.`;
    trace = 'SQL: SUM(amount) WHERE cat="Ăn uống" (1.2ms) · HNSW k=4 (3.8ms) · 0B Cloud';
  } else if (q.includes('so sánh') || q.includes('vcb') || q.includes('momo')) {
    text = `Số dư hiện tại: Vietcombank còn ${fmtVnd(state.accounts[1].balance)}, Ví MoMo còn ${fmtVnd(state.accounts[2].balance)}, MB Bank còn ${fmtVnd(state.accounts[3].balance)}. Tổng tài sản cá nhân: ${fmtVnd(state.accounts[0].balance)}.`;
    trace = 'SQL: GROUP BY account_id (0.9ms) · Deterministic Ledger · 0B Cloud';
  } else if (q.includes('dự báo') || q.includes('cuối tháng')) {
    text = `Theo LightGBM ONNX (tốc độ tiêu hiện tại ${fmtVnd(totalOut)}), số dư dự kiến cuối tháng đạt khoảng ${fmtVnd(state.accounts[0].balance - 1450000)}. Mức chi an toàn mỗi ngày còn lại là 285.000 ₫/ngày.`;
    trace = 'LightGBM INT8 Forecast (6.4ms) · MAPE 8.2% · Offline Mode';
  } else if (q.includes('bất thường') || q.includes('trùng')) {
    text = state.anomalyResolved
      ? 'Không còn cảnh báo bất thường nào chưa xử lý. Hệ thống Isolation Forest vẫn đang giám sát thời gian thực.'
      : 'Phát hiện 1 giao dịch nghi vấn: Highlands Coffee (-65.000 ₫) có dấu hiệu trừ tiền lặp trong cửa sổ 10 phút (Modified Z-Score = 3.4). Bạn có thể xác nhận trong tab Phân tích.';
    trace = 'Isolation Forest ONNX (4.1ms) · Window 60d · 0B Cloud';
  } else {
    text = `Tổng chi tiêu cá nhân đã ghi nhận là ${fmtVnd(totalOut)} trên ${expenses.length} giao dịch (không tính chuyển khoản nội bộ). Tổng số dư khả dụng của 4 tài khoản là ${fmtVnd(state.accounts[0].balance)}.`;
    trace = 'Hybrid RAG: SQLCipher (1.1ms) + ObjectBox HNSW (3.5ms) · 0B Cloud';
  }

  state.ragMessages.push({ role: 'user', text: question });
  state.ragThinking = true;
  renderScreen(false);
  setTimeout(() => {
    const box = document.querySelector('.rag-msgs');
    if (box) box.scrollTop = box.scrollHeight;
  }, 20);

  setTimeout(() => {
    state.ragThinking = false;
    state.ragMessages.push({ role: 'ai', text, trace });
    renderScreen(false);
    setTimeout(() => {
      const box = document.querySelector('.rag-msgs');
      if (box) box.scrollTop = box.scrollHeight;
    }, 30);
  }, 380);
}

function renderHome(animateEntrance = false) {
  const acc = state.accounts[state.accountIdx];
  const expenses = state.transactions.filter((t) => !t.internal && t.amount < 0);
  const totalOut = expenses.reduce((s, t) => s + Math.abs(t.amount), 0);
  const ent = (d) => (animateEntrance ? `anim-enter" style="animation-delay:${d}ms` : '');

  return `
    <div class="hero-label ${ent(0)}">
      <span class="brand-lockup"><span class="brand-mark">${v5MarkSvg(state.theme === 'light')}</span><span>EdgeFin · ${state.airplaneMode ? 'Offline' : 'ZK Sync'}</span></span>
      <span class="hero-sub">${acc.name}</span>
    </div>
    <div class="hero-balance ${ent(30)}" id="hero-bal-wrap"><span id="hero-bal-num">${(acc.balance / 1_000_000).toFixed(2)}</span><span class="unit">M ₫</span></div>
    <div class="hero-delta ${ent(55)}">
      <span>Đã chi: <span class="neg">${fmtShort(-totalOut)}</span></span>
      <span>·</span>
      <span>An toàn: <span class="pos">285k/ngày</span></span>
    </div>

    <div class="vault-card-stage ${ent(80)}">
      <div class="vault-card ${state.cardSwitching ? 'switching' : ''}" id="vault-card" data-glass="card">
        <div class="vault-top">
          <div>
            <div class="vault-name">${acc.name}</div>
            <div class="vault-type">${acc.type}</div>
          </div>
          <div style="opacity:0.9">${ICONS.nfc}</div>
        </div>
        <div class="vault-mid">
          <div class="vault-amt" id="vault-bal-num">${fmtVnd(acc.balance)}</div>
          <div class="vault-hint">Chạm để đổi ví</div>
        </div>
        <div class="vault-bottom">
          <span>On-Device AI · Tier A</span>
          <span>•••• ${acc.last4}</span>
        </div>
      </div>
      <div class="vault-dots">
        ${state.accounts
          .map(
            (a, i) =>
              `<button class="vault-dot ${i === state.accountIdx ? 'active' : ''}" data-acc="${i}" aria-label="${a.name}"></button>`
          )
          .join('')}
      </div>
    </div>

    <div class="action-row ${ent(120)}">
      <button class="glass-pill" id="btn-ocr" data-glass="pill">${ICONS.scan}<span>OCR Hóa đơn</span></button>
      <button class="glass-pill" id="btn-voice" data-glass="pill">${ICONS.mic}<span>Giọng nói</span></button>
    </div>

    <div class="sec-head ${ent(150)}">
      <span class="sec-title">Giao dịch tự động gần đây</span>
      <button class="sec-action" id="btn-quick-noti">+ Test Noti</button>
    </div>

    <div class="tx-list">
      ${state.transactions
        .map(
          (t, idx) => `
        <div class="tx-item ${t.id === state.lastNewTxId ? 'is-new' : animateEntrance ? 'anim-enter' : ''}" ${animateEntrance && t.id !== state.lastNewTxId ? `style="animation-delay:${170 + idx * 45}ms"` : ''} data-tx="${t.id}">
          <div class="tx-left">
            <div class="tx-icon">${ICONS[t.icon] || ICONS.bag}</div>
            <div class="tx-info">
              <div class="tx-merchant">${t.merchant}</div>
              <div class="tx-meta">
                <span class="tx-tag ${t.internal ? 'internal' : ''}">${t.category}</span>
                <span>${t.account}</span>
              </div>
            </div>
          </div>
          <div class="tx-right">
            <div class="tx-amount ${t.internal ? 'xfer' : t.amount < 0 ? 'out' : 'in'}">
              ${t.internal ? fmtShort(t.amount) : fmtShort(t.amount)}
            </div>
            <div class="tx-time">${t.time}</div>
          </div>
        </div>`
        )
        .join('')}
    </div>
  `;
}

function renderAnalytics() {
  const expenses = state.transactions.filter((t) => !t.internal && t.amount < 0);
  const totalOut = Math.max(1, expenses.reduce((s, t) => s + Math.abs(t.amount), 0));
  const byCat = {};
  expenses.forEach((t) => {
    byCat[t.category] = (byCat[t.category] || 0) + Math.abs(t.amount);
  });
  const cats = Object.entries(byCat).sort((a, b) => b[1] - a[1]);

  return `
    <div class="hero-label anim-enter"><span>AI Module 3 · Phân tích & Dự báo</span></div>
    <div class="kpi-grid anim-enter" style="animation-delay:45ms">
      <div class="kpi-card" data-glass="pill">
        <div class="kpi-lbl">Dự báo cuối tháng</div>
        <div class="kpi-val">${((state.accounts[0].balance - 1450000) / 1e6).toFixed(2)}M</div>
        <div class="kpi-sub">LightGBM · MAPE 8.2%</div>
      </div>
      <div class="kpi-card" data-glass="pill">
        <div class="kpi-lbl">Ngân sách an toàn</div>
        <div class="kpi-val">285k</div>
        <div class="kpi-sub">Mỗi ngày còn lại</div>
      </div>
    </div>

    ${
      !state.anomalyResolved
        ? `
    <div class="anomaly-card">
      <div class="anomaly-head">
        <span>CẢNH BÁO BẤT THƯỜNG · ISOLATION FOREST</span>
        <span>Z = 3.4</span>
      </div>
      <div class="anomaly-body">
        Phát hiện chi tiêu <strong>Highlands Coffee (-65.000 ₫)</strong> có nguy cơ trừ tiền trùng trong cửa sổ 10 phút.
      </div>
      <div class="btn-row">
        <button class="btn-sm primary" id="btn-anom-ok">Xác nhận hợp lệ</button>
        <button class="btn-sm" id="btn-anom-flag">Đánh dấu kiểm tra</button>
      </div>
    </div>`
        : `
    <div class="glass-panel">
      <div style="font-size:13px;color:#6ee7b7;font-weight:600">Không có bất thường nào đang chờ xử lý</div>
      <div style="font-size:12px;color:var(--muted);margin-top:4px">Isolation Forest ONNX & Modified Z-Score 60 ngày đang chạy cục bộ.</div>
    </div>`
    }

    <div class="glass-panel" data-glass="card">
      <div class="sec-head" style="margin-bottom:14px">
        <span class="sec-title">Cơ cấu chi tiêu (loại trừ nội bộ)</span>
        <span style="font-size:12px;color:var(--muted)">${fmtVnd(totalOut)}</span>
      </div>
      ${cats
        .map(([name, val]) => {
          const pct = Math.round((val / totalOut) * 100);
          return `
        <div class="bar-row">
          <div class="bar-head">
            <span>${name}</span>
            <span style="color:var(--muted)">${fmtVnd(val)} (${pct}%)</span>
          </div>
          <div class="bar-track"><div class="bar-fill" style="width:${pct}%"></div></div>
        </div>`;
        })
        .join('')}
    </div>
  `;
}

function renderRag() {
  return `
    <div class="rag-wrap">
      <div class="hero-label" style="margin-bottom:10px">
        <span>AI Module 2 · Hybrid Offline RAG</span>
        <span class="hero-sub">0B PII</span>
      </div>
      <div class="rag-msgs">
        ${state.ragMessages
          .map(
            (m) => `
          <div class="bubble ${m.role} anim-enter">
            <div>${m.text}</div>
            ${m.trace ? `<div class="rag-trace">${m.trace}</div>` : ''}
          </div>`
          )
          .join('')}
        ${
          state.ragThinking
            ? `<div class="bubble ai anim-enter"><div class="typing-dots"><i></i><i></i><i></i></div><div class="rag-trace">Querying SQLCipher + ObjectBox HNSW...</div></div>`
            : ''
        }
      </div>
      <div class="chip-row">
        <button class="chip" data-q="Tháng này tiêu ăn uống cà phê bao nhiêu?">Chi tiêu cà phê?</button>
        <button class="chip" data-q="So sánh số dư VCB và MoMo">So sánh VCB & MoMo</button>
        <button class="chip" data-q="Dự báo cuối tháng còn bao nhiêu?">Dự báo cuối tháng</button>
        <button class="chip" data-q="Có giao dịch nào bất thường không?">Kiểm tra bất thường</button>
      </div>
      <form class="rag-input-row" id="rag-form">
        <input class="rag-input" id="rag-input" placeholder="Hỏi trợ lý tài chính offline..." autocomplete="off" />
        <button class="rag-send" type="submit" aria-label="Gửi">${ICONS.send}</button>
      </form>
    </div>
  `;
}

function renderVault() {
  return `
    <div class="hero-label" style="margin-bottom:12px">
      <span>Quyền riêng tư & On-Device AI</span>
    </div>

    <div class="glass-panel" data-glass="card">
      <div class="setting-row">
        <div>
          <div class="setting-title">Giao diện Sáng (Porcelain Glass)</div>
          <div class="setting-sub">Chuyển giữa Obsidian Dark & Porcelain Paper Light</div>
        </div>
        <button class="toggle ${state.theme === 'light' ? 'on' : ''}" id="tog-theme"></button>
      </div>
      <div class="setting-row">
        <div>
          <div class="setting-title">Chế độ Máy bay (Offline 100%)</div>
          <div class="setting-sub">0 bytes dữ liệu tài chính rời khỏi máy</div>
        </div>
        <button class="toggle ${state.airplaneMode ? 'on' : ''}" id="tog-airplane"></button>
      </div>
      <div class="setting-row">
        <div>
          <div class="setting-title">Zero-Knowledge Cloud Backup</div>
          <div class="setting-sub">Argon2id + AES-256-GCM (server chỉ giữ ciphertext)</div>
        </div>
        <button class="toggle ${state.zkSync ? 'on' : ''}" id="tog-zk"></button>
      </div>
    </div>

    <div class="glass-panel">
      <div class="sec-title" style="margin-bottom:10px">Trạng thái mô hình AI trên máy</div>
      <div class="setting-row">
        <div>
          <div class="setting-title">Stage 1 · Gatekeeper Classifier</div>
          <div class="setting-sub">ONNX INT8 · Latency 11 ms · F1 98.1%</div>
        </div>
        <span style="font-size:11px;color:var(--emerald);font-weight:600">ACTIVE</span>
      </div>
      <div class="setting-row">
        <div>
          <div class="setting-title">Stage 2 · Qwen2.5-0.5B Instruct</div>
          <div class="setting-sub">GGUF Q4_K_M + GBNF JSON · Tier A (6GB+ RAM)</div>
        </div>
        <span style="font-size:11px;color:var(--emerald);font-weight:600">LOADED</span>
      </div>
      <div class="setting-row">
        <div>
          <div class="setting-title">ObjectBox HNSW Vector DB</div>
          <div class="setting-sub">multilingual-e5-small INT8 · 0B PII split</div>
        </div>
        <span style="font-size:11px;color:var(--accent);font-weight:600">384-D</span>
      </div>
    </div>

    <div class="glass-panel">
      <div class="sec-title" style="margin-bottom:10px">Whitelist NotificationListenerService</div>
      ${Object.entries(state.whitelist)
        .map(
          ([bank, on]) => `
        <div class="setting-row">
          <div class="setting-title">${bank}</div>
          <button class="toggle ${on ? 'on' : ''}" data-bank="${bank}"></button>
        </div>`
        )
        .join('')}
    </div>
  `;
}

function renderSheet() {
  const host = document.getElementById('sheet-backdrop');
  if (!host) return;
  if (!state.sheet) {
    host.classList.remove('open');
    return;
  }

  let html = '';
  if (state.sheet.type === 'tx') {
    const t = state.transactions.find((x) => x.id === state.sheet.id);
    if (!t) return;
    const cats = ['Ăn uống', 'Di chuyển', 'Mua sắm', 'Hóa đơn', 'Giải trí', 'Chuyển nội bộ'];
    const parsedJson = JSON.stringify(
      {
        merchant: t.merchant,
        amount_vnd: t.amount,
        category: t.category,
        account: t.account,
        is_internal_transfer: t.internal,
        confidence: t.confidence,
      },
      null,
      2
    );
    html = `
      <div class="sheet-handle"></div>
      <div class="sheet-title">${t.merchant}</div>
      <div class="sheet-sub">Nguồn: ${t.source} · Nhấn chọn danh mục bên dưới để dạy lại AI cục bộ (On-Device Active Learning).</div>
      <div class="code-box">${t.raw}\n\n${parsedJson}</div>
      <div class="cat-chips">
        ${cats
          .map(
            (c) =>
              `<button class="cat-chip ${c === t.category ? 'selected' : ''}" data-setcat="${c}">${c}</button>`
          )
          .join('')}
      </div>
      <button class="sheet-cta" id="sheet-close">Đóng chi tiết</button>`;
  } else if (state.sheet.type === 'ocr') {
    html = `
      <div class="sheet-handle"></div>
      <div class="sheet-title">Quét hóa đơn Offline (ML Kit OCR)</div>
      <div class="sheet-sub">Trích xuất ảnh hóa đơn bán lẻ ngay trên thiết bị, sau đó chuyển qua Qwen2.5-0.5B chuẩn hóa JSON.</div>
      <div class="ocr-stage">
        <div class="ocr-beam"></div>
        <div>CIRCLE K QUY NHON · #04819</div>
        <div>Cà phê sữa đá .......... 22,000 VND</div>
        <div>Bánh mì ốp la .......... 25,000 VND</div>
        <div style="color:#6ee7b7;margin-top:4px;font-weight:600">TỔNG CỘNG: 47,000 VND (Tiền mặt)</div>
      </div>
      <button class="sheet-cta" id="sheet-ocr-add">Xác nhận ghi sổ (-47.000 ₫ Tiền mặt)</button>`;
  } else if (state.sheet.type === 'voice') {
    const delays = [0, 0.14, 0.28, 0.08, 0.22, 0.36, 0.12, 0.26, 0.06];
    html = `
      <div class="sheet-handle"></div>
      <div class="sheet-title">Nhập giọng nói Offline (sherpa-onnx)</div>
      <div class="sheet-sub">Mô hình zipformer-vi nhận dạng tiếng Việt không cần mạng và tự động trích xuất số tiền + danh mục.</div>
      <div class="voice-wave">
        ${delays.map((d) => `<span class="voice-bar" style="animation-delay:${d}s"></span>`).join('')}
      </div>
      <div class="code-box">Transcript: "Vừa ăn bún bò Huế hết 45 nghìn tiền mặt"\n→ {"merchant": "Bún bò Huế", "amount": -45000, "category": "Ăn uống", "account": "Tiền mặt"}</div>
      <button class="sheet-cta" id="sheet-voice-add">Lưu giao dịch (-45.000 ₫ Tiền mặt)</button>`;
  }

  host.innerHTML = `<div class="sheet">${html}</div>`;
  requestAnimationFrame(() => host.classList.add('open'));

  host.onclick = (e) => {
    if (e.target === host) {
      state.sheet = null;
      renderSheet();
    }
  };

  const closeBtn = host.querySelector('#sheet-close');
  if (closeBtn) closeBtn.onclick = () => { state.sheet = null; renderSheet(); };

  host.querySelectorAll('[data-setcat]').forEach((btn) => {
    btn.onclick = () => {
      const t = state.transactions.find((x) => x.id === state.sheet.id);
      if (t) {
        t.category = btn.dataset.setcat;
        t.internal = t.category === 'Chuyển nội bộ';
        showIsland('Đã cập nhật Active Learning');
        renderScreen();
        renderSheet();
      }
    };
  });

  const ocrBtn = host.querySelector('#sheet-ocr-add');
  if (ocrBtn) {
    ocrBtn.onclick = () => {
      state.accounts[4].balance -= 47000;
      recalcTotal();
      const nid = Date.now();
      state.lastNewTxId = nid;
      state.transactions.unshift({
        id: nid, merchant: 'Circle K Quy Nhơn', category: 'Ăn uống', account: 'Tiền mặt',
        amount: -47000, time: 'Vừa xong', icon: 'bag', source: 'OCR ML Kit',
        raw: 'OCR: CIRCLE K QUY NHON - TONG CONG 47,000 VND (Tien mat)', confidence: 0.96, internal: false,
      });
      state.sheet = null;
      triggerGlassPulse();
      renderSheet();
      renderScreen(false);
      showIsland('OCR đã ghi -47k Tiền mặt');
    };
  }

  const voiceBtn = host.querySelector('#sheet-voice-add');
  if (voiceBtn) {
    voiceBtn.onclick = () => {
      state.accounts[4].balance -= 45000;
      recalcTotal();
      const nid = Date.now();
      state.lastNewTxId = nid;
      state.transactions.unshift({
        id: nid, merchant: 'Bún bò Huế', category: 'Ăn uống', account: 'Tiền mặt',
        amount: -45000, time: 'Vừa xong', icon: 'coffee', source: 'sherpa-onnx Voice',
        raw: 'Voice: "Vừa ăn bún bò Huế hết 45 nghìn tiền mặt"', confidence: 0.95, internal: false,
      });
      state.sheet = null;
      triggerGlassPulse();
      renderSheet();
      renderScreen(false);
      showIsland('Voice đã ghi -45k Tiền mặt');
    };
  }
}

function bindScreenEvents() {
  // Vault Card 3D tilt + click cycle
  const card = document.getElementById('vault-card');
  if (card) {
    card.onmousemove = (e) => {
      const r = card.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width;
      const py = (e.clientY - r.top) / r.height;
      const rx = (0.5 - py) * 14;
      const ry = (px - 0.5) * 16;
      card.style.transform = `rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg)`;
      card.style.setProperty('--mx', `${(px * 100).toFixed(1)}%`);
      card.style.setProperty('--my', `${(py * 100).toFixed(1)}%`);
    };
    card.onmouseleave = () => {
      card.style.transform = 'rotateX(0deg) rotateY(0deg)';
    };
    card.onclick = () => {
      state.accountIdx = (state.accountIdx + 1) % state.accounts.length;
      state.cardSwitching = true;
      triggerGlassPulse();
      renderScreen(false);
      state.cardSwitching = false;
    };
  }

  document.querySelectorAll('.vault-dot').forEach((d) => {
    d.onclick = () => {
      state.accountIdx = Number(d.dataset.acc);
      state.cardSwitching = true;
      triggerGlassPulse();
      renderScreen(false);
      state.cardSwitching = false;
    };
  });

  const btnOcr = document.getElementById('btn-ocr');
  if (btnOcr) btnOcr.onclick = () => { triggerGlassPulse(); state.sheet = { type: 'ocr' }; renderSheet(); };

  const btnVoice = document.getElementById('btn-voice');
  if (btnVoice) btnVoice.onclick = () => { triggerGlassPulse(); state.sheet = { type: 'voice' }; renderSheet(); };

  const btnNoti = document.getElementById('btn-quick-noti');
  if (btnNoti) btnNoti.onclick = () => triggerNotificationSim('vcb');

  document.querySelectorAll('.tx-item').forEach((el) => {
    el.onclick = () => {
      state.sheet = { type: 'tx', id: Number(el.dataset.tx) };
      renderSheet();
    };
  });

  const anomOk = document.getElementById('btn-anom-ok');
  if (anomOk) anomOk.onclick = () => { state.anomalyResolved = true; showIsland('Đã xác nhận giao dịch'); renderScreen(); };
  const anomFlag = document.getElementById('btn-anom-flag');
  if (anomFlag) anomFlag.onclick = () => { state.anomalyResolved = true; showIsland('Đã lưu vào mục kiểm tra'); renderScreen(); };

  document.querySelectorAll('.chip[data-q]').forEach((c) => {
    c.onclick = () => answerOfflineRag(c.dataset.q);
  });
  const ragForm = document.getElementById('rag-form');
  if (ragForm) {
    ragForm.onsubmit = (e) => {
      e.preventDefault();
      const inp = document.getElementById('rag-input');
      if (inp && inp.value.trim()) {
        answerOfflineRag(inp.value.trim());
        inp.value = '';
      }
    };
  }

  const togTheme = document.getElementById('tog-theme');
  if (togTheme) togTheme.onclick = () => { applyTheme(state.theme === 'light' ? 'dark' : 'light'); renderScreen(false); };
  const togAir = document.getElementById('tog-airplane');
  if (togAir) togAir.onclick = () => { state.airplaneMode = !state.airplaneMode; renderScreen(); };
  const togZk = document.getElementById('tog-zk');
  if (togZk) togZk.onclick = () => { state.zkSync = !state.zkSync; showIsland(state.zkSync ? 'Bật ZK Sync (AES-256-GCM)' : 'Chế độ Offline cục bộ'); renderScreen(); };
  document.querySelectorAll('[data-bank]').forEach((b) => {
    b.onclick = () => {
      const k = b.dataset.bank;
      state.whitelist[k] = !state.whitelist[k];
      renderScreen();
    };
  });
}

let cachedShapes = [];
let shapesDirty = true;
function markShapesDirty() { shapesDirty = true; }

function collectGlassShapes() {
  const screen = document.querySelector('.phone-screen');
  if (!screen) return [];
  const sr = screen.getBoundingClientRect();
  const scale = sr.width / 428;
  const shapes = [];

  const isSplash = screen.classList.contains('splash-active');
  const selector = isSplash ? '[data-glass="splash"]' : '[data-glass]:not([data-glass="splash"])';
  screen.querySelectorAll(selector).forEach((el) => {
    const r = el.getBoundingClientRect();
    if (r.width <= 0 || r.height <= 0) return;
    const kind = el.dataset.glass;
    const x = (r.left - sr.left) / scale;
    const y = (r.top - sr.top) / scale;
    const w = r.width / scale;
    const h = r.height / scale;
    if (y + h < 0 || y > 912) return;
    shapes.push({
      x, y, w, h,
      r: kind === 'card' ? 36 : kind === 'dock' ? 33 : kind === 'splash' ? 32 : 28,
      blur: kind === 'card' ? 0.8 : 0.88,
      tint: kind === 'card' ? 0.2 : 0.24,
      mag: 0.045,
      lift: kind === 'card' || kind === 'splash' ? 0.05 : 0.04,
      bev: kind === 'card' ? 34 : kind === 'splash' ? 28 : 24,
      bend: kind === 'card' ? 66 : kind === 'splash' ? 56 : 48,
    });
  });
  return shapes;
}

function renderScreen(animateEntrance = true) {
  const body = document.getElementById('screen-body');
  if (!body) return;
  const targetBal = state.accounts[state.accountIdx].balance;
  const prevBal = state.prevBalance;

  if (state.tab === 'home') body.innerHTML = renderHome(animateEntrance);
  else if (state.tab === 'analytics') body.innerHTML = renderAnalytics();
  else if (state.tab === 'rag') body.innerHTML = renderRag();
  else body.innerHTML = renderVault();

  if (state.tab === 'home' && prevBal !== targetBal) {
    animateBalance(prevBal, targetBal);
  }
  state.prevBalance = targetBal;

  // Update offline pill
  const pill = document.getElementById('offline-pill');
  if (pill) {
    pill.className = `offline-pill ${state.airplaneMode ? '' : 'synced'}`;
    pill.innerHTML = `<span class="dot"></span><span>${state.airplaneMode ? '0B Cloud' : 'ZK Sync'}</span>`;
  }

  // Slide dock indicator smoothly to active tab
  const tabs = ['home', 'analytics', 'rag', 'vault'];
  const idx = Math.max(0, tabs.indexOf(state.tab));
  const ind = document.getElementById('dock-indicator');
  if (ind) ind.style.transform = `translateX(${idx * 100}%)`;

  document.querySelectorAll('.dock-btn').forEach((b) => {
    b.classList.toggle('active', b.dataset.tab === state.tab);
  });

  bindScreenEvents();
  markShapesDirty();
  setTimeout(markShapesDirty, 400);
}

function fitPhone() {
  const wrap = document.querySelector('.phone-wrap');
  if (!wrap) return;
  const maxH = window.innerHeight - 36;
  const maxW = window.innerWidth - (window.innerWidth > 900 ? 370 : 32);
  const s = Math.min(1, maxH / 940, maxW / 456);
  wrap.style.transform = `scale(${s.toFixed(4)})`;
}

function mountApp() {
  const root = document.getElementById('app');
  root.innerHTML = `
    <div class="phone-wrap">
      <div class="phone-bezel">
        <div class="phone-inner">
          <div class="phone-screen">
            <canvas class="lg-canvas" id="lg-canvas"></canvas>
            <div class="dynamic-island"><span class="island-dot"></span><span class="island-text"></span></div>
            <div class="noti-toast" id="noti-toast"></div>

            <div class="status-bar">
              <span>9:41</span>
              <div class="status-right">
                <button class="offline-pill" id="offline-pill"><span class="dot"></span><span>0B Cloud</span></button>
              </div>
            </div>

            <div class="screen-body" id="screen-body"></div>

            <div class="dock-wrap">
              <nav class="dock" data-glass="dock" aria-label="Điều hướng chính">
                <div class="dock-indicator" id="dock-indicator"></div>
                <button class="dock-btn active" data-tab="home">${ICONS.home}<span>Tổng quan</span></button>
                <button class="dock-btn" data-tab="analytics">${ICONS.chart}<span>Phân tích</span></button>
                <button class="dock-btn" data-tab="rag">${ICONS.spark}<span>Trợ lý AI</span></button>
                <button class="dock-btn" data-tab="vault">${ICONS.shield}<span>Bảo mật</span></button>
              </nav>
            </div>

            <div class="sheet-backdrop" id="sheet-backdrop"></div>
            <div class="splash-overlay exit" id="splash-overlay"></div>
          </div>
        </div>
      </div>
    </div>

    <aside class="sim-panel">
      <span class="sim-badge"><span id="sim-v5-logo" style="display:inline-flex">${v5MarkSvg(false)}</span><span>EdgeFin · V5 Logo · Liquid-Glass</span></span>
      <h1 class="sim-h1">Thử nghiệm UI/UX Dark & Light</h1>
      <p class="sim-desc">
        Chuyển nhanh giữa Obsidian Dark và Porcelain Light (bảng màu paper-widgets của Uberdesigner) ngay trên cùng một bộ WebGL shader kính lỏng.
      </p>
      <div class="sim-group">
        <div class="sim-lbl">Chế độ giao diện (All Screens)</div>
        <div class="theme-seg">
          <button class="active" data-set-theme="dark">Obsidian Dark</button>
          <button data-set-theme="light">Porcelain Light</button>
        </div>
      </div>
      <div class="sim-group">
        <div class="sim-lbl">Hiệu ứng mở App (Launch Splash)</div>
        <button class="sim-btn" id="sim-splash">
          <strong>Phát lại Splash mở App (V5 + Sóng Kính)</strong>
          <span>Icon V5 → Focus Reveal → Sóng WebGL → Load từng khối UI</span>
        </button>
      </div>
      <div class="sim-group">
        <div class="sim-lbl">Giả lập NotificationListenerService</div>
        <button class="sim-btn" id="sim-vcb">
          <strong>Bắn thông báo Vietcombank (-120k)</strong>
          <span>QR Phở Thìn → Gatekeeper INT8 → Qwen2.5 JSON</span>
        </button>
        <button class="sim-btn" id="sim-momo">
          <strong>Bắn thông báo Ví MoMo (-55k)</strong>
          <span>The Coffee House → tự phân loại Ăn uống</span>
        </button>
        <button class="sim-btn" id="sim-int">
          <strong>Giả lập chuyển khoản nội bộ (2.00M)</strong>
          <span>VCB → MB Bank → SHA-256 tự gộp, không tính chi tiêu</span>
        </button>
      </div>
    </aside>
  `;

  document.querySelectorAll('.dock-btn').forEach((b) => {
    b.onclick = () => {
      if (state.tab === b.dataset.tab) return;
      state.tab = b.dataset.tab;
      triggerGlassPulse();
      renderScreen(true);
    };
  });

  document.getElementById('offline-pill').onclick = () => {
    state.airplaneMode = !state.airplaneMode;
    showIsland(state.airplaneMode ? 'Chế độ Offline 100%' : 'Bật Zero-Knowledge Sync');
    renderScreen();
  };

  document.querySelectorAll('[data-set-theme]').forEach((b) => {
    b.onclick = () => {
      applyTheme(b.dataset.setTheme);
      triggerGlassPulse();
      renderScreen(false);
    };
  });

  document.getElementById('sim-splash').onclick = () => playAppLaunchSplash(false);
  document.getElementById('sim-vcb').onclick = () => triggerNotificationSim('vcb');
  document.getElementById('sim-momo').onclick = () => triggerNotificationSim('momo');
  document.getElementById('sim-int').onclick = () => triggerNotificationSim('internal');

  // Support ?tab=analytics|rag|vault and ?theme=light|dark for direct testing
  const params = new URLSearchParams(location.search);
  const tabParam = params.get('tab');
  if (['home', 'analytics', 'rag', 'vault'].includes(tabParam)) {
    state.tab = tabParam;
  }
  const themeParam = params.get('theme');
  if (themeParam === 'light' || themeParam === 'dark') {
    state.theme = themeParam;
  }

  applyTheme(state.theme);
  renderScreen();
  fitPhone();
  window.addEventListener('resize', () => { fitPhone(); markShapesDirty(); });
  const bodyScroll = document.getElementById('screen-body');
  if (bodyScroll) bodyScroll.addEventListener('scroll', markShapesDirty, { passive: true });

  const splashParam = params.get('splash');
  if (splashParam === 'mid') {
    playAppLaunchSplash(true);
  } else if (!tabParam && splashParam !== '0') {
    playAppLaunchSplash(false);
  }

  // Initialize WebGL Liquid-Glass backdrop & gentle breathing light
  const cv = document.getElementById('lg-canvas');
  lgEngine = createLiquidGlass(cv, 428, 912);
  const bg = new Image();
  bg.onload = () => {
    darkBgImg = bg;
    if (!lgEngine) return;
    applyTheme(state.theme);
    const start = performance.now();
    const tick = (now) => {
      const t = (now - start) / 1000;
      let wave = [214, 410, 0, 0];
      if (splashPhase === 'frosted') {
        wave = [214, 410, -120, 1.0];
      } else if (splashPhase === 'clearing' && clearStart > 0) {
        const wt = (now - clearStart) / 760;
        if (wt >= 0 && wt <= 1) {
          const eased = 1 - Math.pow(1 - wt, 3);
          wave = [214, 410, -120 + eased * 1050, 1.0 - wt * 0.2];
        } else if (wt > 1) {
          splashPhase = 'idle';
          clearStart = -1;
        }
      }
      if (shapesDirty) {
        cachedShapes = collectGlassShapes();
        shapesDirty = false;
      }
      const pulse = Math.max(0, (glassPulseUntil - now) / 200);
      lgEngine.draw(cachedShapes, Math.sin(t * 0.55) * 9, Math.cos(t * 0.45) * 7 - 6, state.theme === 'light', wave, pulse);
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  };
  bg.src = 'assets/background.jpg';
}

mountApp();
