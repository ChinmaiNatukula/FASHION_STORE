// Recolours ONLY the garment in a product photo (background, skin, hair, jewellery stay as they are).
// 1. find the garment's main colour (the most vivid colour in the picture, ignoring skin / sandstone tones)
// 2. shift only the pixels of that colour to the chosen colour, keeping the fabric shading and folds
import { SWATCHES } from '../data/colourViews';

const hexToRgb = (hex) => {
  const n = parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
};

function rgbToHsv(r, g, b) {
  r /= 255; g /= 255; b /= 255;
  const max = Math.max(r, g, b), min = Math.min(r, g, b), d = max - min;
  let h = 0;
  if (d) {
    h = max === r ? ((g - b) / d) % 6 : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
    h = (h * 60 + 360) % 360;
  }
  return [h, max ? d / max : 0, max];
}

function hsvToRgb(h, s, v) {
  const c = v * s, x = c * (1 - Math.abs(((h / 60) % 2) - 1)), m = v - c;
  const [r, g, b] = h < 60 ? [c, x, 0] : h < 120 ? [x, c, 0] : h < 180 ? [0, c, x] : h < 240 ? [0, x, c] : h < 300 ? [x, 0, c] : [c, 0, x];
  return [(r + m) * 255, (g + m) * 255, (b + m) * 255];
}

const hueDist = (a, b) => {
  const d = Math.abs(a - b) % 360;
  return d > 180 ? 360 - d : d;
};

// Recolour using a clothes mask (1 = clothing, 0 = face / skin / hair / background).
// Only pixels inside the mask are touched, so the person and the background can never change.
function recolourWithMask(data, w, h, tH, tS, tV, achromatic, mask) {
  // main colour of the clothes inside the mask
  const bins = new Float64Array(36);
  let inMask = 0, vivid = 0;
  for (let p = 0, i = 0; p < w * h; p++, i += 4) {
    if (mask[p] < 0.5) continue;
    inMask++;
    const [ph, ps, pv] = rgbToHsv(data[i], data[i + 1], data[i + 2]);
    if (ps < 0.2 || pv < 0.12) continue;
    vivid++;
    bins[Math.floor(ph / 10) % 36] += ps;
  }
  if (inMask < w * h * 0.015) return false;
  let best = 0;
  for (let b = 1; b < 36; b++) if (bins[b] > bins[best]) best = b;
  let sx = 0, sy = 0;
  for (const k of [-1, 0, 1]) {
    const bi = (best + k + 36) % 36, ang = ((bi * 10 + 5) * Math.PI) / 180;
    sx += bins[bi] * Math.cos(ang);
    sy += bins[bi] * Math.sin(ang);
  }
  const gH = ((Math.atan2(sy, sx) * 180) / Math.PI + 360) % 360;
  const chromatic = vivid > inMask * 0.3; // false for black / grey / white clothes

  // average saturation / brightness of the clothes, to keep their shading
  let sS = 0, sV = 0, n = 0;
  for (let p = 0, i = 0; p < w * h; p++, i += 4) {
    if (mask[p] < 0.5) continue;
    const [ph, ps, pv] = rgbToHsv(data[i], data[i + 1], data[i + 2]);
    if (chromatic && (ps < 0.2 || hueDist(ph, gH) > 28)) continue;
    sS += ps; sV += pv; n++;
  }
  if (!n) return false;
  const mS = Math.max(0.05, sS / n), mV = Math.max(0.05, sV / n);
  const satK = achromatic ? 0.06 : chromatic ? Math.min(1.7, Math.max(0.3, tS / mS)) : 1;
  const valK = Math.min(chromatic ? 1.7 : 5, Math.max(0.3, tV / mV));

  for (let p = 0, i = 0; p < w * h; p++, i += 4) {
    let wt = mask[p];
    if (wt <= 0) continue;
    const [ph, ps, pv] = rgbToHsv(data[i], data[i + 1], data[i + 2]);
    if (chromatic) {
      // inside the clothes, leave embroidery / borders / prints of other colours alone
      const d = hueDist(ph, gH);
      if (ps < Math.max(0.14, mS * 0.55) || d > 40) continue;
      wt *= d <= 28 ? 1 : (40 - d) / 12;
    } else if (ps > 0.3 || Math.abs(pv - mV) > 0.45) {
      continue; // black / grey / white clothes: skip coloured pixels (background spill) and very different brightness
    }
    let nv, ns;
    if (achromatic && tV > 0.85) { nv = Math.min(1, 0.62 + pv * 0.42); ns = ps * 0.06; }
    else {
      nv = Math.min(1, pv * valK);
      ns = chromatic || achromatic ? Math.min(1, ps * satK) : Math.min(1, tS * (0.7 + 0.3 * pv));
    }
    const [rr, gg, bb] = hsvToRgb(achromatic ? 0 : tH, ns, nv);
    data[i] += (rr - data[i]) * wt;
    data[i + 1] += (gg - data[i + 1]) * wt;
    data[i + 2] += (bb - data[i + 2]) * wt;
  }
  return true;
}

