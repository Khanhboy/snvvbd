(() => {
'use strict';

/* ===== Nội dung: sửa tại đây ===== */
const CONFIG = {
  name: 'Bích Diệp',
  music: 'music.mp3',
  photos: [], // dán đường dẫn ảnh vào đây, ví dụ 'anh1.jpg'. Để trống sẽ dùng ảnh mẫu, hoặc bấm nút "Ảnh" để chọn ảnh từ máy.
  letter: [
    'Hôm nay là ngày đặc biệt nhất: em chính thức lớn thêm một tuổi rồi!',
    'Chúc Mừng Sinh Nhật Vui Vẻ Cô Gái Nhỏ',
    'Mong những ngày phía trước sẽ nhẹ nhàng với em và những điều e mong muốn sẽ thực hiện được trong năm tới',
    'A hi vọng mình sẽ được tiếp đón những lần sinh nhật những năm thiếp theo cùng e',
    'chúc e luôn xinh đẹp và vui vẻ ',
    'Cảm ơn em đã đến bên anh. Yêu em .'
  ],
  sign: 'Happy Birthday, Bích Diệp ♥',
  wishes: ['Chúc em mọi điều như ý','Mong em luôn hạnh phúc','Tuổi mới luôn xinh đẹp','Chúc em sinh nhật thật vui','Em luôn được yêu thương','Mọi điều tốt đẹp sẽ đến','Tuổi mới thật nhiều niềm vui','Mong em luôn bình an','Yêu em nhiều lắm','Happy Birthday']
};
if (window.__GIFT_CFG__) {
  if (Array.isArray(window.__GIFT_CFG__.photos)) CONFIG.photos = window.__GIFT_CFG__.photos;
  if (window.__GIFT_CFG__.music) CONFIG.music = window.__GIFT_CFG__.music;
}
const SNAP_HEAD = document.head.cloneNode(true);
const SNAP_BODY = document.body.cloneNode(true);

const $ = id => document.getElementById(id);
const sleep = ms => new Promise(r => setTimeout(r, ms));
const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
const IS_TOUCH = matchMedia('(pointer: coarse)').matches;
const rand = (a, b) => a + Math.random() * (b - a);
$('fwSub').textContent = IS_TOUCH ? 'Chạm màn hình để bắn pháo hoa ♥' : 'Nhấp chuột bất kỳ đâu để bắn pháo hoa ♥';

/* ===== Cài tên ===== */
function splitLetters(el, txt) {
  el.textContent = ''; el.setAttribute('aria-label', txt);
  [...txt].forEach((ch, i) => { const sp = document.createElement('span'); sp.className = 'l'; sp.setAttribute('aria-hidden', 'true'); sp.style.setProperty('--k', i); sp.textContent = ch; el.appendChild(sp); });
}
splitLetters($('introName'), CONFIG.name);
$('gtitle').textContent = CONFIG.name;
$('fname').textContent = CONFIG.name;
$('coverName').textContent = 'for ' + CONFIG.name;
document.title = CONFIG.name;

/* ===== Canvas, kích thước ===== */
const rain = $('rain'), rc = rain.getContext('2d');
const fx = $('fx'), fc = fx.getContext('2d');
let W = innerWidth, H = innerHeight, DPR = 1;
const ptr = { x: -999, y: -999, on: false };
let beat = 0, lvl = 0, letterWords = 0, mosaicOn = false;

/* ===== Mưa chữ ===== */
const RAIN_CHARS = 'HAPPYBIRTHDAY♥✦';
let cell = 16, gw = 0, gh = 0, bri, chr, heads, speeds;
function initRain() {
  cell = W < 520 ? 15 : 18;
  gw = Math.ceil(W / cell); gh = Math.ceil(H / cell);
  bri = new Float32Array(gw * gh);
  chr = new Uint8Array(gw * gh);
  heads = new Float32Array(gw); speeds = new Float32Array(gw);
  for (let x = 0; x < gw; x++) { heads[x] = rand(-gh * 0.4, gh); speeds[x] = rand(5.2, 13); }
}
function drawRain(dt) {
  const k = (RM ? 0.4 : 1) * (1 + lvl * 0.8);
  for (let x = 0; x < gw; x++) {
    const prev = Math.floor(heads[x]);
    heads[x] += speeds[x] * dt * k;
    const cur = Math.floor(heads[x]);
    for (let r = prev + 1; r <= cur; r++) {
      if (r >= 0 && r < gh) { const i = r * gw + x; bri[i] = 1; chr[i] = (Math.random() * RAIN_CHARS.length) | 0; }
    }
    if (heads[x] > gh + 12) { heads[x] = rand(-14, -1); speeds[x] = rand(5.2, 13); }
  }
  if (ptr.on) {
    const pcx = Math.floor(ptr.x / cell), pcy = Math.floor(ptr.y / cell);
    for (let dy = -4; dy <= 4; dy++) for (let dx = -4; dx <= 4; dx++) {
      if (dx * dx + dy * dy > 18 || Math.random() > 0.3) continue;
      const cx = pcx + dx, cy = pcy + dy;
      if (cx < 0 || cy < 0 || cx >= gw || cy >= gh) continue;
      const i = cy * gw + cx; bri[i] = 1; chr[i] = (Math.random() * RAIN_CHARS.length) | 0;
    }
  }
  const decay = Math.exp(-dt * 1.7);
  rc.clearRect(0, 0, W, H);
  rc.font = `700 ${cell - 3}px "Be Vietnam Pro", ui-monospace, monospace`;
  rc.textAlign = 'center';
  let style = '';
  for (let i = 0, n = bri.length; i < n; i++) {
    let b = bri[i];
    if (b < 0.035) continue;
    const r = (i / gw) | 0, x = i - r * gw;
    const s = b > 0.94 ? '#ffe6a7' : b > 0.86 ? '#ffd3e1' : '#ff4f87';
    if (s !== style) { rc.fillStyle = s; style = s; }
    rc.globalAlpha = Math.min(1, b * (0.8 + beat * 0.35));
    rc.fillText(RAIN_CHARS[chr[i]], x * cell + cell / 2, (r + 1) * cell - 3);
    bri[i] = b * decay;
  }
  rc.globalAlpha = 1;
}

/* ===== Hệ hạt ===== */
let N = 0, px, py, vx, vy, tx, ty, act, heartBase;
let fxMode = 'flat', dot = 3, dotTarget = 3, T = 0, heartR = 60, heartCx = 0, heartCy = 0;
const PAL = ['#ff4f87', '#ff2e63', '#ff85ad', '#ffd27a', '#ff6495'];
const HPAL = ['#e83a6f', '#ff5989', '#ff8fb3', '#ffd27a', '#fff0f6'];
function makeTextSprite(col) {
  const c = document.createElement('canvas'); c.width = 16; c.height = 16;
  const x = c.getContext('2d'), g = x.createRadialGradient(8, 8, 0, 8, 8, 8);
  g.addColorStop(0, col); g.addColorStop(0.58, col + 'cc'); g.addColorStop(1, 'transparent');
  x.fillStyle = g; x.fillRect(0, 0, 16, 16);
  return c;
}
function makeGlowSprite(col) {
  const c = document.createElement('canvas'); c.width = 24; c.height = 24;
  const x = c.getContext('2d'), g = x.createRadialGradient(12, 12, 0, 12, 12, 12);
  g.addColorStop(0, '#ffe8f2'); g.addColorStop(0.28, col); g.addColorStop(0.62, col + '44'); g.addColorStop(1, 'transparent');
  x.fillStyle = g; x.fillRect(0, 0, 24, 24);
  return c;
}
const GLOW_FLAT = PAL.map(makeTextSprite);
const GLOW_HEART = HPAL.map(makeGlowSprite);

function initParticles() {
  const n = W < 600 ? 1800 : 2800;
  if (n === N && px) { for (let i = 0; i < N; i++) { px[i] = Math.min(px[i], W); py[i] = Math.min(py[i], H); } return; }
  N = n;
  px = new Float32Array(N); py = new Float32Array(N); vx = new Float32Array(N); vy = new Float32Array(N);
  tx = new Float32Array(N); ty = new Float32Array(N); act = new Float32Array(N);
  for (let i = 0; i < N; i++) { px[i] = tx[i] = rand(0, W); py[i] = ty[i] = rand(0, H); }
  heartBase = new Float32Array(N * 3);
  const ringStart = Math.floor(N * 0.91);
  for (let i = 0; i < N; i++) {
    if (i >= ringStart) {
      const a = ((i - ringStart) / (N - ringStart)) * 6.2832;
      const rad = rand(1.48, 1.66);
      heartBase[i * 3] = Math.cos(a) * rad;
      heartBase[i * 3 + 1] = Math.sin(a) * rad * 0.24 + rand(-0.04, 0.04);
      heartBase[i * 3 + 2] = Math.sin(a) * rad;
      continue;
    }
    let x, y;
    do { x = rand(-1.25, 1.25); y = rand(-1.25, 1.25); } while (Math.pow(x * x + y * y - 1, 3) - x * x * y * y * y > 0);
    const z = rand(-1, 1) * 0.6 * Math.sqrt(Math.max(0, 1 - (x * x + y * y) * 0.45));
    heartBase[i * 3] = x + rand(-.025, .025);
    heartBase[i * 3 + 1] = -(y - 0.12) + rand(-.025, .025);
    heartBase[i * 3 + 2] = z;
  }
}
function retarget(pts, g) {
  fxMode = 'flat';
  const a = pts.slice();
  for (let i = a.length - 1; i > 0; i--) { const j = (Math.random() * (i + 1)) | 0; const t = a[i]; a[i] = a[j]; a[j] = t; }
  for (let i = 0; i < N; i++) {
    const dup = i >= a.length, p = a[dup ? (Math.random() * a.length) | 0 : i] || { x: W / 2, y: H / 2 };
    tx[i] = p.x + (dup ? rand(-g, g) * 0.45 : 0);
    ty[i] = p.y + (dup ? rand(-g, g) * 0.45 : 0);
    act[i] = T + rand(0, 0.45);
  }
  dotTarget = g * 0.85;
}
function stepFx(dt) {
  T += dt;
  dot += (dotTarget - dot) * (1 - Math.exp(-dt * 6));
  const heart = fxMode === 'heart';
  let ca = 1, sa = 0, pulse = 1;
  if (heart) {
    const a = RM ? 0.5 : T * 0.65; ca = Math.cos(a); sa = Math.sin(a);
    pulse = RM ? 1 : 1 + 0.035 * Math.pow(Math.max(0, Math.sin(T * 3.1)), 4) + beat * 0.13;
  }
  const k = heart ? 82 : 34, d = heart ? 13 : 8.5;
  const ringStart = Math.floor(N * 0.91);
  for (let i = 0; i < N; i++) {
    if (heart) {
      const bx = heartBase[i * 3], by = heartBase[i * 3 + 1], bz = heartBase[i * 3 + 2];
      const isRing = i >= ringStart;
      const xr = bx * ca + bz * sa, zr = -bx * sa + bz * ca;
      const s = heartR * (isRing ? 1 + beat * 0.06 : pulse) * (1 + zr * 0.14);
      tx[i] = heartCx + xr * s;
      ty[i] = heartCy + (isRing ? by * s + xr * s * 0.22 + heartR * 0.18 : by * s);
    }
    if (T < act[i]) { px[i] += vx[i] * dt; py[i] += vy[i] * dt; continue; }
    vx[i] += ((tx[i] - px[i]) * k - vx[i] * d) * dt;
    vy[i] += ((ty[i] - py[i]) * k - vy[i] * d) * dt;
    if (ptr.on) {
      const ddx = px[i] - ptr.x, ddy = py[i] - ptr.y, d2 = ddx * ddx + ddy * ddy;
      if (d2 < 11000 && d2 > 0.5) { const dd = Math.sqrt(d2), f = (1 - dd / 105) * (1 - dd / 105) * 3600 * dt; vx[i] += ddx / dd * f; vy[i] += ddy / dd * f; }
    }
    px[i] += vx[i] * dt; py[i] += vy[i] * dt;
  }
  fc.clearRect(0, 0, W, H);
  if (heart) {
    fc.globalCompositeOperation = 'lighter';
    if (heartR > 10) {
      const haloR = heartR * (1.52 + beat * 0.16 + lvl * 0.12);
      const hg = fc.createRadialGradient(heartCx, heartCy, heartR * 0.25, heartCx, heartCy, haloR);
      hg.addColorStop(0, 'rgba(255,79,135,.15)');
      hg.addColorStop(0.55, 'rgba(255,140,185,.07)');
      hg.addColorStop(1, 'transparent');
      fc.fillStyle = hg;
      fc.beginPath(); fc.arc(heartCx, heartCy, haloR, 0, 6.2832); fc.fill();
      fc.strokeStyle = `rgba(255,210,150,${(0.14 + beat * 0.24).toFixed(3)})`;
      fc.lineWidth = 1.4;
      fc.beginPath(); fc.arc(heartCx, heartCy, heartR * (1.28 + beat * 0.1), 0, 6.2832); fc.stroke();
    }
    const baseR = (dot + beat * 1.25) * 1.32;
    for (let i = 0; i < N; i++) {
      const r = i >= ringStart ? baseR * 0.92 : baseR;
      fc.drawImage(GLOW_HEART[i % 5], px[i] - r, py[i] - r, r * 2, r * 2);
    }
    fc.globalCompositeOperation = 'source-over';
  } else {
    fc.globalCompositeOperation = 'source-over';
    const r = Math.max(1.5, dot * 0.78);
    for (let i = 0; i < N; i++) {
      fc.drawImage(GLOW_FLAT[i % 5], px[i] - r, py[i] - r, r * 2, r * 2);
    }
  }
}

/* ===== Chữ thành điểm ===== */
const off = document.createElement('canvas');
const oc = off.getContext('2d', { willReadFrequently: true });
function heartShape(c, x, y, w) {
  const h = w * 0.9;
  c.beginPath(); c.moveTo(x, y + h * 0.45);
  c.bezierCurveTo(x - w * 0.75, y - h * 0.02, x - w * 0.5, y - h * 0.6, x, y - h * 0.2);
  c.bezierCurveTo(x + w * 0.5, y - h * 0.6, x + w * 0.75, y - h * 0.02, x, y + h * 0.45);
  c.fill();
}
function textPoints(lines, opt = {}) {
  const { heartLast = false, scale = 1, cy = 0.46 } = opt;
  off.width = Math.ceil(W); off.height = Math.ceil(H);
  oc.clearRect(0, 0, W, H); oc.fillStyle = '#fff'; oc.textBaseline = 'middle'; oc.textAlign = 'center';
  let fs = Math.min(W * 0.22, H * 0.16) * scale;
  const font = s => `900 ${s}px "Be Vietnam Pro", system-ui, sans-serif`;
  const lastExtra = () => (heartLast ? fs * 1.05 : 0);
  const widest = () => { oc.font = font(fs); return Math.max(...lines.map((l, i) => oc.measureText(l).width + (i === lines.length - 1 ? lastExtra() : 0))); };
  while (widest() > W * 0.84 && fs > 12) fs -= 2;
  oc.font = font(fs);
  const lh = fs * 1.2, y0 = H * cy - (lines.length - 1) * lh / 2;
  lines.forEach((l, i) => {
    const y = y0 + i * lh;
    if (heartLast && i === lines.length - 1) {
      const tw = oc.measureText(l).width, hw = fs * 0.85, gap = fs * 0.22, sx = W / 2 - (tw + gap + hw) / 2;
      oc.textAlign = 'left'; oc.fillText(l, sx, y); oc.textAlign = 'center';
      heartShape(oc, sx + tw + gap + hw / 2, y, hw);
    } else oc.fillText(l, W / 2, y);
  });
  const data = oc.getImageData(0, 0, off.width, off.height).data;
  let g = 3, pts = [];
  for (; g <= 9; g++) {
    pts = [];
    for (let y = g >> 1; y < H; y += g) for (let x = g >> 1; x < W; x += g) {
      if (data[((y | 0) * off.width + (x | 0)) * 4 + 3] > 128) pts.push({ x, y });
    }
    if (pts.length <= N) break;
  }
  return { pts, g };
}
let relayout = null;
function showText(lines, opt) { relayout = () => { const r = textPoints(lines, opt); retarget(r.pts, r.g); }; relayout(); }

/* ===== Ảnh ===== */
let usingSample = true, photos = [];
function samplePhotos(n) {
  const pal = [['#ffd6e0', '#ff9eb8'], ['#ffe3d1', '#ffb08f'], ['#e8d9ff', '#b9a0ff'], ['#fff0c9', '#ffc77a'], ['#d6f0ff', '#8fcdf0'], ['#ffd9ef', '#f48fc7'], ['#e2f5d8', '#9dd68a'], ['#ffe0e0', '#f08a8a']];
  return Array.from({ length: n }, (_, i) => {
    const c = document.createElement('canvas'); c.width = 360; c.height = 480;
    const x = c.getContext('2d'), p = pal[i % pal.length];
    const g = x.createLinearGradient(0, 0, 360, 480); g.addColorStop(0, p[0]); g.addColorStop(1, p[1]);
    x.fillStyle = g; x.fillRect(0, 0, 360, 480);
    for (let b = 0; b < 5; b++) {
      const r = x.createRadialGradient(rand(0, 360), rand(0, 480), 0, rand(0, 360), rand(0, 480), rand(90, 190));
      r.addColorStop(0, 'rgba(255,255,255,.5)'); r.addColorStop(1, 'rgba(255,255,255,0)');
      x.fillStyle = r; x.fillRect(0, 0, 360, 480);
    }
    x.fillStyle = 'rgba(255,255,255,.62)'; heartShape(x, 180, 232, 190);
    x.fillStyle = 'rgba(255,255,255,.5)';
    for (let h = 0; h < 7; h++) heartShape(x, rand(30, 330), rand(30, 450), rand(14, 34));
    return c.toDataURL('image/jpeg', 0.84);
  });
}
const ph = i => photos[i % photos.length];
function setPhotos(list, sample) { photos = list; usingSample = sample; renderPhotos(); }

/* ===== Thư, carousel ===== */
const rail = $('rail');
let cards = [], railRaf = 0, lbIndex = 0, autoTimer = 0;
function openLightbox(idx) {
  const total = photos.length || cards.length;
  if (!total) return;
  lbIndex = ((idx % total) + total) % total;
  $('lbImg').src = ph(lbIndex);
  $('lbCap').textContent = CONFIG.wishes[lbIndex % CONFIG.wishes.length] + ' ♥';
  $('lightbox').hidden = false;
  stopAutoPlay();
}
function stopAutoPlay() {
  if (autoTimer) { clearInterval(autoTimer); autoTimer = 0; }
  $('autoPlay').classList.remove('on');
  $('autoPlay').setAttribute('aria-pressed', 'false');
  $('autoPlay').textContent = '▶ Tự chạy';
}
function toggleAutoPlay() {
  if (autoTimer) { stopAutoPlay(); return; }
  $('autoPlay').classList.add('on');
  $('autoPlay').setAttribute('aria-pressed', 'true');
  $('autoPlay').textContent = '❚❚ Tạm dừng';
  autoTimer = setInterval(() => {
    if (!$('gallery').classList.contains('on')) { stopAutoPlay(); return; }
    const active = cards.findIndex(c => c.classList.contains('active'));
    if (active >= cards.length - 1) rail.scrollTo({ left: 0, behavior: 'smooth' });
    else stepRail(1);
  }, 2600);
}
function renderPhotos() {
  [$('lp0'), $('lp1'), $('lp2')].forEach((im, i) => {
    im.src = ph(i);
    im.parentElement.onclick = e => { e.stopPropagation(); openLightbox(i); };
  });
  const lt = $('ltext'); lt.textContent = ''; let wk = 0;
  const addP = (t, cls) => {
    const p = document.createElement('p'); if (cls) p.className = cls;
    const ws = t.split(' ');
    ws.forEach((w, i) => { const sp = document.createElement('span'); sp.className = 'w'; sp.style.setProperty('--k', wk++); sp.textContent = w; p.appendChild(sp); if (i < ws.length - 1) p.appendChild(document.createTextNode(' ')); });
    lt.appendChild(p);
  };
  CONFIG.letter.forEach(t => addP(t)); addP(CONFIG.sign, 'sign'); letterWords = wk;

  rail.textContent = ''; cards = [];
  const n = usingSample ? 8 : Math.max(3, Math.min(photos.length, 20));
  for (let i = 0; i < n; i++) {
    const f = document.createElement('figure'); f.className = 'pc';
    f.innerHTML = '<div class="ph"><img alt="" draggable="false"></div><figcaption>For You</figcaption><small>Happy Birthday</small>';
    f._img = f.querySelector('img'); f._img.src = ph(i);
    f.onclick = () => {
      if (f.classList.contains('active')) openLightbox(i);
      else rail.scrollTo({ left: f._cx - rail.clientWidth / 2, behavior: 'smooth' });
    };
    rail.appendChild(f); cards.push(f);
  }
  const dots = $('dots'); dots.textContent = ''; cards.forEach(() => dots.appendChild(document.createElement('i')));
  $('tip').textContent = IS_TOUCH ? 'Vuốt sang để xem · Chạm ảnh để phóng to' : 'Cuộn chuột / phím ← → · Bấm ảnh để phóng to';
  measureRail(); centerRail();
}
function measureRail() { cards.forEach(c => { c._cx = c.offsetLeft + c.offsetWidth / 2; c._w = c.offsetWidth; }); updateRail(); }
function centerRail() { const c = cards[Math.floor(cards.length / 2)]; if (c) rail.scrollLeft = c._cx - rail.clientWidth / 2; updateRail(); }
function updateRail() {
  const mid = rail.scrollLeft + rail.clientWidth / 2; let bi = 0, bd = 1e9;
  cards.forEach((c, i) => {
    const d = (c._cx - mid) / (c._w || 1), a = Math.min(Math.abs(d), 1.6);
    if (Math.abs(d) < bd) { bd = Math.abs(d); bi = i; }
    c.style.transform = `translateZ(${(-a * 90).toFixed(1)}px) rotateY(${(-d * 22).toFixed(1)}deg) scale(${(1 - a * 0.08).toFixed(3)})`;
    c.style.opacity = (1 - a * 0.38).toFixed(2);
    c._img.style.transform = `translateX(${(-d * 18).toFixed(1)}px) scale(1.2)`;
  });
  const ds = $('dots').children;
  cards.forEach((c, i) => { c.classList.toggle('active', i === bi); if (ds[i]) ds[i].classList.toggle('on', i === bi); });
}
rail.addEventListener('scroll', () => { if (!railRaf) railRaf = requestAnimationFrame(() => { railRaf = 0; updateRail(); }); }, { passive: true });
rail.addEventListener('wheel', e => {
  if (!$('gallery').classList.contains('on')) return;
  if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) { e.preventDefault(); rail.scrollLeft += e.deltaY; }
}, { passive: false });
const stepRail = dir => rail.scrollBy({ left: dir * (cards[0] ? cards[0]._w + 16 : 280), behavior: 'smooth' });
$('prev').onclick = () => stepRail(-1); $('next').onclick = () => stepRail(1);
$('autoPlay').onclick = toggleAutoPlay;
addEventListener('keydown', e => {
  if (!$('photoMgr').hidden) {
    if (e.key === 'Escape') $('photoMgr').hidden = true;
    return;
  }
  if (!$('lightbox').hidden) {
    if (e.key === 'Escape') $('lightbox').hidden = true;
    if (e.key === 'ArrowLeft') openLightbox(lbIndex - 1);
    if (e.key === 'ArrowRight') openLightbox(lbIndex + 1);
    return;
  }
  if ($('gallery').classList.contains('on')) {
    if (e.key === 'ArrowLeft') stepRail(-1);
    if (e.key === 'ArrowRight') stepRail(1);
  }
});

/* ===== Trái tim ảnh ===== */
function buildMosaic() {
  const g = $('mgrid'); g.textContent = ''; g.classList.remove('go', 'done'); g.style.transform = '';
  const cols = W < 520 ? 11 : 15, rows = Math.round(cols * 0.92);
  const s = Math.min(W * 0.92 / cols, H * 0.62 / rows);
  const left = (W - cols * s) / 2, top = H * 0.45 - rows * s / 2;
  let k = 0;
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) {
    const x = -1.25 + c * (2.5 / (cols - 1)), y = 1.3 - r * (2.5 / (rows - 1));
    if (Math.pow(x * x + y * y - 1, 3) - x * x * y * y * y > 0) continue;
    const t = document.createElement('div'); t.className = 'tile';
    t.style.cssText = `left:${left + c * s + 1}px;top:${top + r * s + 1}px;width:${s - 2}px;height:${s - 2}px;animation-delay:${(r * 0.11 + Math.random() * 0.5).toFixed(2)}s;--wd:${(c * 0.06 + r * 0.07).toFixed(2)}s`;
    const im = document.createElement('img'); im.alt = ''; im.src = ph(k++); t.appendChild(im); g.appendChild(t);
  }
  void g.offsetWidth; g.classList.add('go');
}

