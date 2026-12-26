import { useEffect, useRef, useState } from 'react';
import { gsap, useGSAP, MOTION, shouldReduceMotion, refreshScrollTriggers } from '../../config/motion';
import { subscribeHeroSwapPaused } from '../../config/heroSnap';

const ASPECT = 1402 / 1122;

const VERT_SRC = `
attribute vec2 aPos;
attribute vec2 aUv;
varying vec2 vUv;
void main() {
  vUv = aUv;
  gl_Position = vec4(aPos, 0.0, 1.0);
}
`;

const FRAG_SRC = `
precision highp float;

uniform sampler2D uA;      // Original portrait (premultiplied RGBA)
uniform sampler2D uB;      // Moon Knight aligned (premultiplied RGBA)
uniform float uP;          // Continuous morph progress: 0.0 = portrait -> 1.0 = Moon Knight
uniform float uStyleMix;   // 0.0 = wrap style (enter), 1.0 = smoke dissolve style (leave) — smoothly blended!
uniform float uSeed;
uniform float uTime;
uniform float uAspect;
uniform float uEyePulse;
uniform vec2 uEyeL;
uniform vec2 uEyeR;

varying vec2 vUv;

float hash1(float n) {
  return fract(sin(n) * 43758.5453123);
}

float hash2(vec2 p) {
  return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
}

float vnoise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(hash2(i + vec2(0.0, 0.0)), hash2(i + vec2(1.0, 0.0)), u.x),
    mix(hash2(i + vec2(0.0, 1.0)), hash2(i + vec2(1.0, 1.0)), u.x),
    u.y
  );
}

float fbm(vec2 p) {
  float v = 0.0;
  float a = 0.5;
  for (int i = 0; i < 4; i++) {
    v += a * vnoise(p);
    p *= 2.03;
    a *= 0.5;
  }
  return v;
}

float eyeGlowMask(vec2 uv) {
  vec2 dL = (uv - uEyeL) * vec2(uAspect, 1.6);
  vec2 dR = (uv - uEyeR) * vec2(uAspect, 1.6);
  float gL = smoothstep(0.075, 0.008, length(dL));
  float gR = smoothstep(0.075, 0.008, length(dR));
  return clamp(gL + gR, 0.0, 1.0);
}

vec2 getEyePinnedUvB(vec2 uv, float pScale) {
  vec2 eyePivot = (uEyeL + uEyeR) * 0.5;
  float s = mix(1.032, 1.045, smoothstep(0.0, 1.0, pScale));
  return clamp((uv - eyePivot) / s + eyePivot, 0.0, 1.0);
}

// Stage 1: Realistic curved 3D bandage wrap + seamless upward armor & cowl sweep
vec4 evaluateWrap(vec2 uv, float p, vec4 texA) {
  vec2 pCenter = (uv - vec2(0.5, 0.68)) * vec2(uAspect, 1.0);
  float stripMix = 0.0;
  float stripShadow = 0.0;
  float tipGlow = 0.0;

  float angA = radians(-24.0);
  float angB = radians(18.0);

  for (int k = 0; k < 9; k++) {
    float fk = float(k);
    float ang = mod(fk, 2.0) < 0.5 ? angA : angB;
    float c = cos(ang);
    float s = sin(ang);
    vec2 r = vec2(c * pCenter.x - s * pCenter.y, s * pCenter.x + c * pCenter.y);

    // Bend strips gently around cylindrical chest & shoulder curvature
    float bodyCurve = -0.055 * (r.x * r.x);
    float delay = (fk / 9.0) * 0.20 + hash1(fk * 17.3 + uSeed * 43.1) * 0.10;
    float local = smoothstep(delay, delay + 0.40, p);
    float frontX = mix(-0.48, 0.52, local);

    float yCenter = mix(-0.20, 0.22, fk / 8.0) + (hash1(fk * 9.1 + uSeed * 19.0) - 0.5) * 0.036;
    float rag = (vnoise(vec2(r.x * 12.0, r.y * 22.0 + fk * 3.7 + uSeed * 11.0)) - 0.5) * 0.026;

    float halfW = 0.056;
    float bandDist = abs(r.y + bodyCurve - yCenter) + rag * 0.55;
    float insideY = 1.0 - smoothstep(halfW - 0.036, halfW + 0.036, bandDist);
    float shadowY = (1.0 - smoothstep(halfW, halfW + 0.048, bandDist)) * (1.0 - insideY);

    float tipDelta = (frontX + rag) - r.x;
    float insideX = smoothstep(-0.052, 0.052, tipDelta);
    float sMask = insideX * insideY;
    stripMix = max(stripMix, sMask);
    stripShadow = max(stripShadow, shadowY * insideX);

    float tipBand = smoothstep(0.0, 0.016, tipDelta) * (1.0 - smoothstep(0.036, 0.068, tipDelta));
    float weave = 0.55 + 0.45 * sin(r.y * 210.0 + r.x * 32.0);
    tipGlow = max(tipGlow, tipBand * insideY * weave * step(0.02, local) * step(local, 0.98));
  }

  float chestBounds = smoothstep(0.50, 0.68, uv.y);
  float torsoSil = clamp(texA.a + smoothstep(0.20, 0.68, p), 0.0, 1.0);
  stripMix *= chestBounds * torsoSil;
  stripShadow *= chestBounds * texA.a;

  // 2. Torso armor fills smoothly from sternum upward
  float torsoP = smoothstep(0.18, 0.76, p);
  float torsoThresh = mix(1.08, 0.38, torsoP);
  float fbTorso = (fbm(uv * 5.8 + uSeed * 5.3) - 0.5) * 0.16;
  float torsoMask = smoothstep(torsoThresh - 0.20, torsoThresh + 0.20, uv.y + fbTorso);

  // 3. Jaw wrap -> visor -> cowl sweep smoothly upward without double-exposure ghosting
  float headP = smoothstep(0.32, 0.98, p);
  float flutter = (vnoise(uv * 8.5 + vec2(0.0, -p * 4.0) + uSeed * 3.1) - 0.5) * 0.010 * (1.0 - headP);
  vec2 uvPinned = getEyePinnedUvB(uv, p);
  vec2 uvB = clamp(uvPinned + vec2(0.0, flutter), 0.0, 1.0);
  vec4 texB = texture2D(uB, uvB);

  float headNoise = (fbm(uv * 6.0 + uSeed * 9.7) - 0.5) * 0.16;
  float headThresh = mix(0.66, -0.18, headP);
  float headZone = 1.0 - smoothstep(0.46, 0.68, uv.y);
  float headMask = headZone * smoothstep(headThresh - 0.20, headThresh + 0.20, uv.y + headNoise);

  // Dissolve outer temple hair cleanly before hood closes
  float templeClip =
    smoothstep(0.36, 0.74, p) *
    smoothstep(0.11, 0.17, abs(uv.x - 0.5)) *
    (1.0 - smoothstep(0.32, 0.44, uv.y));
  vec4 cleanTexA = texA * (1.0 - templeClip);
  // Subtle bandage shadow darkened onto t-shirt under winding strips
  cleanTexA.rgb *= (1.0 - stripShadow * 0.34 * (1.0 - torsoMask));

  float finalSettle = smoothstep(0.86, 1.0, p);
  float m = clamp(max(max(max(stripMix, torsoMask), headMask), finalSettle), 0.0, 1.0);

  vec4 col = mix(cleanTexA, texB, m);
  col.rgb += vec3(0.20, 0.19, 0.18) * tipGlow * texB.a * (1.0 - torsoMask);

  // Soft silver rim light along active hood/armor wrap boundary
  float rimSeam = clamp(m * (1.0 - m) * 4.0, 0.0, 1.0) * (1.0 - finalSettle);
  float rimMist = smoothstep(0.28, 0.78, fbm(uv * 10.0 - vec2(0.0, uTime * 0.7)));
  vec3 silverRim = vec3(0.78, 0.79, 0.76);
  col.rgb = mix(col.rgb, silverRim * col.a, rimSeam * rimMist * 0.34);

  // Eyes ignite gently as mask closes
  float eyeFlash = smoothstep(0.78, 0.90, p) * (1.0 - smoothstep(0.94, 1.0, p));
  col.rgb += vec3(eyeFlash * 0.38) * eyeGlowMask(uvPinned) * col.a;

  return col;
}

// Stage 2: Volumetric curl-smoke top-down dissolve (zero lingering outer halo)
vec4 evaluateSmoke(vec2 uv, float p, vec4 texA) {
  float dissolve = 1.0 - p; // 0.0 at Moon Knight -> 1.0 at portrait
  float nCurl = fbm(uv * vec2(3.1, 4.1) + vec2(0.0, -uTime * 0.55) + uSeed * 7.0);
  float nDetail = fbm(uv * vec2(8.0, 9.0) + vec2(uTime * 0.2, -uTime * 1.15) + uSeed * 4.2);

  vec2 uvPinned = getEyePinnedUvB(uv, p);
  vec2 uvSmoke = clamp(uvPinned + vec2((nDetail - 0.5) * 0.028, nDetail * 0.052), 0.0, 1.0);
  vec4 texB = texture2D(uB, uvPinned);
  vec4 texBSmoke = texture2D(uB, uvSmoke);

  // Outer hood/cape borders beyond Sumit's silhouette vaporize slightly first so no ghost hangs behind hair
  float outerHalo = max(0.0, texBSmoke.a - texA.a);
  float d = nCurl * 0.60 + (1.0 - uv.y) * 0.40 - outerHalo * 0.20;
  float thresh = mix(1.04, -0.18, dissolve);
  float edgeWidth = 0.28;

  float maskKeep = 1.0 - smoothstep(thresh - edgeWidth * 0.55, thresh + edgeWidth * 0.55, d);

  float bandDist = abs(d - thresh);
  float inBand = 1.0 - smoothstep(0.0, edgeWidth * 1.55, bandDist);
  float chestBoost = smoothstep(0.42, 0.90, uv.y) * 0.36;
  float fadeEnd = 1.0 - smoothstep(0.72, 1.0, dissolve);
  float smokeDensity = clamp(inBand * (0.56 + 0.44 * smoothstep(0.20, 0.76, nDetail) + chestBoost) * fadeEnd, 0.0, 0.92);

  // Outer temple curls fade naturally alongside local smoke mask
  float hairSuppress = (1.0 - maskKeep) * smoothstep(0.0, 0.48, p) * smoothstep(0.11, 0.17, abs(uv.x - 0.5)) * (1.0 - smoothstep(0.32, 0.44, uv.y));
  vec4 cleanTexA = texA * (1.0 - hairSuppress);

  vec4 maskSample = mix(texB, texBSmoke, clamp(inBand * 0.85, 0.0, 1.0));
  vec4 baseCol = mix(cleanTexA, maskSample, maskKeep);

  // Two-tone sunlit silver + charcoal volumetric curl smoke
  float figAlpha = max(cleanTexA.a, texBSmoke.a);
  vec3 smokeDark = vec3(0.50, 0.51, 0.49);
  vec3 smokeLight = vec3(0.84, 0.85, 0.82);
  vec3 smokeColRGB = mix(smokeDark, smokeLight, smoothstep(0.28, 0.72, nDetail));
  float sAlpha = 0.65 * figAlpha;
  vec4 smokeCol = vec4(smokeColRGB * sAlpha, sAlpha);
  vec4 overCol = smokeCol + baseCol * (1.0 - sAlpha);

  return mix(baseCol, overCol, smokeDensity);
}

void main() {
  vec4 texA = texture2D(uA, vUv);

  // Clean resting original portrait
  if (uP <= 0.001) {
    gl_FragColor = texA;
    return;
  }

  // Sharp held Moon Knight (+1.05x eye-pinned scale + living eye glow pulse)
  if (uP >= 0.999) {
    vec2 uvFull = getEyePinnedUvB(vUv, 1.0);
    vec4 texB = texture2D(uB, uvFull);
    float eg = eyeGlowMask(uvFull) * uEyePulse * 0.085;
    texB.rgb += vec3(eg) * texB.a;
    gl_FragColor = texB;
    return;
  }

  // Seamless cross-blend between Wrap style and Smoke dissolve style prevents any mid-flight pop
  vec4 wrapCol = uStyleMix < 0.999 ? evaluateWrap(vUv, uP, texA) : vec4(0.0);
  vec4 smokeCol = uStyleMix > 0.001 ? evaluateSmoke(vUv, uP, texA) : vec4(0.0);
  vec4 outCol = mix(wrapCol, smokeCol, smoothstep(0.0, 1.0, uStyleMix));

  gl_FragColor = outCol;
}
`;