// Works on raw RGBA pixels. Returns true if a garment colour was found and changed.
// `mask` (optional) = clothes mask from the segmentation model; without it the colour-based detection below is used.
export function recolourPixels(data, w, h, targetHex, mask) {
  const [tr, tg, tb] = hexToRgb(targetHex);
  const [tH, tS, tV] = rgbToHsv(tr, tg, tb);
  const achromatic = tS < 0.14;
  if (mask) return recolourWithMask(data, w, h, tH, tS, tV, achromatic, mask);

  // 1. candidate garment colours: vivid colours in the centre that are NOT also all around the edges (= background)
  const inBorder = (x, y) => x < w * 0.12 || x > w * 0.88 || y < h * 0.07 || y > h * 0.95;
  const cBins = new Float64Array(36), bBins = new Float64Array(36);
  let nC = 0, nB = 0;
  for (let y = 0; y < h; y += 2) {
    for (let x = 0; x < w; x += 2) {
      const i = (y * w + x) * 4;
      const [ph, ps, pv] = rgbToHsv(data[i], data[i + 1], data[i + 2]);
      const border = inBorder(x, y);
      if (border) nB++; else nC++;
      if (ps < 0.2 || pv < 0.14) continue;
      let wt = ps * ps;
      if (ph > 12 && ph < 48 && ps < 0.62) wt *= 0.3; // skin, sandstone, wood
      (border ? bBins : cBins)[Math.floor(ph / 10) % 36] += wt;
    }
  }
  const score = Array.from({ length: 36 }, (_, b) => {
    const c = (cBins[(b + 35) % 36] + cBins[b] + cBins[(b + 1) % 36]) / Math.max(1, nC);
    const e = (bBins[(b + 35) % 36] + bBins[b] + bBins[(b + 1) % 36]) / Math.max(1, nB);
    return { b, c, v: c - 0.8 * e };
  })
    .filter((o) => o.c > 0.012)
    .sort((x, y) => y.v - x.v);
  const picks = [];
  for (const o of score) {
    if (picks.every((p) => Math.min(Math.abs(p.b - o.b), 36 - Math.abs(p.b - o.b)) > 2)) picks.push(o);
    if (picks.length === 3) break;
  }

  // refine each candidate and keep the first one that really looks like a garment
  // (a decent size, in the middle of the picture, not mostly along the edges)
  let gH = -1, sMin = 0.2;
  for (const pk of picks) {
    let sx = 0, sy = 0;
    for (const k of [-1, 0, 1]) {
      const bi = (pk.b + k + 36) % 36, ang = ((bi * 10 + 5) * Math.PI) / 180;
      sx += cBins[bi] * Math.cos(ang);
      sy += cBins[bi] * Math.sin(ang);
    }
    const hue = ((Math.atan2(sy, sx) * 180) / Math.PI + 360) % 360;
    const sm = hue < 50 || hue > 318 ? 0.45 : 0.2;
    let cnt = 0, edge = 0, mx = 0, my = 0, tot = 0;
    for (let y = 0; y < h; y += 2) {
      for (let x = 0; x < w; x += 2) {
        tot++;
        const i = (y * w + x) * 4;
        const [ph, ps, pv] = rgbToHsv(data[i], data[i + 1], data[i + 2]);
        if (ps > sm && pv > 0.14 && hueDist(ph, hue) < 22) {
          cnt++; mx += x; my += y;
          if (inBorder(x, y)) edge++;
        }
      }
    }
    if (!cnt) continue;
    const cover = cnt / tot, cx = mx / cnt / w, cy = my / cnt / h;
    if (cover > 0.025 && cover < 0.7 && edge / cnt < 0.4 && Math.abs(cx - 0.5) < 0.28 && Math.abs(cy - 0.55) < 0.3) {
      gH = hue; sMin = sm;
      break;
    }
  }
  if (gH < 0) return false; // no clear garment colour (already black / white / grey, or same colour as the background)

  // 2. mean saturation / brightness of the garment, to keep its shading when we recolour
  let sS = 0, sV = 0, n = 0;
  for (let i = 0; i < data.length; i += 16) {
    const [ph, ps, pv] = rgbToHsv(data[i], data[i + 1], data[i + 2]);
    if (hueDist(ph, gH) < 24 && ps > sMin && pv > 0.12) { sS += ps; sV += pv; n++; }
  }
  if (!n) return false;
  const mS = sS / n, mV = sV / n;
  const satK = achromatic ? 0.06 : Math.min(1.7, Math.max(0.3, tS / mS));
  const valK = Math.min(1.7, Math.max(0.3, tV / mV));

  // 3. work out which pixels are garment (soft edge so there is no halo)
  const wts = new Float32Array(w * h);
  const nearSkinHue = gH < 50 || gH > 318;
  const full = nearSkinHue ? 15 : 22, edgeW = nearSkinHue ? 10 : 14;
  for (let p = 0, i = 0; p < w * h; p++, i += 4) {
    const r = data[i], g = data[i + 1], b = data[i + 2];
    const [ph, ps, pv] = rgbToHsv(r, g, b);
    if (ps <= sMin * 0.8 || pv <= 0.1) continue;
    const d = hueDist(ph, gH);
    if (d > full + edgeW) continue;
    // skin tones of the face / lips / cheeks (top of the photo) are never recoloured
    const cb = 128 - 0.169 * r - 0.331 * g + 0.5 * b, cr = 128 + 0.5 * r - 0.419 * g - 0.081 * b;
    if (cb > 75 && cb < 130 && cr > 132 && cr < 180 && ps < (p < w * h * 0.26 ? 0.68 : 0.45)) continue;
    let wt = d <= full ? 1 : 1 - (d - full) / edgeW;
    if (ps < sMin) wt *= (ps - sMin * 0.8) / (sMin * 0.2);
    if (wt > 0) wts[p] = wt;
  }

  // 4. keep only the big connected garment areas: lips, cheeks, earrings and other small patches stay untouched
  {
    const label = new Int32Array(w * h);
    const sizes = [0];
    const stack = new Int32Array(w * h);
    for (let start = 0; start < w * h; start++) {
      if (wts[start] <= 0.05 || label[start]) continue;
      const id = sizes.length;
      let sp = 0, size = 0;
      stack[sp++] = start; label[start] = id;
      while (sp) {
        const q = stack[--sp]; size++;
        const x = q % w, y = (q - x) / w;
        if (x > 0 && wts[q - 1] > 0.05 && !label[q - 1]) { label[q - 1] = id; stack[sp++] = q - 1; }
        if (x < w - 1 && wts[q + 1] > 0.05 && !label[q + 1]) { label[q + 1] = id; stack[sp++] = q + 1; }
        if (y > 0 && wts[q - w] > 0.05 && !label[q - w]) { label[q - w] = id; stack[sp++] = q - w; }
        if (y < h - 1 && wts[q + w] > 0.05 && !label[q + w]) { label[q + w] = id; stack[sp++] = q + w; }
      }
      sizes.push(size);
    }
    const biggest = Math.max(0, ...sizes);
    const min = Math.max(40, biggest * 0.02);
    const onEdge = new Int32Array(sizes.length);
    for (let p = 0; p < w * h; p++) {
      const x = p % w, y = (p - x) / w;
      if (label[p] && inBorder(x, y)) onEdge[label[p]]++;
    }
    for (let p = 0; p < w * h; p++) {
      const L = label[p];
      if (L && (sizes[L] < min || onEdge[L] / sizes[L] > 0.45)) wts[p] = 0; // tiny patch, or background hugging the edges
    }
  }

  // 5. recolour the garment pixels, keeping the fabric shading
  for (let p = 0; p < w * h; p++) {
    const wt = wts[p];
    if (wt <= 0) continue;
    const i = p * 4;
    const [, ps, pv] = rgbToHsv(data[i], data[i + 1], data[i + 2]);
    let nv;
    if (achromatic && tV > 0.85) nv = Math.min(1, 0.62 + pv * 0.42); // white
    else nv = Math.min(1, pv * valK);
    const ns = Math.min(1, ps * satK);
    const [rr, gg, bb] = hsvToRgb(achromatic ? 0 : tH, ns, nv);
    data[i] = data[i] + (rr - data[i]) * wt;
    data[i + 1] = data[i + 1] + (gg - data[i + 1]) * wt;
    data[i + 2] = data[i + 2] + (bb - data[i + 2]) * wt;
  }
  return true;
}