/* ===== Cảnh cuối ===== */
let orbitPhotos = [], finaleT = 0;
function buildFinale() {
  const box = $('floats'); box.textContent = ''; orbitPhotos = []; finaleT = 0;
  heartCx = W / 2; heartCy = H * 0.4; heartR = Math.min(W, H) * 0.155;
  const lab = $('flabel'); lab.style.top = (heartCy + heartR * 1.5) + 'px';
  const ex = { x0: W / 2 - Math.max(heartR * 1.75, 95), x1: W / 2 + Math.max(heartR * 1.75, 95), y0: heartCy - heartR * 1.55, y1: heartCy + heartR * 1.55 + 98 };
  const placed = [];
  const nText = W < 600 ? 7 : W < 1100 ? 10 : 12;
  for (let i = 0; i < nText; i++) {
    const w = 185, h = 24;
    let best = null, bd = -1;
    for (let a = 0; a < 90; a++) {
      const x = rand(10, Math.max(11, W - w - 10)), y = rand(56, H - h - 64);
      if (x + w > ex.x0 && x < ex.x1 && y + h > ex.y0 && y < ex.y1) continue;
      let md = 1e9; for (const p of placed) md = Math.min(md, Math.hypot((p.x + p.w / 2) - (x + w / 2), ((p.y + p.h / 2) - (y + h / 2)) * 2.2));
      if (md > bd) { bd = md; best = { x, y }; }
    }
    if (!best) continue;
    placed.push({ x: best.x, y: best.y, w, h });
    const el = document.createElement('div');
    el.className = 'fl txt';
    el.style.left = best.x + 'px'; el.style.top = best.y + 'px';
    el.style.setProperty('--t', rand(6, 11).toFixed(1) + 's');
    el.style.setProperty('--d', (-rand(0, 8)).toFixed(1) + 's');
    el.style.setProperty('--dx', rand(-22, 22).toFixed(0) + 'px');
    el.style.setProperty('--dy', rand(-26, 26).toFixed(0) + 'px');
    el.style.setProperty('--r', rand(-7, 7).toFixed(1) + 'deg');
    el.style.setProperty('--o', rand(0.55, 0.92).toFixed(2));
    el.textContent = CONFIG.wishes[i % CONFIG.wishes.length];
    box.appendChild(el);
  }
  const pw = Math.max(54, Math.min(W * 0.145, 86)), ph_ = pw * 1.18;
  const nPhoto = W < 600 ? 8 : 10;
  const ring1 = Math.ceil(nPhoto / 2), ring2 = nPhoto - ring1;
  const rx1 = Math.min(W * 0.36, heartR * 2.2 + 32), ry1 = Math.min(H * 0.23, heartR * 1.55 + 18);
  const rx2 = Math.min(W * 0.43, heartR * 2.85 + 48), ry2 = Math.min(H * 0.31, heartR * 2.05 + 26);
  for (let i = 0; i < nPhoto; i++) {
    const isOuter = i >= ring1;
    const idxInRing = isOuter ? i - ring1 : i;
    const countInRing = isOuter ? ring2 : ring1;
    const el = document.createElement('div');
    el.className = 'fl photo';
    el.style.width = pw + 'px';
    el.title = 'Chạm để phóng to';
    const im = document.createElement('img'); im.alt = ''; im.src = ph(i); el.appendChild(im);
    el.onclick = e => { e.stopPropagation(); openLightbox(i); };
    box.appendChild(el);
    const tiltAng = isOuter ? -0.22 : 0.18;
    orbitPhotos.push({
      el, w: pw, h: ph_,
      rx: isOuter ? rx2 : rx1,
      ry: isOuter ? ry2 : ry1,
      a0: (idxInRing / countInRing) * 6.2832 + (isOuter ? 0.45 : 0),
      spd: isOuter ? -0.22 : 0.3,
      ct: Math.cos(tiltAng), st: Math.sin(tiltAng),
      ring: isOuter ? 1 : 0
    });
  }
}
function formHeart() {
  heartCx = W / 2; heartCy = H * 0.4; heartR = Math.min(W, H) * 0.155;
  for (let i = 0; i < N; i++) { px[i] = rand(-W * 0.2, W * 1.2); py[i] = rand(-H * 0.1, H * 1.1); vx[i] = vy[i] = 0; act[i] = T + rand(0, 0.9); }
  fxMode = 'heart'; dotTarget = 2.4; relayout = () => { heartCx = W / 2; heartCy = H * 0.4; heartR = Math.min(W, H) * 0.155; };
}