function compileShader(gl, type, src) {
  const sh = gl.createShader(type);
  if (!sh) throw new Error('Unable to create WebGL shader');
  gl.shaderSource(sh, src);
  gl.compileShader(sh);
  if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
    const info = gl.getShaderInfoLog(sh) || 'Shader compile failed';
    gl.deleteShader(sh);
    throw new Error(info);
  }
  return sh;
}

function loadHeroImage(webpUrl, pngFallback) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.decoding = 'async';
    if ('fetchPriority' in img) img.fetchPriority = 'high';
    img.onload = async () => {
      try {
        if (typeof img.decode === 'function') await img.decode();
      } catch {
        // decode fallback
      }
      if (typeof createImageBitmap === 'function') {
        try {
          const bmp = await createImageBitmap(img, {
            resizeWidth: 1120,
            resizeHeight: 896,
            resizeQuality: 'medium',
            premultiplyAlpha: 'premultiply',
          });
          resolve({ source: bmp, premultiplied: true });
          return;
        } catch {
          // fallback to HTMLImageElement
        }
      }
      resolve({ source: img, premultiplied: false });
    };
    img.onerror = () => {
      if (img.src.endsWith('.png')) {
        reject(new Error(`Failed to load ${webpUrl} and ${pngFallback}`));
        return;
      }
      img.src = pngFallback;
    };
    img.src = webpUrl;
  });
}