// ---- clothes detection (MediaPipe, runs in the browser; model downloads once and is cached) ----
const MP_VERSION = '1.3.0';
const MP_WASM = `https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@${MP_VERSION}/wasm`;
const MP_MODEL =
  'https://storage.googleapis.com/mediapipe-models/image_segmenter/selfie_multiclass_256x256/float32/latest/selfie_multiclass_256x256.tflite';
let segmenterPromise = null;
function getSegmenter() {
  if (!segmenterPromise) {
    segmenterPromise = (async () => {
      const { FilesetResolver, ImageSegmenter } = await import('@mediapipe/tasks-vision');
      const fileset = await FilesetResolver.forVisionTasks(MP_WASM);
      const make = (delegate) =>
        ImageSegmenter.createFromOptions(fileset, {
          baseOptions: { modelAssetPath: MP_MODEL, delegate },
          runningMode: 'IMAGE',
          outputCategoryMask: true,
          outputConfidenceMasks: false
        });
      try { return await make('GPU'); } catch { return make('CPU'); }
    })().catch(() => null); // no internet / blocked: fall back to the colour-based method
  }
  return segmenterPromise;
}

const maskCache = new Map(); // photo -> { cat, mw, mh } | null  (independent of the colour chosen)
async function clothesCategories(src, canvas) {
  if (!maskCache.has(src)) {
    maskCache.set(
      src,
      (async () => {
        try {
          const seg = await getSegmenter();
          if (!seg) return null;
          const res = seg.segment(canvas);
          const m = res.categoryMask;
          const out = { cat: new Uint8Array(m.getAsUint8Array()), mw: m.width, mh: m.height };
          res.close();
          return out;
        } catch {
          return null;
        }
      })()
    );
  }
  return maskCache.get(src);
}