/* ===== Điều phối cảnh ===== */
const RAIN_OP = { intro: .5, card: .26, gallery: .3, mosaic: .95, finale: .12, fx: .9 };
const AMB = { intro: 1, card: 1, gallery: 1, finale: 1 };
const rip = $('ripple');
function ripple(x, y) {
  rip.style.left = x != null ? x + 'px' : '50%'; rip.style.top = y != null ? y + 'px' : '50%';
  rip.classList.remove('go'); void rip.offsetWidth; rip.classList.add('go');
}
function flash(x, y) {
  const f = $('flash'); f.style.setProperty('--fx', (x / W * 100) + '%'); f.style.setProperty('--fy', (y / H * 100) + '%');
  f.classList.remove('go'); void f.offsetWidth; f.classList.add('go');
  if (!RM) { document.body.classList.remove('shake'); void document.body.offsetWidth; document.body.classList.add('shake'); setTimeout(() => document.body.classList.remove('shake'), 600); }
}
/* mở đầu: tim hạt xoáy tụ lại, chạm thì nổ */
function introLayout() {
  const r = $('hbox').getBoundingClientRect();
  heartCx = r.left + r.width / 2; heartCy = r.top + r.height / 2; heartR = Math.min(r.height * 0.4, W * 0.27);
}
function introHeart() {
  introLayout(); relayout = introLayout;
  for (let i = 0; i < N; i++) {
    const a = rand(0, 6.283), rr = Math.max(W, H) * rand(0.55, 1.05), sp = rand(260, 640);
    px[i] = heartCx + Math.cos(a) * rr; py[i] = heartCy + Math.sin(a) * rr;
    vx[i] = -Math.sin(a) * sp; vy[i] = Math.cos(a) * sp; act[i] = T + rand(0, 1.1);
  }
  fxMode = 'heart'; dotTarget = dot = 2.7; fxShow(true);
}
function explodeHeart() {
  const cx = heartCx, cy = heartCy;
  fxMode = 'flat'; relayout = null;
  for (let i = 0; i < N; i++) {
    const a = Math.atan2(py[i] - cy, px[i] - cx) + rand(-0.25, 0.25), dist = Math.max(W, H) * rand(0.5, 1.1);
    tx[i] = cx + Math.cos(a) * dist; ty[i] = cy + Math.sin(a) * dist;
    const sp = rand(500, 1500); vx[i] = Math.cos(a) * sp; vy[i] = Math.sin(a) * sp; act[i] = T;
  }
  dotTarget = 3.4;
  flash(cx, cy); ripple(cx, cy); setTimeout(() => ripple(cx, cy), 170); setTimeout(() => ripple(cx, cy), 340);
  heartBurst(cx, cy, 30); burst(cx, cy, 70, { speed: 460, g: 120, size: 3, life: 1.3 });
}
function go(id) {
  if (id !== 'gallery') stopAutoPlay();
  document.querySelectorAll('.scene').forEach(s => s.classList.toggle('on', s.id === id));
  rain.style.opacity = RAIN_OP[id || 'fx'];
  ambient = !!AMB[id] && !RM;
  if (id) ripple();
}
function fxShow(v) { fx.classList.toggle('show', v); }