let warmedImgAPromise = null;
let warmedImgBPromise = null;
function getHeroImgAPromise() {
  if (!warmedImgAPromise) {
    warmedImgAPromise = loadHeroImage('/hero/me-cutout.webp', '/hero/me-cutout.png');
  }
  return warmedImgAPromise;
}
function getHeroImgBPromise() {
  if (!warmedImgBPromise) {
    warmedImgBPromise = loadHeroImage('/hero/moonknight-aligned.webp', '/hero/moonknight-aligned.png');
  }
  return warmedImgBPromise;
}

if (typeof window !== 'undefined') {
  getHeroImgAPromise().catch(() => { });
}

// High-FPS GPU-friendly atmospheric overlay (no expensive ctx.filter blur stutter on mobile)
function drawClothAndSmoke(ctx, w, h, ribbons, puffs, particles, nowSec) {
  ctx.clearRect(0, 0, w, h);
  if (!w || !h) return false;
  let anyActive = false;

  // 1. Multi-layered soft volumetric smoke plumes
  if (puffs.length) {
    ctx.save();
    for (const pf of puffs) {
      const t = (nowSec - pf.startTime) / pf.duration;
      if (t < 0 || t > 1) continue;
      anyActive = true;
      const ease = 1 - Math.pow(1 - t, 2);
      const wobble = Math.sin(t * Math.PI * 2 + pf.phase) * 0.015;
      const cx = (pf.x + pf.vx * ease + wobble) * w;
      const cy = (pf.y + pf.vy * ease) * h;
      const r = pf.radius * (0.65 + ease * 0.95);
      const alpha = Math.sin(t * Math.PI) * pf.alpha;
      const grad = ctx.createRadialGradient(cx, cy, 0, cx, cy, r);
      grad.addColorStop(0, `rgba(130, 132, 126, ${(alpha * 0.85).toFixed(3)})`);
      grad.addColorStop(0.45, `rgba(154, 156, 150, ${(alpha * 0.45).toFixed(3)})`);
      grad.addColorStop(0.78, `rgba(168, 170, 164, ${(alpha * 0.14).toFixed(3)})`);
      grad.addColorStop(1, 'rgba(168, 170, 164, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  // 2. Subtle illuminated ash / linen micro-particles drifting upward
  if (particles.length) {
    ctx.save();
    for (const pt of particles) {
      const t = (nowSec - pt.startTime) / pt.duration;
      if (t < 0 || t > 1) continue;
      anyActive = true;
      const px = (pt.x + pt.vx * t + Math.sin(t * Math.PI * 2 + pt.phase) * 0.016) * w;
      const py = (pt.y + pt.vy * t) * h;
      const a = Math.sin(t * Math.PI) * pt.alpha;
      ctx.fillStyle = `rgba(222, 224, 218, ${a.toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(px, py, pt.size, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  // 3. Soft feathered curling cloth ribbons (double-pass soft glow + core spine, crisp 60fps everywhere)
  if (ribbons.length) {
    ctx.save();

    for (const rb of ribbons) {
      const t = (nowSec - rb.startTime) / rb.duration;
      if (t < 0 || t > 1) continue;
      anyActive = true;

      const alpha = (1 - Math.pow(t, 1.35)) * 0.86;
      if (alpha <= 0.01) continue;

      const easeT = 1 - Math.pow(1 - t, 2.2);
      const sx = (rb.baseX + rb.driftX * easeT) * w;
      const sy = (rb.baseY + rb.driftY * easeT) * h;
      const cx = sx + rb.dirX * rb.curveAmp * (0.6 + 0.5 * easeT);
      const cy = sy - rb.len * 0.45;
      const ex = sx + rb.dirX * rb.spreadX * easeT + Math.sin(rb.phase + t * 5.0) * 28;
      const ey = sy - rb.len * (0.55 + 0.45 * easeT);

      const steps = 16;
      const outerL = [];
      const outerR = [];
      const coreL = [];
      const coreR = [];
      const spinePts = [];

      for (let s = 0; s <= steps; s++) {
        const u = s / steps;
        const inv = 1 - u;
        const px =
          inv * inv * sx +
          2 * inv * u * cx +
          u * u * ex +
          Math.sin(u * Math.PI * 2.2 + rb.phase + t * 4.5) * 14 * u;
        const py = inv * inv * sy + 2 * inv * u * cy + u * u * ey;

        const dux = 2 * inv * (cx - sx) + 2 * u * (ex - cx);
        const duy = 2 * inv * (cy - sy) + 2 * u * (ey - cy);
        const len = Math.hypot(dux, duy) || 1;
        const nx = -duy / len;
        const ny = dux / len;

        const halfCore = rb.baseWidth * 0.42 * (1 - u * 0.92) * (0.85 + 0.25 * Math.sin(u * Math.PI));
        const halfOuter = halfCore * 1.45;
        outerL.push([px + nx * halfOuter, py + ny * halfOuter]);
        outerR.push([px - nx * halfOuter, py - ny * halfOuter]);
        coreL.push([px + nx * halfCore, py + ny * halfCore]);
        coreR.push([px - nx * halfCore, py - ny * halfCore]);
        spinePts.push([px, py]);
      }

      // Feathered smoky aura
      const gradAura = ctx.createLinearGradient(sx, sy, ex, ey);
      gradAura.addColorStop(0, `rgba(140, 142, 136, ${(0.36 * alpha).toFixed(3)})`);
      gradAura.addColorStop(0.6, `rgba(160, 162, 156, ${(0.2 * alpha).toFixed(3)})`);
      gradAura.addColorStop(1, 'rgba(160, 162, 156, 0)');
      ctx.fillStyle = gradAura;
      ctx.beginPath();
      ctx.moveTo(outerL[0][0], outerL[0][1]);
      for (let s = 1; s <= steps; s++) ctx.lineTo(outerL[s][0], outerL[s][1]);
      for (let s = steps; s >= 0; s--) ctx.lineTo(outerR[s][0], outerR[s][1]);
      ctx.closePath();
      ctx.fill();

      // Core ribbon body
      const gradCore = ctx.createLinearGradient(sx, sy, ex, ey);
      gradCore.addColorStop(0, `rgba(122, 124, 118, ${(0.78 * alpha).toFixed(3)})`);
      gradCore.addColorStop(0.55, `rgba(150, 152, 146, ${(0.48 * alpha).toFixed(3)})`);
      gradCore.addColorStop(1, 'rgba(150, 152, 146, 0)');
      ctx.fillStyle = gradCore;
      ctx.beginPath();
      ctx.moveTo(coreL[0][0], coreL[0][1]);
      for (let s = 1; s <= steps; s++) ctx.lineTo(coreL[s][0], coreL[s][1]);
      for (let s = steps; s >= 0; s--) ctx.lineTo(coreR[s][0], coreR[s][1]);
      ctx.closePath();
      ctx.fill();

      // Subtle sunlit linen highlight ridge
      ctx.strokeStyle = `rgba(226, 228, 222, ${(0.38 * alpha).toFixed(3)})`;
      ctx.lineWidth = Math.max(1.2, rb.baseWidth * 0.06);
      ctx.beginPath();
      ctx.moveTo(spinePts[0][0], spinePts[0][1]);
      for (let s = 1; s <= steps; s++) ctx.lineTo(spinePts[s][0], spinePts[s][1]);
      ctx.stroke();
    }

    ctx.restore();
  }

  return anyActive;
}

function buildAlphaMask(imgA, imgB) {
  const mw = 140;
  const mh = 112;
  const canvas = document.createElement('canvas');
  canvas.width = mw;
  canvas.height = mh;
  const ctx = canvas.getContext('2d', { willReadFrequently: true });
  if (!ctx) return null;

  ctx.clearRect(0, 0, mw, mh);
  ctx.drawImage(imgA, 0, 0, mw, mh);
  const dataA = ctx.getImageData(0, 0, mw, mh).data;

  ctx.clearRect(0, 0, mw, mh);
  ctx.drawImage(imgB, 0, 0, mw, mh);
  const dataB = ctx.getImageData(0, 0, mw, mh).data;

  const union = new Uint8Array(mw * mh);
  for (let i = 0; i < mw * mh; i++) {
    union[i] = Math.max(dataA[i * 4 + 3], dataB[i * 4 + 3]);
  }
  return { w: mw, h: mh, data: union };
}

export default function HeroSwap({ preloaderDone = true }) {
  const wrapRef = useRef(null);
  const swayRef = useRef(null);
  const glCanvasRef = useRef(null);
  const ribbonCanvasRef = useRef(null);
  const posterRef = useRef(null);
  const fallbackFaceRef = useRef(null);
  const fallbackMaskRef = useRef(null);

  const [useCssFallback, setUseCssFallback] = useState(false);

  // Adaptive supersampled backing canvas + redraw on window resize
  useEffect(() => {
    const wrap = wrapRef.current;
    const glC = glCanvasRef.current;
    const rbC = ribbonCanvasRef.current;
    if (!wrap || !glC || !rbC || useCssFallback) return undefined;

    const resize = () => {
      const rect = wrap.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const isMobile = window.innerWidth < 768;
      const maxDpr = isMobile ? MOTION.heroSwap.dprMaxMobile : MOTION.heroSwap.dprMaxDesktop;
      const renderScale = Math.min(window.devicePixelRatio || 1, maxDpr);
      const pw = Math.min(2103, Math.max(1, Math.round(rect.width * renderScale)));
      const ph = Math.min(1683, Math.max(1, Math.round(rect.height * renderScale)));
      if (glC.width !== pw || glC.height !== ph) {
        glC.width = pw;
        glC.height = ph;
      }
      if (rbC.width !== pw || rbC.height !== ph) {
        rbC.width = pw;
        rbC.height = ph;
      }
      window.__heroSwapTl?.requestRedraw?.();
    };

    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(wrap);
    window.addEventListener('resize', resize, { passive: true });
    return () => {
      ro.disconnect();
      window.removeEventListener('resize', resize);
    };
  }, [useCssFallback]);

  useGSAP(
    () => {
      if (!preloaderDone) return undefined;
      const wrap = wrapRef.current;
      const swayEl = swayRef.current;
      if (!wrap || !swayEl) return undefined;

      let disposed = false;
      const cfg = MOTION.heroSwap;
      const stage = wrap.closest('.hero-stage') || wrap;
      const reduceMotionPref = shouldReduceMotion();

      const anim = {
        progress: 0, // 0 = original portrait, 1 = Moon Knight
        styleMix: 0, // 0 = Wrap bandages, 1 = Smoke dissolve (smoothly blended -> ZERO interrupt pops)
        seed: Math.random() * 10,
        eyePulse: 0,
      };

      let activeRibbons = [];
      let activePuffs = [];
      let activeParticles = [];
      let progressTween = null;
      let styleTween = null;
      let idleSwayTween = null;
      let eyePulseTween = null;
      let hovered = false;
      let hitMask = null;
      let visibleInViewport = true;
      let externalPaused = false;
      let needsRender = true;
      let leaveDebounce = null;
      let cachedRect = null;
      const invalidateRect = () => {
        cachedRect = null;
      };

      const glCanvas = glCanvasRef.current;
      const rbCanvas = ribbonCanvasRef.current;
      const rbCtx = rbCanvas?.getContext('2d') || null;

      let gl = null;
      let prog = null;
      let vbo = null;
      let texA = null;
      let texB = null;
      let locs = null;
      let fallbackMode = false;
      let tickUnsub = null;
      let uploadTexFn = null;
      let loadedImgA = null;
      let texBRequested = false;
      const ensureTexB = () => {
        if (texB || texBRequested || !gl || !uploadTexFn) return;
        texBRequested = true;
        getHeroImgBPromise()
          .then((resB) => {
            if (disposed || !gl) return;
            texB = uploadTexFn(resB, 1);
            if (!hitMask && loadedImgA) {
              hitMask = buildAlphaMask(loadedImgA.source, resB.source);
            }
            if (anim.progress > 0.001) {
              needsRender = true;
              renderFrame(true);
            }
          })
          .catch(() => { });
      };

      const initWebGL = (resA, resB = null) => {
        try {
          if (!glCanvas) throw new Error('WebGL canvas missing');
          const glOpts = {
            alpha: true,
            premultipliedAlpha: true,
            antialias: true,
            powerPreference: 'high-performance',
          };
          gl =
            glCanvas.getContext('webgl2', glOpts) ||
            glCanvas.getContext('webgl', glOpts) ||
            glCanvas.getContext('experimental-webgl', glOpts);
          if (!gl) throw new Error('WebGL context unavailable');

          const isWebGL2 =
            typeof WebGL2RenderingContext !== 'undefined' && gl instanceof WebGL2RenderingContext;
          const anisoExt =
            gl.getExtension('EXT_texture_filter_anisotropic') ||
            gl.getExtension('WEBKIT_EXT_texture_filter_anisotropic') ||
            gl.getExtension('MOZ_EXT_texture_filter_anisotropic');

          const vs = compileShader(gl, gl.VERTEX_SHADER, VERT_SRC);
          const fs = compileShader(gl, gl.FRAGMENT_SHADER, FRAG_SRC);
          prog = gl.createProgram();
          if (!prog) throw new Error('Unable to create WebGL program');
          gl.attachShader(prog, vs);
          gl.attachShader(prog, fs);
          gl.linkProgram(prog);
          gl.deleteShader(vs);
          gl.deleteShader(fs);

          if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
            throw new Error(gl.getProgramInfoLog(prog) || 'Program link failed');
          }

          gl.useProgram(prog);

          const verts = new Float32Array([
            -1, -1, 0, 1,
            1, -1, 1, 1,
            -1, 1, 0, 0,
            1, 1, 1, 0,
          ]);
          vbo = gl.createBuffer();
          gl.bindBuffer(gl.ARRAY_BUFFER, vbo);
          gl.bufferData(gl.ARRAY_BUFFER, verts, gl.STATIC_DRAW);

          const aPos = gl.getAttribLocation(prog, 'aPos');
          const aUv = gl.getAttribLocation(prog, 'aUv');
          gl.enableVertexAttribArray(aPos);
          gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 16, 0);
          gl.enableVertexAttribArray(aUv);
          gl.vertexAttribPointer(aUv, 2, gl.FLOAT, false, 16, 8);

          const uploadTex = (texData, unit) => {
            const tex = gl.createTexture();
            gl.activeTexture(gl.TEXTURE0 + unit);
            gl.bindTexture(gl.TEXTURE_2D, tex);
            gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, !texData.premultiplied);
            gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
            gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
            gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
            gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
            gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, texData.source);
            gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
            if (isWebGL2 && anisoExt) {
              const maxAniso = Math.min(
                4,
                gl.getParameter(anisoExt.MAX_TEXTURE_MAX_ANISOTROPY_EXT) || 2
              );
              gl.texParameterf(gl.TEXTURE_2D, anisoExt.TEXTURE_MAX_ANISOTROPY_EXT, maxAniso);
            }
            return tex;
          };

          uploadTexFn = uploadTex;
          texA = uploadTex(resA, 0);
          if (resB) {
            texB = uploadTex(resB, 1);
          }

          locs = {
            uA: gl.getUniformLocation(prog, 'uA'),
            uB: gl.getUniformLocation(prog, 'uB'),
            uP: gl.getUniformLocation(prog, 'uP'),
            uStyleMix: gl.getUniformLocation(prog, 'uStyleMix'),
            uSeed: gl.getUniformLocation(prog, 'uSeed'),
            uTime: gl.getUniformLocation(prog, 'uTime'),
            uAspect: gl.getUniformLocation(prog, 'uAspect'),
            uEyePulse: gl.getUniformLocation(prog, 'uEyePulse'),
            uEyeL: gl.getUniformLocation(prog, 'uEyeL'),
            uEyeR: gl.getUniformLocation(prog, 'uEyeR'),
          };

          gl.uniform1i(locs.uA, 0);
          gl.uniform1i(locs.uB, 1);
          gl.uniform1f(locs.uAspect, ASPECT);
          gl.uniform2f(locs.uEyeL, cfg.eyeLeft[0], cfg.eyeLeft[1]);
          gl.uniform2f(locs.uEyeR, cfg.eyeRight[0], cfg.eyeRight[1]);
        } catch (err) {
          console.error('[HeroSwap] WebGL init failed, enabling CSS fallback:', err);
          fallbackMode = true;
          setUseCssFallback(true);
        }
      };

      const spawnRibbonsAndSmoke = (withRibbons = true) => {
        const isMobile = window.innerWidth < 768;
        const rect = wrap.getBoundingClientRect();
        const scale = Math.max(0.55, (rect.height || 634) / 634);
        const nowSec = performance.now() / 1000;

        if (withRibbons) {
          const count = isMobile ? cfg.ribbonsMobile : cfg.ribbonsDesktop;
          const ribs = [];
          for (let i = 0; i < count; i++) {
            const isLeft = i % 2 === 0;
            const baseX = (isLeft ? 0.35 : 0.65) + (Math.random() - 0.5) * 0.06;
            const baseY = 0.40 + Math.random() * 0.16;
            const dur = cfg.ribbonDurMin + Math.random() * (cfg.ribbonDurMax - cfg.ribbonDurMin);
            const len = (cfg.ribbonLenMin + Math.random() * (cfg.ribbonLenMax - cfg.ribbonLenMin)) * scale * 0.72;
            const baseWidth =
              (cfg.ribbonWidthMin + Math.random() * (cfg.ribbonWidthMax - cfg.ribbonWidthMin)) * scale;
            ribs.push({
              baseX,
              baseY,
              dirX: isLeft ? -1 : 1,
              driftX: (isLeft ? -0.05 : 0.05) + (Math.random() - 0.5) * 0.03,
              driftY: -0.05 - Math.random() * 0.04,
              spreadX: (165 + Math.random() * 125) * scale,
              len,
              baseWidth,
              curveAmp: (75 + Math.random() * 80) * scale,
              phase: Math.random() * Math.PI * 2,
              duration: dur,
              startTime: nowSec + i * cfg.ribbonStagger,
            });
          }
          activeRibbons = ribs;
        }

        const puffCount = isMobile ? cfg.smokePuffsMobile : cfg.smokePuffsDesktop;
        const puffs = [];
        for (let i = 0; i < puffCount; i++) {
          const isLeft = i % 2 === 0;
          puffs.push({
            x: 0.32 + Math.random() * 0.36,
            y: withRibbons ? 0.30 + Math.random() * 0.44 : 0.54 + Math.random() * 0.30,
            vx: (isLeft ? -1 : 1) * (0.03 + Math.random() * 0.045),
            vy: -0.08 - Math.random() * 0.085,
            radius: (48 + Math.random() * 68) * scale,
            alpha: withRibbons ? 0.48 : 0.30,
            phase: Math.random() * Math.PI * 2,
            duration: 0.36 + Math.random() * 0.16,
            startTime: nowSec + i * 0.014,
          });
        }
        activePuffs = puffs;

        const partCount = isMobile ? cfg.particlesMobile : cfg.particlesDesktop;
        const parts = [];
        for (let i = 0; i < partCount; i++) {
          const isLeft = i % 2 === 0;
          parts.push({
            x: 0.28 + Math.random() * 0.44,
            y: 0.34 + Math.random() * 0.48,
            vx: (isLeft ? -1 : 1) * (0.02 + Math.random() * 0.045),
            vy: -0.14 - Math.random() * 0.14,
            size: (1.1 + Math.random() * 2.0) * scale,
            alpha: 0.34 + Math.random() * 0.32,
            phase: Math.random() * Math.PI * 2,
            duration: 0.38 + Math.random() * 0.18,
            startTime: nowSec + Math.random() * 0.12,
          });
        }
        activeParticles = parts;
      };

      const setIdleGiggleActive = (active) => {
        if (!swayEl || reduceMotionPref) return;
        if (active) {
          gsap.set(swayEl, { transformOrigin: '50% 85%' });
          idleSwayTween?.kill();
          idleSwayTween = gsap.to(swayEl, {
            rotation: cfg.idleGiggleDeg,
            y: cfg.idleGiggleY,
            duration: cfg.idleGiggleDuration * 0.5,
            ease: 'sine.inOut',
            overwrite: 'auto',
            onComplete: () => {
              if (disposed || hovered) return;
              idleSwayTween = gsap.fromTo(
                swayEl,
                { rotation: cfg.idleGiggleDeg, y: cfg.idleGiggleY },
                {
                  rotation: -cfg.idleGiggleDeg,
                  y: -cfg.idleGiggleY,
                  duration: cfg.idleGiggleDuration,
                  repeat: -1,
                  yoyo: true,
                  ease: 'sine.inOut',
                }
              );
            },
          });
        } else {
          idleSwayTween?.kill();
          idleSwayTween = null;
          gsap.to(swayEl, {
            rotation: 0,
            y: 0,
            duration: 0.22,
            ease: 'power2.out',
            overwrite: 'auto',
          });
        }
      };

      const runCssFallbackStep = () => {
        if (!fallbackMode) return;
        const faceEl = fallbackFaceRef.current;
        const maskEl = fallbackMaskRef.current;
        if (!faceEl || !maskEl) return;

        const p = anim.progress;
        gsap.set(faceEl, { opacity: Math.max(0, 1 - p * 1.15) });
        if (p <= 0.005) {
          gsap.set(maskEl, {
            opacity: 0,
            scale: 1,
            transformOrigin: '50% 37%',
            clipPath: 'inset(100% 0 0 0)',
            filter: 'none',
          });
        } else {
          const topPct = Math.max(0, Math.round((1 - p) * 100));
          gsap.set(maskEl, {
            opacity: Math.min(1, p * 1.15),
            scale: 1 + 0.05 * p,
            transformOrigin: '50% 37%',
            clipPath: `inset(${topPct}% 0 0 0)`,
            filter: `brightness(${1 + anim.eyePulse * 0.06})`,
          });
        }
      };

      const renderFrame = (forceInitial = false) => {
        if (disposed || (!forceInitial && (!visibleInViewport || externalPaused))) return;
        const nowSec = performance.now() / 1000;

        const isAnimatingOverlay =
          activeRibbons.length > 0 || activePuffs.length > 0 || activeParticles.length > 0;
        const isMoving = Boolean(progressTween?.isActive() || styleTween?.isActive());
        const isHoldingMoonKnight = anim.progress >= 0.999;
        if (!needsRender && !isAnimatingOverlay && !isMoving && !isHoldingMoonKnight) return;
        needsRender = false;

        if (!fallbackMode && gl && locs) {
          if (anim.progress > 0.001) ensureTexB();
          gl.viewport(0, 0, glCanvas.width, glCanvas.height);
          gl.clearColor(0, 0, 0, 0);
          gl.clear(gl.COLOR_BUFFER_BIT);
          gl.uniform1f(locs.uP, anim.progress);
          gl.uniform1f(locs.uStyleMix, anim.styleMix);
          gl.uniform1f(locs.uSeed, anim.seed);
          gl.uniform1f(locs.uTime, nowSec);
          gl.uniform1f(locs.uEyePulse, anim.eyePulse);
          gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
        }

        if (rbCtx && rbCanvas) {
          const dpr = rbCanvas.width / (wrap.clientWidth || 1);
          rbCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
          const stillGoing = drawClothAndSmoke(
            rbCtx,
            wrap.clientWidth,
            wrap.clientHeight,
            activeRibbons,
            activePuffs,
            activeParticles,
            nowSec
          );
          if (!stillGoing) {
            activeRibbons = [];
            activePuffs = [];
            activeParticles = [];
          }
        }
      };

      const startWrapIn = () => {
        ensureTexB();
        progressTween?.kill();
        styleTween?.kill();
        setIdleGiggleActive(false);

        if (anim.progress <= 0.02) {
          anim.seed = Math.random() * 10;
          anim.styleMix = 0;
        } else {
          // Smoothly blend back toward wrap style if interrupting mid-smoke dissolve
          styleTween = gsap.to(anim, {
            styleMix: 0,
            duration: cfg.styleBlendDuration,
            ease: 'power2.out',
            onUpdate: () => {
              needsRender = true;
            },
          });
        }

        if (anim.progress < 0.75) {
          spawnRibbonsAndSmoke(false);
        }

        const remaining = Math.max(0.08, 1 - anim.progress);
        needsRender = true;
        progressTween = gsap.to(anim, {
          progress: 1,
          duration: Math.max(0.14, cfg.wrapDuration * remaining),
          ease: cfg.easeWrap,
          onUpdate: () => {
            needsRender = true;
            runCssFallbackStep();
          },
          onComplete: () => {
            anim.progress = 1;
            progressTween = null;
            needsRender = true;
            runCssFallbackStep();
          },
        });
      };

      const startSmokeOut = () => {
        progressTween?.kill();
        styleTween?.kill();

        if (anim.progress >= 0.96) {
          anim.seed = Math.random() * 10;
          anim.styleMix = 1;
        } else {
          styleTween = gsap.to(anim, {
            styleMix: 1,
            duration: cfg.styleBlendDuration,
            ease: 'power2.out',
            onUpdate: () => {
              needsRender = true;
            },
          });
        }

        if (anim.progress > 0.12) {
          spawnRibbonsAndSmoke(anim.progress >= 0.35);
        }

        const dur = Math.max(0.16, cfg.smokeDuration * Math.max(0.15, anim.progress));
        needsRender = true;
        progressTween = gsap.to(anim, {
          progress: 0,
          duration: dur,
          ease: cfg.easeSmoke,
          onUpdate: () => {
            needsRender = true;
            runCssFallbackStep();
          },
          onComplete: () => {
            anim.progress = 0;
            anim.styleMix = 0;
            progressTween = null;
            needsRender = true;
            runCssFallbackStep();
            if (!hovered && visibleInViewport && !externalPaused) {
              setIdleGiggleActive(true);
            }
          },
        });
      };

      const setHoverState = (next) => {
        if (next === hovered) return;
        hovered = next;
        if (hovered) startWrapIn();
        else startSmokeOut();
      };

      const isOverSilhouette = (clientX, clientY) => {
        const rect = cachedRect || (cachedRect = wrap.getBoundingClientRect());
        if (!rect.width || !rect.height) return false;
        const nx = (clientX - rect.left) / rect.width;
        const ny = (clientY - rect.top) / rect.height;
        if (nx < 0 || nx > 1 || ny < 0 || ny > 1) return false;
        if (!hitMask) return true;
        const px = Math.min(hitMask.w - 1, Math.max(0, Math.floor(nx * hitMask.w)));
        const py = Math.min(hitMask.h - 1, Math.max(0, Math.floor(ny * hitMask.h)));
        return hitMask.data[py * hitMask.w + px] > 18;
      };

      const onPointerMove = (e) => {
        if (e.pointerType === 'touch') return;
        const hit = isOverSilhouette(e.clientX, e.clientY);
        if (hit) {
          if (leaveDebounce) {
            clearTimeout(leaveDebounce);
            leaveDebounce = null;
          }
          setHoverState(true);
        } else if (hovered && !leaveDebounce) {
          leaveDebounce = setTimeout(() => {
            leaveDebounce = null;
            setHoverState(false);
          }, 45);
        }
      };

      const onPointerLeave = (e) => {
        if (e.pointerType === 'touch') return;
        if (leaveDebounce) {
          clearTimeout(leaveDebounce);
          leaveDebounce = null;
        }
        setHoverState(false);
      };

      const onTap = (e) => {
        if (e.target.closest('a, button')) return;
        const isCoarse = window.matchMedia('(hover: none), (pointer: coarse)').matches;
        if (!isCoarse && window.innerWidth >= 768) return;
        if (!isOverSilhouette(e.clientX, e.clientY)) return;
        ensureTexB();
        setHoverState(!hovered);
      };

      const initInteractionsAndIdle = () => {
        if (disposed) return;

        eyePulseTween = gsap.to(anim, {
          eyePulse: 1,
          duration: cfg.eyeGlowDuration * 0.5,
          repeat: -1,
          yoyo: true,
          ease: 'sine.inOut',
          onUpdate: () => {
            if (anim.progress >= 0.999) needsRender = true;
          },
        });

        setIdleGiggleActive(true);

        window.__heroSwapTl = {
          hoverIn: () => setHoverState(true),
          hoverOut: () => setHoverState(false),
          requestRedraw: () => {
            needsRender = true;
            renderFrame();
          },
          getState: () => ({
            progress: anim.progress,
            styleMix: anim.styleMix,
            hovered,
          }),
          setPreview: (p, styleMix = 0) => {
            if (p > 0.001) ensureTexB();
            progressTween?.kill();
            styleTween?.kill();
            anim.progress = p;
            anim.styleMix = styleMix;
            anim.eyePulse = p >= 0.95 ? 0.85 : 0;
            if (styleMix > 0.5 && p < 0.9 && activeRibbons.length === 0) {
              spawnRibbonsAndSmoke(true);
            }
            if (p > 0.02) setIdleGiggleActive(false);
            needsRender = true;
            renderFrame();
          },
        };

        const onTick = () => renderFrame();
        gsap.ticker.add(onTick);
        tickUnsub = () => gsap.ticker.remove(onTick);

        anim.progress = 0;
        anim.styleMix = 0;
        needsRender = true;
        renderFrame(true);
        if (posterRef.current) {
          posterRef.current.style.opacity = '0';
          posterRef.current.style.visibility = 'hidden';
        }
      };

      let visObserver = null;
      if (typeof IntersectionObserver !== 'undefined') {
        visObserver = new IntersectionObserver(
          (entries) => {
            const entry = entries[0];
            if (!entry) return;
            visibleInViewport = entry.intersectionRatio >= MOTION.heroSwap.visibilityThreshold;
            if (visibleInViewport) {
              needsRender = true;
              eyePulseTween?.resume();
              if (!hovered && anim.progress <= 0.02) setIdleGiggleActive(true);
            } else {
              eyePulseTween?.pause();
              idleSwayTween?.pause();
            }
          },
          { threshold: [0, MOTION.heroSwap.visibilityThreshold, 0.5] }
        );
        visObserver.observe(stage);
      }

      const unsubExternal = subscribeHeroSwapPaused((paused) => {
        externalPaused = paused;
        if (paused) {
          if (leaveDebounce) {
            clearTimeout(leaveDebounce);
            leaveDebounce = null;
          }
          if (hovered) {
            hovered = false;
            progressTween?.kill();
            styleTween?.kill();
            anim.progress = 0;
            anim.styleMix = 0;
            runCssFallbackStep();
            needsRender = true;
            renderFrame(true);
          }
          eyePulseTween?.pause();
          idleSwayTween?.pause();
        } else {
          needsRender = true;
          eyePulseTween?.resume();
          if (!hovered && visibleInViewport && anim.progress <= 0.02) {
            setIdleGiggleActive(true);
          }
          renderFrame(true);
        }
      });

      const onContextLost = (e) => {
        e.preventDefault();
        externalPaused = true;
      };
      const onContextRestored = () => {
        Promise.all([getHeroImgAPromise(), getHeroImgBPromise()])
          .then(([a, b]) => {
            if (!disposed) {
              loadedImgA = a;
              initWebGL(a, b);
              externalPaused = false;
              needsRender = true;
              renderFrame();
            }
          })
          .catch(() => { });
      };

      wrap.addEventListener('pointerenter', ensureTexB, { once: true, passive: true });
      wrap.addEventListener('pointermove', onPointerMove, { passive: true });
      wrap.addEventListener('pointerleave', onPointerLeave);
      wrap.addEventListener('click', onTap);
      window.addEventListener('resize', invalidateRect, { passive: true });
      window.addEventListener('scroll', invalidateRect, { passive: true });
      glCanvas?.addEventListener('webglcontextlost', onContextLost);
      glCanvas?.addEventListener('webglcontextrestored', onContextRestored);

      let idleMaskTimer = 0;

      getHeroImgAPromise()
        .then((resA) => {
          if (disposed) return;
          loadedImgA = resA;
          initWebGL(resA);
          initInteractionsAndIdle();
          // Warm Moon Knight texture & alpha hitMask smoothly after first paint
          idleMaskTimer = window.setTimeout(ensureTexB, 900);
        })
        .catch((err) => {
          console.error('[HeroSwap] Texture preload error:', err);
          if (!disposed) {
            fallbackMode = true;
            setUseCssFallback(true);
            initInteractionsAndIdle();
            refreshScrollTriggers();
          }
        });

      return () => {
        disposed = true;
        delete window.__heroSwapTl;
        if (idleMaskTimer) clearTimeout(idleMaskTimer);
        if (leaveDebounce) clearTimeout(leaveDebounce);
        wrap.removeEventListener('pointerenter', ensureTexB);
        tickUnsub?.();
        visObserver?.disconnect();
        unsubExternal();
        progressTween?.kill();
        styleTween?.kill();
        idleSwayTween?.kill();
        eyePulseTween?.kill();
        wrap.removeEventListener('pointermove', onPointerMove);
        wrap.removeEventListener('pointerleave', onPointerLeave);
        wrap.removeEventListener('click', onTap);
        window.removeEventListener('resize', invalidateRect);
        window.removeEventListener('scroll', invalidateRect);
        glCanvas?.removeEventListener('webglcontextlost', onContextLost);
        glCanvas?.removeEventListener('webglcontextrestored', onContextRestored);
        if (gl) {
          if (texA) gl.deleteTexture(texA);
          if (texB) gl.deleteTexture(texB);
          if (vbo) gl.deleteBuffer(vbo);
          if (prog) gl.deleteProgram(prog);
        }
      };
    },
    { scope: wrapRef, dependencies: [preloaderDone] }
  );

  return (
    <div ref={wrapRef} className="hero-fx hero-swap-wrap">
      <div ref={swayRef} className="hero-idle-sway" style={{ width: '100%', height: '100%' }}>
        {!useCssFallback && (
          <>
            <img
              ref={posterRef}
              src="/hero/me-cutout.webp"
              alt=""
              aria-hidden="true"
              width={1402}
              height={1122}
              fetchPriority="high"
              className="hero-fx-poster hero-fx-fallback-img"
              onError={(e) => {
                e.currentTarget.style.display = 'none';
              }}
            />
            <canvas
              ref={glCanvasRef}
              width={1402}
              height={1122}
              className="hero-fx-gl"
              aria-label="Sumit Vishnu portrait with smooth bandage wrap and Moon Knight smoke transition"
            />
            <canvas
              ref={ribbonCanvasRef}
              width={1402}
              height={1122}
              className="hero-fx-ribbons"
              aria-hidden="true"
            />
          </>
        )}

        {useCssFallback && (
          <div className="hero-fx-fallback-stack">
            <img
              ref={fallbackFaceRef}
              src="/hero/me-cutout.webp"
              alt="Sumit Vishnu"
              width={2103}
              height={1683}
              className="hero-fx-fallback-img"
              onError={(e) => {
                e.currentTarget.src = '/hero/me-cutout.png';
              }}
            />
            <img
              ref={fallbackMaskRef}
              src="/hero/moonknight-aligned.webp"
              alt="Moon Knight"
              width={2103}
              height={1683}
              className="hero-fx-fallback-img"
              style={{ opacity: 0 }}
              onError={(e) => {
                e.currentTarget.src = '/hero/moonknight-aligned.png';
              }}
            />
          </div>
        )}
      </div>
    </div>
  );
}