// category 4 = clothes. Resize to the photo and grow it a little so the edges of the dress are covered.
function buildClothesMask(info, w, h, grow) {
  const { cat, mw, mh } = info;
  let m = new Float32Array(w * h);
  for (let y = 0; y < h; y++) {
    const my = Math.min(mh - 1, Math.floor((y * mh) / h));
    for (let x = 0; x < w; x++) {
      if (cat[my * mw + Math.min(mw - 1, Math.floor((x * mw) / w))] === 4) m[y * w + x] = 1;
    }
  }
  const r = Math.max(1, Math.round(Math.min(w, h) * grow));
  const t = new Float32Array(w * h);
  for (let y = 0; y < h; y++) { // horizontal max
    for (let x = 0; x < w; x++) {
      let v = 0;
      for (let k = Math.max(0, x - r); k <= Math.min(w - 1, x + r) && !v; k++) v = m[y * w + k];
      t[y * w + x] = v;
    }
  }
  for (let x = 0; x < w; x++) { // vertical max
    for (let y = 0; y < h; y++) {
      let v = 0;
      for (let k = Math.max(0, y - r); k <= Math.min(h - 1, y + r) && !v; k++) v = t[k * w + x];
      m[y * w + x] = v;
    }
  }
  return m;
}

// ---- browser side: load -> recolour -> data URL (cached) ----
const cache = new Map();

function loadImage(src, bust) {
  return new Promise((resolve, reject) => {
    const im = new Image();
    im.crossOrigin = 'anonymous';
    im.onload = () => resolve(im);
    im.onerror = reject;
    im.src = bust ? `${src}${src.includes('?') ? '&' : '?'}_cors=1` : src;
  });
}

// Resolves to a recoloured data URL, or null when this photo can't be recoloured.
export function recolourImage(src, colour, maxDim = 1100) {
  const hex = SWATCHES[String(colour).toLowerCase()];
  if (!hex) return Promise.resolve(null);
  const key = `${src}|${colour}|${maxDim}`;
  if (!cache.has(key)) {
    cache.set(
      key,
      (async () => {
        try {
          let im;
          try {
            im = await loadImage(src, false);
          } catch {
            try {
              im = await loadImage(src, true);
            } catch {
              // the photo's website doesn't allow the browser to read it: load it through a free image proxy
              if (!/^https?:/.test(src)) throw new Error('blocked');
              im = await loadImage(`https://images.weserv.nl/?url=${encodeURIComponent(src)}&w=${maxDim}&output=jpg`, false);
            }
          }
          const k = Math.min(1, maxDim / Math.max(im.naturalWidth, im.naturalHeight));
          const w = Math.round(im.naturalWidth * k), h = Math.round(im.naturalHeight * k);
          const cv = document.createElement('canvas');
          cv.width = w; cv.height = h;
          const ctx = cv.getContext('2d', { willReadFrequently: true });
          ctx.drawImage(im, 0, 0, w, h);
          const px = ctx.getImageData(0, 0, w, h); // throws if the image host blocks CORS
          // 1) clothes mask from the model (protects face, skin, hair, background); 2) else colour-based detection
          let ok = false;
          const info = await clothesCategories(src, cv);
          if (info) {
            const mask = buildClothesMask(info, w, h, 0.006);
            ok = recolourPixels(px.data, w, h, hex, mask);
          }
          if (!ok) ok = recolourPixels(px.data, w, h, hex);
          if (!ok) return null;
          ctx.putImageData(px, 0, 0);
          return cv.toDataURL('image/jpeg', 0.92);
        } catch {
          return null;
        }
      })()
    );
  }
  return cache.get(key);
}