let soundOn = true, runId = 0, started = false;
/* ===== Âm thanh + nhịp ===== */
/* Nhạc phát bằng thẻ audio (vẫn kêu khi iPhone bật chế độ im lặng). Web Audio chỉ phân tích nhịp, không ra loa. */
let ac = null, analyser = null, fft = null, audioEl = null, abuf = null, asrc = null, avg = 0, audioOk = false;
function updateSndUI() {
  const on = soundOn && (!audioEl || audioOk);
  $('sndOn').hidden = !on; $('sndOff').hidden = on;
  $('snd').setAttribute('aria-pressed', on);
  $('snd').classList.toggle('playing', !!(on && audioEl && !audioEl.paused));
  $('sndTxt').textContent = (audioEl && soundOn && !audioOk) ? 'Bật nhạc' : 'Nhạc';
}
function fadeIn() {
  if (!audioEl) return; let v = 0; audioEl.volume = 0;
  const iv = setInterval(() => { v = Math.min(0.9, v + 0.05); try { audioEl.volume = v; } catch (e) {} if (v >= 0.9) clearInterval(iv); }, 110);
}
function syncAnalyser() {
  if (!ac || !abuf || !audioOk || !audioEl || audioEl.paused) return;
  try {
    if (asrc) { try { asrc.stop(); } catch (e) {} asrc.disconnect(); }
    if (ac.state === 'suspended') ac.resume();
    asrc = ac.createBufferSource(); asrc.buffer = abuf; asrc.loop = true; asrc.connect(analyser);
    asrc.start(0, (audioEl.currentTime || 0) % abuf.duration);
  } catch (e) {}
}
function tryPlay() {
  if (!audioEl) return;
  const p = audioEl.play();
  const ok = () => { audioOk = true; fadeIn(); updateSndUI(); syncAnalyser(); };
  const bad = () => { audioOk = false; updateSndUI(); };
  if (p && p.then) p.then(ok).catch(bad); else ok();
}
async function startAudio() {
  try { if (navigator.audioSession) navigator.audioSession.type = 'playback'; } catch (e) {}
  audioEl = new Audio(); audioEl.id = 'bgm'; audioEl.loop = true; audioEl.preload = 'auto'; audioEl.setAttribute('playsinline', '');
  audioEl.src = CONFIG.music; audioEl.style.display = 'none'; document.body.appendChild(audioEl);
  if (soundOn) tryPlay(); else updateSndUI();
  try {
    const AC = window.AudioContext || window.webkitAudioContext;
    ac = new AC(); if (ac.resume) ac.resume();
    analyser = ac.createAnalyser(); analyser.fftSize = 256; analyser.smoothingTimeConstant = 0.6;
    const mute = ac.createGain(); mute.gain.value = 0; analyser.connect(mute); mute.connect(ac.destination);
    fft = new Uint8Array(analyser.frequencyBinCount);
    const res = await fetch(CONFIG.music); if (!res.ok) throw new Error('fetch');
    abuf = await ac.decodeAudioData(await res.arrayBuffer());
    syncAnalyser();
  } catch (e) { analyser = null; abuf = null; }
}
function audioStep(dt) {
  let raw = 0;
  const playing = audioEl && !audioEl.paused && audioOk && soundOn;
  if (playing && analyser && asrc && ac.state === 'running') {
    analyser.getByteFrequencyData(fft); let sum = 0; for (let i = 1; i < 8; i++) sum += fft[i]; raw = sum / 7 / 255;
  } else if (playing) raw = 0.3 + 0.35 * Math.pow(Math.max(0, Math.sin(performance.now() * 0.0031)), 4);
  avg += (raw - avg) * Math.min(1, dt * 1.4);
  const kick = Math.max(0, (raw - avg * 1.05) * 4);
  beat = Math.max(beat - dt * 3.2, Math.min(1, kick));
  lvl += (raw - lvl) * Math.min(1, dt * 9);
}
$('snd').onclick = () => {
  if (!audioEl) { soundOn = !soundOn; updateSndUI(); return; }
  if (!audioEl.paused) { soundOn = false; audioEl.pause(); }
  else { soundOn = true; tryPlay(); }
  updateSndUI();
};
/* nếu trình duyệt chặn phát tự động, lần chạm tiếp theo sẽ bật nhạc */
addEventListener('pointerdown', () => { if (audioEl && soundOn && audioEl.paused) tryPlay(); }, { passive: true });

/* ===== Pháo hoa, tim bay, cánh hoa, vệt sáng ===== */
const fw = $('fw'), wc = fw.getContext('2d');
const HEART = new Path2D('M16 28C5 20 1 14 1 8.5 1 4 4.4 1 8.3 1c3 0 5.7 1.7 7.7 4.6C18 2.7 20.7 1 23.7 1 27.6 1 31 4 31 8.5 31 14 27 20 16 28z');
const FWC = ['#ff4f87', '#ff7aa2', '#ffd27a', '#ffe3ec', '#ff2e63', '#ffa0c0', '#e0aaff'];
const pick = a => a[(Math.random() * a.length) | 0];
let cometAcc = 0, cometNext = 1.5, petalAcc = 0;
let parts = [], ambient = true, ambAcc = 0, fireworksOn = false, fwAcc = 0, beatCool = 0, lastTrail = 0;
function P(o) { if (parts.length < 1300) parts.push(Object.assign({ x: 0, y: 0, vx: 0, vy: 0, life: 1, max: 1, size: 3, g: 0, drag: 0, kind: 'spark', col: '#fff', rot: 0, vr: 0, a: 1, r0: 8, r1: 90 }, o)); }
function burst(x, y, n, o = {}) {
  const { kind = 'spark', speed = 240, g = 260, size = 3, life = 1.4, cols = FWC } = o;
  for (let i = 0; i < n; i++) {
    const a = rand(0, 6.283), sp = speed * rand(0.3, 1), l = life * rand(0.7, 1.2);
    P({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, g, drag: 1.5, kind: kind === 'spark' && Math.random() < 0.16 ? 'star' : kind, size: size * rand(0.7, 1.3), col: pick(cols), life: l, max: l, rot: rand(0, 6.28), vr: rand(-4, 4) });
  }
}
function shockwave(x, y, r1 = 110, col = '#ff8fb3') {
  P({ x, y, kind: 'ring', col, life: 0.65, max: 0.65, r0: 6, r1 });
}
function heartFirework(x, y, scale = 9) {
  const cols = ['#ff4f87', '#ff7aa2', '#ffd27a', '#ffe3ec', '#ff2e63'];
  const col = pick(cols);
  shockwave(x, y, scale * 14, col);
  const pts = 44;
  for (let i = 0; i < pts; i++) {
    const t = (i / pts) * 6.2832;
    const hx = 16 * Math.pow(Math.sin(t), 3);
    const hy = -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t));
    const l = rand(1.3, 1.85);
    P({ x, y, vx: hx * scale * rand(0.92, 1.08), vy: hy * scale * rand(0.92, 1.08), g: 55, drag: 1.9, kind: i % 4 === 0 ? 'star' : 'spark', size: i % 4 === 0 ? rand(4.5, 6.5) : rand(2.4, 3.8), col: i % 5 === 0 ? '#ffd27a' : col, life: l, max: l, rot: rand(0, 3.14), vr: rand(-3, 3) });
  }
}
const heartBurst = (x, y, n = 18) => burst(x, y, n, { kind: 'heart', speed: 210, g: 140, size: 11, life: 2.1, cols: ['#ff4f87', '#ff7aa2', '#ff2e63', '#ffa0c0', '#ffe3ec'] });
function confetti(n) { if (RM) return; for (let i = 0; i < n; i++) { const l = rand(3, 5); P({ x: rand(0, W), y: rand(-40, -5), vx: rand(-30, 30), vy: rand(60, 160), g: 40, drag: 0.25, kind: 'conf', size: rand(3, 6), col: pick(FWC), life: l, max: l, rot: rand(0, 6), vr: rand(-6, 6) }); } }
function rocket() { const x = rand(W * 0.15, W * 0.85), ty = rand(H * 0.12, H * 0.38), g = 620; P({ x, y: H + 10, vx: rand(-25, 25), vy: -Math.sqrt(2 * g * (H - ty)), g, kind: 'rocket', col: '#ffe3ec', life: 3, max: 3, size: 2.6 }); }
function stepFw(dt) {
  if (ambient) {
    ambAcc += dt;
    if (ambAcc > 0.45) { ambAcc = 0; const l = rand(7, 11); P({ x: rand(0, W), y: H + 20, vx: rand(-8, 8), vy: -rand(26, 58), kind: 'float', size: rand(7, 15), col: pick(['#ff4f87', '#ff7aa2', '#ffa0c0', '#ffd27a']), life: l, max: l, rot: rand(-0.4, 0.4), a: rand(0.2, 0.46) }); }
  }
  if (!RM && ($('card').classList.contains('on') || $('gallery').classList.contains('on') || $('finale').classList.contains('on'))) {
    petalAcc += dt;
    if (petalAcc > 0.55) {
      petalAcc = 0; const l = rand(6.5, 10.5);
      P({ x: rand(-20, W * 1.05), y: -16, vx: rand(-28, 12), vy: rand(38, 72), g: 4, kind: 'petal', size: rand(6, 11), col: pick(['#ff8fb3', '#ffb3cb', '#ff5989', '#ffdce8']), life: l, max: l, rot: rand(0, 6.28), vr: rand(-2.2, 2.2), a: rand(0.45, 0.78) });
    }
  }
  if (ambient && !RM) {
    cometAcc += dt;
    if (cometAcc > cometNext) { cometAcc = 0; cometNext = rand(2.2, 4.6); P({ kind: 'comet', x: rand(W * 0.35, W * 1.05), y: rand(-20, H * 0.35), vx: -rand(650, 900), vy: rand(330, 450), life: 1.1, max: 1.1, col: '#ffffff', size: 3.4 }); }
  }
  if (fireworksOn && !RM) { fwAcc += dt; if (fwAcc > 1.25) { fwAcc = 0; rocket(); if (Math.random() < 0.45) setTimeout(rocket, 260); } }
  if (fxMode === 'heart' && fx.classList.contains('show')) {
    beatCool -= dt;
    if (beat > 0.78 && beatCool <= 0) {
      beatCool = 0.26;
      for (let i = 0; i < 7; i++) { const a = rand(0, 6.28), r = heartR * rand(0.2, 1.15); P({ x: heartCx + Math.cos(a) * r, y: heartCy + Math.sin(a) * r * 0.9, vx: rand(-30, 30), vy: -rand(20, 75), g: -20, drag: 1, kind: i === 0 ? 'star' : 'spark', size: i === 0 ? rand(4, 6) : rand(1.8, 3.2), col: pick(['#ffe3ec', '#ff9ec0', '#ffd27a']), life: 1.15, max: 1.15 }); }
    }
  }
  wc.clearRect(0, 0, W, H);
  for (let i = parts.length - 1; i >= 0; i--) {
    const p = parts[i]; p.life -= dt;
    if (p.life <= 0) { parts.splice(i, 1); continue; }
    p.vy += p.g * dt;
    if (p.drag) { const dr = Math.exp(-p.drag * dt); p.vx *= dr; p.vy *= dr; }
    p.x += p.vx * dt; p.y += p.vy * dt; p.rot += p.vr * dt;
    if (p.kind === 'rocket') {
      P({ x: p.x, y: p.y, vx: rand(-15, 15), vy: rand(10, 40), g: 60, drag: 1, size: 1.8, col: '#ffd27a', life: 0.5, max: 0.5 });
      if (p.vy > -30) {
        parts.splice(i, 1);
        if (Math.random() < 0.42) heartFirework(p.x, p.y, rand(7.5, 10.5));
        else { shockwave(p.x, p.y, 95, '#ffd27a'); burst(p.x, p.y, 68, { speed: 280, g: 165, size: 2.8, life: 1.65 }); }
        if (Math.random() < 0.45) heartBurst(p.x, p.y, 12);
        continue;
      }
    }
    if (p.kind === 'comet') { for (let k = 0; k < 2; k++) P({ x: p.x - k * 7, y: p.y - k * 4, size: 2.4, col: k ? '#ff7aa2' : '#ffd0e0', life: 0.5, max: 0.5 }); }
    if (p.kind === 'float') p.x += Math.sin((p.max - p.life) * 1.6 + p.rot * 9) * 12 * dt;
    if (p.kind === 'petal') p.x += Math.sin((p.max - p.life) * 2.1 + p.rot) * 24 * dt;
    const t = p.life / p.max;
    if (p.kind === 'ring') {
      wc.globalCompositeOperation = 'lighter';
      wc.globalAlpha = Math.max(0, t * 0.75);
      wc.strokeStyle = p.col; wc.lineWidth = 2.2 * t;
      const rad = p.r0 + (p.r1 - p.r0) * (1 - t * t);
      wc.beginPath(); wc.arc(p.x, p.y, rad, 0, 6.2832); wc.stroke();
    } else if (p.kind === 'star') {
      wc.globalCompositeOperation = 'lighter';
      const tw = 0.5 + 0.5 * Math.sin((p.max - p.life) * 18);
      wc.globalAlpha = Math.min(1, t * 1.6) * (0.65 + 0.35 * tw);
      wc.fillStyle = p.col;
      const sz = p.size * (0.45 + t * 0.65);
      wc.save(); wc.translate(p.x, p.y); wc.rotate(p.rot);
      wc.beginPath(); wc.moveTo(0, -sz * 1.4); wc.lineTo(sz * 0.35, -sz * 0.35); wc.lineTo(sz * 1.4, 0); wc.lineTo(sz * 0.35, sz * 0.35);
      wc.lineTo(0, sz * 1.4); wc.lineTo(-sz * 0.35, sz * 0.35); wc.lineTo(-sz * 1.4, 0); wc.lineTo(-sz * 0.35, -sz * 0.35);
      wc.closePath(); wc.fill(); wc.restore();
    } else if (p.kind === 'spark' || p.kind === 'rocket' || p.kind === 'comet') {
      wc.globalCompositeOperation = 'lighter'; wc.globalAlpha = Math.min(1, t * 1.6); wc.fillStyle = p.col;
      const sz = p.size * (0.4 + t * 0.6); wc.fillRect(p.x - sz / 2, p.y - sz / 2, sz, sz);
    } else {
      wc.globalCompositeOperation = 'source-over'; wc.fillStyle = p.col;
      if (p.kind === 'conf') {
        wc.globalAlpha = Math.min(1, t * 2);
        wc.save(); wc.translate(p.x, p.y); wc.rotate(p.rot); wc.scale(1, Math.cos(p.rot * 2)); wc.fillRect(-p.size, -p.size / 2, p.size * 2, p.size); wc.restore();
      } else if (p.kind === 'petal') {
        wc.globalAlpha = p.a * Math.min(1, t * 4, (1 - t) * 5);
        wc.save(); wc.translate(p.x, p.y); wc.rotate(p.rot); wc.scale(1, 0.55 + 0.35 * Math.cos(p.rot * 1.5));
        wc.beginPath(); wc.ellipse(0, 0, p.size, p.size * 0.56, 0, 0, 6.2832); wc.fill(); wc.restore();
      } else {
        wc.globalAlpha = p.kind === 'float' ? p.a * Math.min(1, t * 3, (1 - t) * 4) : Math.min(1, t * 1.5);
        wc.save(); wc.translate(p.x, p.y); wc.rotate(p.rot); const k = p.size / 32; wc.scale(k, k); wc.translate(-16, -14.5); wc.fill(HEART); wc.restore();
      }
    }
  }
  wc.globalAlpha = 1; wc.globalCompositeOperation = 'source-over';
}
const cg = $('cursorGlow');
addEventListener('pointermove', e => {
  ptr.x = e.clientX; ptr.y = e.clientY; ptr.on = true;
  if (cg) { cg.style.opacity = '1'; cg.style.transform = `translate3d(${ptr.x}px,${ptr.y}px,0)`; }
  const n = performance.now(); if (n - lastTrail < 26 || RM) return; lastTrail = n;
  const rnd = Math.random(), l = rand(0.6, 1.05);
  const kind = rnd < 0.16 ? 'heart' : rnd < 0.34 ? 'star' : 'spark';
  P({ x: ptr.x + rand(-3, 3), y: ptr.y + rand(-3, 3), vx: rand(-30, 30), vy: rand(-30, 10), g: 55, drag: 1.2, kind, size: kind === 'heart' ? rand(7, 11) : kind === 'star' ? rand(3.5, 5.5) : rand(2, 3.6), col: pick(FWC), life: l, max: l });
}, { passive: true });
addEventListener('pointerdown', e => {
  ptr.x = e.clientX; ptr.y = e.clientY; ptr.on = true;
  if ($('finale').classList.contains('on') && !e.target.closest('button,label,.fl.photo,.lightbox,.pmgr')) {
    heartFirework(ptr.x, ptr.y, rand(7, 10));
    ripple(ptr.x, ptr.y);
  } else if (!e.target.closest('.fl.photo,.lightbox,.pol,.pmgr')) {
    shockwave(ptr.x, ptr.y, 64, '#ffa0c0');
    heartBurst(ptr.x, ptr.y, 10); burst(ptr.x, ptr.y, 16, { speed: 185, g: 120, size: 2.8, life: 0.95 });
  }
}, { passive: true });
const offPtr = e => { if (e.pointerType === 'touch') setTimeout(() => { ptr.on = false; }, 260); };
addEventListener('pointerup', offPtr); addEventListener('pointercancel', offPtr);
document.addEventListener('mouseleave', () => { ptr.on = false; if (cg) cg.style.opacity = '0'; });

/* nghiêng 3D, con quay hồi chuyển mobile, thị sai, nhịp tim */
const tilt = { x: 0, y: 0 }, gyro = { x: 0, y: 0, on: false };
function bindGyro() {
  if (gyro.on) return;
  addEventListener('deviceorientation', e => {
    if (e.gamma == null || e.beta == null) return;
    gyro.on = true;
    gyro.x = Math.max(-1, Math.min(1, e.gamma / 28));
    gyro.y = Math.max(-1, Math.min(1, (e.beta - 35) / 28));
  }, { passive: true });
}
async function enableGyro() {
  if (RM) return;
  try {
    if (typeof DeviceOrientationEvent !== 'undefined' && typeof DeviceOrientationEvent.requestPermission === 'function') {
      const res = await DeviceOrientationEvent.requestPermission();
      if (res === 'granted') bindGyro();
    } else if ('DeviceOrientationEvent' in window) {
      bindGyro();
    }
  } catch (e) {}
}
function stepMotion(dt) {
  const now = performance.now();
  const tx_ = ptr.on ? (ptr.x / W - 0.5) * 2 : gyro.on ? gyro.x : Math.sin(now * 0.0007) * 0.5;
  const ty_ = ptr.on ? (ptr.y / H - 0.5) * 2 : gyro.on ? gyro.y : Math.cos(now * 0.0009) * 0.35;
  const f = Math.min(1, dt * 4); tilt.x += (tx_ - tilt.x) * f; tilt.y += (ty_ - tilt.y) * f;
  if ($('card').classList.contains('on')) {
    $('tilt').style.transform = `perspective(1100px) rotateX(${(-tilt.y * 9).toFixed(2)}deg) rotateY(${(tilt.x * 12).toFixed(2)}deg)`;
    const cv = $('cover'); cv.style.setProperty('--gx', (50 + tilt.x * 42).toFixed(0) + '%'); cv.style.setProperty('--gy', (35 + tilt.y * 40).toFixed(0) + '%');
  }
  if ($('intro').classList.contains('on')) $('introName').style.transform = `translate(${(tilt.x * 9).toFixed(1)}px,${(tilt.y * 5).toFixed(1)}px)`;
  if ($('finale').classList.contains('on')) {
    $('floats').style.transform = `translate(${(-tilt.x * 12).toFixed(1)}px,${(-tilt.y * 12).toFixed(1)}px)`;
    if ($('lightbox').hidden) finaleT += dt;
    const fade = RM ? 1 : Math.min(1, finaleT / 1.5);
    const tOrbit = RM ? 0 : finaleT;
    for (const p of orbitPhotos) {
      const ang = p.a0 + tOrbit * p.spd;
      const lx = Math.cos(ang) * p.rx, ly = Math.sin(ang) * p.ry;
      const x = heartCx + lx * p.ct - ly * p.st - tilt.x * (8 + p.ring * 8) - p.w / 2;
      const y = heartCy + lx * p.st + ly * p.ct - tilt.y * (8 + p.ring * 8) - p.h / 2;
      const depth = (Math.sin(ang) + 1) * 0.5;
      const sc = 0.78 + depth * 0.34;
      const rot = Math.sin(ang * 2 + p.a0) * 7;
      p.el.style.transform = `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0) scale(${sc.toFixed(3)}) rotate(${rot.toFixed(1)}deg)`;
      p.el.style.zIndex = depth > 0.45 ? '3' : '1';
      p.el.style.opacity = ((0.62 + depth * 0.38) * fade).toFixed(2);
    }
  }
  if (mosaicOn) $('mgrid').style.transform = `perspective(1000px) rotateX(${(-tilt.y * 5).toFixed(2)}deg) rotateY(${(tilt.x * 6).toFixed(2)}deg) scale(${(1 + beat * 0.035).toFixed(4)}) translate(${(tilt.x * -6).toFixed(1)}px,${(tilt.y * -6).toFixed(1)}px)`;
  $('glow').style.opacity = Math.min(1, 0.28 + lvl * 0.5 + beat * 0.35).toFixed(3);
}

function resetState() {
  $('cardwrap').classList.remove('open', 'fast'); $('hint').classList.remove('gone');
  $('toGallery').classList.remove('show'); $('toMosaic').classList.remove('show');
  $('paper').scrollTop = 0; $('mgrid').classList.remove('go'); $('mgrid').textContent = '';
  $('floats').textContent = ''; orbitPhotos = []; $('lightbox').hidden = true;
}
async function ensureFont() {
  try { await Promise.race([document.fonts.load('900 64px "Be Vietnam Pro"', 'CHÚC MỪNG ♥ ỆỀ'), sleep(1800)]); } catch (e) {}
}
async function sequence(keep) {
  const id = ++runId, alive = () => id === runId;
  resetState(); go(null); fireworksOn = false; mosaicOn = false; ambient = false;
  if (!keep) { for (let i = 0; i < N; i++) { px[i] = rand(0, W); py[i] = rand(0, H); vx[i] = vy[i] = 0; } fxMode = 'flat'; dotTarget = 3; }
  fxShow(true);
  $('chips').classList.add('show');
  await ensureFont(); if (!alive()) return;
  if (keep) { await sleep(750); if (!alive()) return; }
  fxMode = 'flat';
  for (const n of ['3', '2', '1']) { showText([n], { scale: 2.1 }); ripple(); burst(W / 2, H * 0.46, 22, { speed: 230, g: 80, life: 1 }); await sleep(1250); if (!alive()) return; }
  const name = CONFIG.name.toUpperCase();
  const seq = [[['CHÚC MỪNG'], 2700], [['SINH NHẬT'], 2700], [[name], 3200], [['YÊU EM', 'NHIỀU'], 3600, { heartLast: true }]];
  for (const [lines, ms, opt] of seq) {
    showText(lines, opt || {}); ripple();
    burst(W / 2, H * 0.46, 18, { speed: 200, g: 60, size: 2.6, life: 0.95, cols: ['#ffd27a', '#ff7aa2', '#ffe3ec'] });
    if (opt && opt.heartLast) setTimeout(() => { if (alive()) { heartBurst(W / 2, H * 0.46, 32); heartFirework(W / 2, H * 0.46, 10); confetti(95); } }, 1100);
    await sleep(ms); if (!alive()) return;
  }
  fxShow(false); relayout = null;
  await sleep(500); if (!alive()) return;
  go('card');
}

function grandSalvo() {
  const xs = [0.2, 0.35, 0.5, 0.65, 0.8];
  xs.forEach((rx, idx) => setTimeout(() => {
    const x = W * rx, y = H * rand(0.18, 0.38);
    if (idx % 2 === 0) heartFirework(x, y, rand(8, 11));
    else { shockwave(x, y, 120, '#ffd27a'); burst(x, y, 60, { speed: 290, g: 160, size: 3, life: 1.7 }); }
  }, idx * 210));
  confetti(75);
}

async function runMosaicFlow() {
  const id = ++runId;
  mosaicOn = true; fireworksOn = false; fxShow(false);
  go('mosaic'); buildMosaic();
  await sleep(3300); if (id !== runId) return;
  $('mgrid').classList.add('done'); ripple(); heartBurst(W / 2, H * 0.45, 34); heartFirework(W / 2, H * 0.45, 11); confetti(100); fireworksOn = true;
  await sleep(4400); if (id !== runId) return;
  mosaicOn = false; buildFinale(); go('finale'); formHeart(); fxShow(true);
}

/* tương tác */
$('open').onclick = () => { if (started) return; started = true; startAudio(); enableGyro(); explodeHeart(); sequence(true); };
$('cover').onclick = async () => {
  const w = $('cardwrap'); if (w.classList.contains('open')) return;
  const r = $('cover').getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2;
  w.classList.add('open'); $('hint').classList.add('gone');
  heartBurst(cx, cy, 24); burst(cx, cy, 36, { speed: 240, g: 130, size: 3.2, life: 1.25 }); confetti(45);
  await sleep(1200 + letterWords * 90 + 700);
  if (w.classList.contains('open')) $('toGallery').classList.add('show');
};
$('paper').onclick = () => {
  const w = $('cardwrap');
  if (!w.classList.contains('open') || $('toGallery').classList.contains('show')) return;
  w.classList.add('fast');
  setTimeout(() => { if (w.classList.contains('open')) $('toGallery').classList.add('show'); }, 450);
};
$('lbClose').onclick = () => { $('lightbox').hidden = true; };
$('lbPrev').onclick = e => { e.stopPropagation(); openLightbox(lbIndex - 1); };
$('lbNext').onclick = e => { e.stopPropagation(); openLightbox(lbIndex + 1); };
$('lbCard').onclick = e => e.stopPropagation();
$('lightbox').onclick = () => { $('lightbox').hidden = true; };
let lbTouchX = 0;
$('lightbox').addEventListener('touchstart', e => { if (e.touches[0]) lbTouchX = e.touches[0].clientX; }, { passive: true });
$('lightbox').addEventListener('touchend', e => {
  if (!e.changedTouches[0]) return;
  const dx = e.changedTouches[0].clientX - lbTouchX;
  if (Math.abs(dx) > 45) openLightbox(lbIndex + (dx < 0 ? 1 : -1));
}, { passive: true });

$('toGallery').onclick = () => { go('gallery'); measureRail(); centerRail(); setTimeout(() => $('toMosaic').classList.add('show'), 1600); };
$('toMosaic').onclick = runMosaicFlow;
$('salvo').onclick = grandSalvo;
$('replay').onclick = () => { fxShow(false); sequence(); };

$('pick').onchange = e => {
  const files = [...e.target.files].filter(f => f.type.startsWith('image/')).slice(0, 40);
  e.target.value = '';
  if (!files.length) return;
  const urls = files.map(f => URL.createObjectURL(f));
  setPhotos(usingSample ? urls : [...photos, ...urls].slice(0, 40), false);
  syncLiveScenes();
};

/* ===== Trình xếp ảnh theo vị trí ===== */
let selSlot = -1, dragSlot = -1, replaceSlot = -1;
const slotLabel = i => i === 0 ? 'Sách · Trên trái' : i === 1 ? 'Sách · Giữa phải' : i === 2 ? 'Sách · Dưới' : 'Album & Vòng xoay';
function syncLiveScenes() {
  if ($('mosaic').classList.contains('on')) buildMosaic();
  if ($('finale').classList.contains('on')) buildFinale();
  if (!$('photoMgr').hidden) renderMgr();
}
function swapSlots(a, b) {
  if (a === b || a < 0 || b < 0 || a >= photos.length || b >= photos.length) return;
  const tmp = photos[a]; photos[a] = photos[b]; photos[b] = tmp;
  selSlot = -1;
  setPhotos(photos, usingSample);
  syncLiveScenes();
}
function moveSlot(i, dir) { swapSlots(i, i + dir); }
function removeSlot(i) {
  if (photos.length <= 1) return;
  photos.splice(i, 1); selSlot = -1;
  setPhotos(photos, usingSample);
  syncLiveScenes();
}
function renderMgr() {
  const grid = $('pmgrGrid'); grid.textContent = '';
  $('pmgrHint').textContent = selSlot >= 0
    ? `Đang chọn vị trí #${selSlot + 1} — chạm vào ô khác để đổi chỗ`
    : 'Chạm 2 ảnh để đổi chỗ · kéo thả hoặc chọn ảnh riêng cho từng ô';
  photos.forEach((src, i) => {
    const card = document.createElement('div');
    card.className = 'pslot' + (i < 3 ? ' book' : '') + (i === selSlot ? ' sel' : '');
    card.draggable = true;
    card.innerHTML = `<div class="pslot-img"><img alt=""><span class="pslot-badge">#${i + 1}</span></div><div class="pslot-lbl">${slotLabel(i)}</div><div class="pslot-acts"><button type="button" class="mv-l" title="Sang trái">‹</button><button type="button" class="rep" title="Chọn ảnh cho ô này">📷</button><button type="button" class="mv-r" title="Sang phải">›</button><button type="button" class="del" title="Xóa">✕</button></div>`;
    card.querySelector('img').src = src;
    card.onclick = () => {
      if (selSlot === -1) { selSlot = i; renderMgr(); }
      else if (selSlot === i) { selSlot = -1; renderMgr(); }
      else swapSlots(selSlot, i);
    };
    card.ondragstart = e => { dragSlot = i; if (e.dataTransfer) e.dataTransfer.effectAllowed = 'move'; };
    card.ondragover = e => { e.preventDefault(); card.classList.add('over'); };
    card.ondragleave = () => card.classList.remove('over');
    card.ondrop = e => { e.preventDefault(); card.classList.remove('over'); if (dragSlot >= 0) swapSlots(dragSlot, i); dragSlot = -1; };
    const [bl, br, bR, bd] = card.querySelectorAll('.pslot-acts button');
    bl.disabled = i === 0; bR.disabled = i === photos.length - 1; bd.disabled = photos.length <= 1;
    bl.onclick = e => { e.stopPropagation(); moveSlot(i, -1); };
    br.onclick = e => { e.stopPropagation(); replaceSlot = i; $('pickOne').value = ''; $('pickOne').click(); };
    bR.onclick = e => { e.stopPropagation(); moveSlot(i, 1); };
    bd.onclick = e => { e.stopPropagation(); removeSlot(i); };
    grid.appendChild(card);
  });
}
$('pickOne').onchange = e => {
  const f = [...e.target.files].find(x => x.type.startsWith('image/'));
  e.target.value = '';
  if (!f || replaceSlot < 0 || replaceSlot >= photos.length) return;
  photos[replaceSlot] = URL.createObjectURL(f);
  replaceSlot = -1; selSlot = -1;
  setPhotos(photos, false);
  syncLiveScenes();
};
$('openMgr').onclick = () => { selSlot = -1; $('photoMgr').hidden = false; renderMgr(); };
$('pmgrClose').onclick = $('pmgrDone').onclick = () => { selSlot = -1; $('photoMgr').hidden = true; };
$('pmgrBox').onclick = e => e.stopPropagation();
$('photoMgr').onclick = () => { selSlot = -1; $('photoMgr').hidden = true; };
$('pmgrSample').onclick = () => { selSlot = -1; setPhotos(samplePhotos(8), true); syncLiveScenes(); };

function blobToDataUrl(blob) {
  return new Promise((res, rej) => {
    const r = new FileReader();
    r.onload = () => res(r.result);
    r.onerror = rej;
    r.readAsDataURL(blob);
  });
}
function imgToDataUrl(src) {
  if (src.startsWith('data:image/jpeg')) return Promise.resolve(src);
  return new Promise(resolve => {
    const im = new Image();
    im.onload = () => {
      const max = 1200, sc = Math.min(1, max / Math.max(im.naturalWidth || 1, im.naturalHeight || 1));
      const c = document.createElement('canvas');
      c.width = Math.max(1, Math.round(im.naturalWidth * sc));
      c.height = Math.max(1, Math.round(im.naturalHeight * sc));
      c.getContext('2d').drawImage(im, 0, 0, c.width, c.height);
      resolve(c.toDataURL('image/jpeg', 0.86));
    };
    im.onerror = () => resolve(src);
    im.src = src;
  });
}
async function exportGiftHtml() {
  const btn = $('pmgrExport'), old = btn.textContent;
  btn.disabled = true; btn.textContent = '⏳ Đang xuất...';
  try {
    const hc = SNAP_HEAD.cloneNode(true), bc = SNAP_BODY.cloneNode(true);
    const linkCss = hc.querySelector('link[href*="style.css"]');
    if (linkCss) {
      try {
        const cssTxt = await (await fetch('style.css')).text();
        const st = document.createElement('style'); st.textContent = cssTxt;
        linkCss.replaceWith(st);
      } catch (e) {}
    }
    let jsTxt = '';
    for (const sc of bc.querySelectorAll('script')) {
      if (sc.id !== 'cfgOverride') {
        if (sc.getAttribute('src')) {
          try { jsTxt = await (await fetch(sc.getAttribute('src'))).text(); } catch (e) {}
        } else if (sc.textContent.trim()) {
          jsTxt = sc.textContent;
        }
      }
      sc.remove();
    }
    const pm = bc.querySelector('#photoMgr'), lb = bc.querySelector('#lightbox');
    if (pm) pm.setAttribute('hidden', '');
    if (lb) lb.setAttribute('hidden', '');
    let musicUri = CONFIG.music;
    if (!musicUri.startsWith('data:')) {
      try {
        const res = await fetch(musicUri);
        if (res.ok) musicUri = await blobToDataUrl(await res.blob());
      } catch (e) {}
    }
    const expPhotos = usingSample ? [] : await Promise.all(photos.map(imgToDataUrl));
    const cfgJson = JSON.stringify({ photos: expPhotos, music: musicUri }).replace(/</g, '\\u003c');
    const closeScr = '<' + '/script>';
    const safeJs = jsTxt.replace(new RegExp('<' + '/script', 'gi'), '<\\/script');
    const out = `<!doctype html>\n<html lang="vi">\n<head>\n${hc.innerHTML}\n</head>\n<body>\n${bc.innerHTML}\n<script id="cfgOverride">window.__GIFT_CFG__=${cfgJson};${closeScr}\n<script>\n${safeJs}\n${closeScr}\n</body>\n</html>`;
    const url = URL.createObjectURL(new Blob([out], { type: 'text/html;charset=utf-8' }));
    const a = document.createElement('a'); a.href = url; a.download = 'BichDiep_QuaTang.html';
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 4000);
    btn.textContent = '✓ Đã xuất!';
  } catch (err) {
    btn.textContent = 'Lỗi xuất file';
  } finally {
    setTimeout(() => { btn.disabled = false; btn.textContent = old; }, 1800);
  }
}
$('pmgrExport').onclick = exportGiftHtml;

/* ===== Vòng lặp + resize ===== */
function size() {
  W = innerWidth; H = innerHeight; DPR = Math.min(devicePixelRatio || 1, 2);
  for (const [c, x] of [[rain, rc], [fx, fc], [fw, wc]]) { c.width = Math.round(W * DPR); c.height = Math.round(H * DPR); x.setTransform(DPR, 0, 0, DPR, 0, 0); }
  initRain(); initParticles();
}
let rz = 0;
addEventListener('resize', () => { clearTimeout(rz); rz = setTimeout(() => { size(); if (relayout) relayout(); measureRail(); if ($('finale').classList.contains('on')) buildFinale(); }, 160); });

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000); last = now;
  audioStep(dt); drawRain(dt);
  if (fx.classList.contains('show') || fxHold > 0) { stepFx(dt); }
  fxHold = Math.max(0, fxHold - dt);
  stepFw(dt); stepMotion(dt);
  requestAnimationFrame(frame);
}
let fxHold = 0;
new MutationObserver(() => { if (!fx.classList.contains('show')) fxHold = 1.1; }).observe(fx, { attributes: true, attributeFilter: ['class'] });

/* khởi động */
size();
setPhotos(CONFIG.photos.length ? CONFIG.photos : samplePhotos(8), !CONFIG.photos.length);
go('intro');
(() => {
  const st = $('stars');
  for (let i = 0; i < 80; i++) {
    const e = document.createElement('i');
    const flare = Math.random() < 0.16;
    if (flare) e.className = 'flare';
    e.style.cssText = `left:${rand(0, 100).toFixed(1)}%;top:${rand(0, 100).toFixed(1)}%;--d:${rand(1.6, 4.5).toFixed(1)}s;--s:${(-rand(0, 4)).toFixed(1)}s;--o:${rand(0.4, 0.95).toFixed(2)};` + (!flare && Math.random() < 0.25 ? 'width:3px;height:3px;' : '');
    st.appendChild(e);
  }
  const bk = $('bokeh');
  const bcols = ['rgba(255,79,135,.22)', 'rgba(255,210,122,.16)', 'rgba(180,120,255,.18)', 'rgba(255,158,192,.2)'];
  for (let i = 0; i < 14; i++) {
    const e = document.createElement('i'), sz = rand(70, 190);
    e.style.cssText = `width:${sz.toFixed(0)}px;height:${sz.toFixed(0)}px;left:${rand(-5, 95).toFixed(1)}%;top:${rand(-5, 95).toFixed(1)}%;--bc:${pick(bcols)};--bt:${rand(14, 24).toFixed(1)}s;--bd:${(-rand(0, 16)).toFixed(1)}s;--bx:${rand(-60, 60).toFixed(0)}px;--by:${rand(-60, 60).toFixed(0)}px`;
    bk.appendChild(e);
  }
})();
introHeart();
if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { if (!started) introLayout(); });
requestAnimationFrame(frame);
setTimeout(() => $('chips').classList.add('show'), 600);
})();
