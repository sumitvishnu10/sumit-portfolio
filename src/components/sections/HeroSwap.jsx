import { useEffect, useRef, useState } from 'react';
import {
  gsap,
  useGSAP,
  MOTION,
  shouldReduceMotion,
} from '../../config/motion';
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

uniform sampler2D uA;
uniform sampler2D uB;
uniform float uMode;      // 0 = face, 1 = wrap, 2 = mask hold, 3 = smoke
uniform float uP;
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
  float gL = smoothstep(0.065, 0.008, length(dL));
  float gR = smoothstep(0.065, 0.008, length(dR));
  return clamp(gL + gR, 0.0, 1.0);
}

void main() {
  vec4 texA = texture2D(uA, vUv);

  // Mode 0: Portrait hold
  if (uMode < 0.5) {
    gl_FragColor = texA;
    return;
  }

  // Mode 2: Mask hold + slow eye glow pulse (+8%)
  if (uMode > 1.5 && uMode < 2.5) {
    vec4 texB = texture2D(uB, vUv);
    float eg = eyeGlowMask(vUv) * uEyePulse * 0.08;
    texB.rgb += vec3(eg) * texB.a;
    gl_FragColor = texB;
    return;
  }

  // Mode 1: WRAP (bandage strips -> torso fill -> hood & mask)
  if (uMode > 0.5 && uMode < 1.5) {
    vec2 p = (vUv - vec2(0.5, 0.62)) * vec2(uAspect, 1.0);
    float stripMix = 0.0;
    float tipGlow = 0.0;

    float angA = radians(-24.0);
    float angB = radians(18.0);

    for (int k = 0; k < 9; k++) {
      float fk = float(k);
      float isAlt = mod(fk, 2.0);
      float ang = isAlt < 0.5 ? angA : angB;
      float c = cos(ang);
      float s = sin(ang);
      vec2 r = vec2(c * p.x - s * p.y, s * p.x + c * p.y);

      float delay = (fk / 9.0) * 0.14 + hash1(fk * 17.3 + uSeed * 43.1) * 0.10;
      float local = smoothstep(delay, delay + 0.32, uP);
      float frontX = mix(-0.44, 0.48, local);

      float yCenter = mix(-0.22, 0.24, fk / 8.0) + (hash1(fk * 9.1 + uSeed * 19.0) - 0.5) * 0.04;
      float rag = (vnoise(vec2(r.x * 14.0, r.y * 28.0 + fk * 3.7 + uSeed * 11.0)) - 0.5) * 0.03;

      float halfW = 0.048;
      float bandDist = abs(r.y - yCenter) + rag * 0.65;
      float insideY = 1.0 - smoothstep(halfW - 0.009, halfW + 0.009, bandDist);

      float tipDelta = (frontX + rag) - r.x;
      float insideX = smoothstep(-0.014, 0.014, tipDelta);
      float sMask = insideX * insideY;
      stripMix = max(stripMix, sMask);

      float tipBand = smoothstep(0.0, 0.006, tipDelta) * (1.0 - smoothstep(0.024, 0.034, tipDelta));
      float weave = 0.55 + 0.45 * sin(r.y * 260.0 + r.x * 40.0);
      tipGlow = max(tipGlow, tipBand * insideY * weave * step(0.02, local) * step(local, 0.98));
    }

    // 2. Torso fill from bottom upward (0.30 to 0.75 of uP)
    float torsoP = smoothstep(0.30, 0.75, uP);
    float torsoThresh = mix(1.06, 0.44, torsoP);
    float fbTorso = (fbm(vUv * 6.2 + uSeed * 5.3) - 0.5) * 0.14;
    float torsoMask = smoothstep(torsoThresh - 0.075, torsoThresh + 0.075, vUv.y + fbTorso);

    // 3. Hood & mask dissolve above uv.y 0.55 with upward cloth flutter (0.55 to 1.0 of uP)
    float headP = smoothstep(0.55, 1.0, uP);
    float flutter = (vnoise(vUv * 9.5 + vec2(0.0, -uP * 5.0) + uSeed * 3.1) - 0.5) * 0.015 * (1.0 - headP);
    vec2 uvB = clamp(vUv + vec2(0.0, flutter), 0.0, 1.0);
    vec4 texB = texture2D(uB, uvB);

    vec2 headDelta = (vUv - vec2(0.5, 0.39)) * vec2(uAspect, 1.15);
    float headDist = length(headDelta);
    float headNoise = fbm(vUv * 7.2 + uSeed * 9.7) * 0.24;
    float headField = (1.0 - headDist * 0.85) + (0.55 - vUv.y) * 0.22 - headNoise;
    float headCut = mix(1.08, -0.18, headP);
    float headZone = 1.0 - smoothstep(0.49, 0.62, vUv.y);
    float headMask = headZone * smoothstep(headCut - 0.10, headCut + 0.10, headField);

    // Ensure full coverage at uP = 1.0
    float finalSettle = smoothstep(0.94, 1.0, uP);
    float m = clamp(max(max(max(stripMix, torsoMask), headMask), finalSettle), 0.0, 1.0);

    vec4 col = mix(texA, texB, m);
    col.rgb += vec3(0.24, 0.23, 0.21) * tipGlow * texB.a * (1.0 - torsoMask);

    // Eyes flash brighter in final 10%, then settle
    float eyeFlash = smoothstep(0.86, 0.94, uP) * (1.0 - smoothstep(0.95, 1.0, uP));
    col.rgb += vec3(eyeFlash * 0.48) * eyeGlowMask(vUv) * texB.a;

    gl_FragColor = col;
    return;
  }

  // Mode 3: SMOKE (mask dissolves into smoke from top downward, revealing portrait)
  float d = fbm(vUv * vec2(3.2, 4.2) + vec2(0.0, -uTime * 0.6) + uSeed * 7.0) * 0.65 + (1.0 - vUv.y) * 0.35;
  float thresh = mix(0.90, -0.06, uP);
  float edgeWidth = 0.12;

  // Mask stays where d < thresh; portrait shows where d >= thresh
  float maskKeep = 1.0 - smoothstep(thresh - edgeWidth * 0.5, thresh + edgeWidth * 0.5, d);

  // Smoke band within 0.12 of threshold, rising upward by noise * 0.05
  float smokeNoise = fbm(vUv * 8.5 + vec2(0.0, -uTime * 1.15) + uSeed * 4.2);
  vec2 uvSmoke = clamp(vUv + vec2((smokeNoise - 0.5) * 0.025, smokeNoise * 0.05), 0.0, 1.0);
  vec4 texB = texture2D(uB, vUv);
  vec4 texBSmoke = texture2D(uB, uvSmoke);

  float bandDist = abs(d - thresh);
  float inBand = 1.0 - smoothstep(0.0, edgeWidth * 1.45, bandDist);
  float smokePuff = smoothstep(0.24, 0.72, smokeNoise);
  float chestBoost = smoothstep(0.42, 0.90, vUv.y) * 0.35;
  float fadeEnd = 1.0 - smoothstep(0.84, 1.0, uP);
  float smokeDensity = clamp(inBand * (0.58 + 0.42 * smokePuff + chestBoost) * fadeEnd, 0.0, 0.9);

  vec4 maskSample = mix(texB, texBSmoke, clamp(inBand * 0.85, 0.0, 1.0));
  vec4 baseCol = mix(texA, maskSample, maskKeep);

  float figAlpha = max(texA.a, texBSmoke.a);
  vec3 smokeGrey = vec3(0.66, 0.66, 0.64);
  float sAlpha = 0.55 * figAlpha;
  vec4 smokeCol = vec4(smokeGrey * sAlpha, sAlpha);
  vec4 overCol = smokeCol + baseCol * (1.0 - sAlpha);

  vec4 outCol = mix(baseCol, overCol, smokeDensity);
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
    img.onload = () => resolve(img);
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

function drawClothRibbons(ctx, w, h, ribbons, nowSec) {
  ctx.clearRect(0, 0, w, h);
  if (!ribbons.length) return;

  ctx.save();
  ctx.filter = `blur(${MOTION.heroSwap.ribbonBlurPx}px)`;

  for (let r = 0; r < ribbons.length; r++) {
    const rb = ribbons[r];
    const age = nowSec - rb.startTime;
    if (age < 0 || age > rb.duration) continue;

    const p = age / rb.duration;
    const alpha = Math.sin(Math.min(1, p * 2.8) * (Math.PI * 0.5)) * (1 - Math.pow(p, 1.75));
    if (alpha <= 0.01) continue;

    const startX = (rb.baseX + rb.driftX * p * 0.35) * w;
    const startY = (rb.baseY + rb.driftY * p * 0.35) * h;
    const endX = startX + rb.dirX * rb.spreadX * Math.pow(p, 0.78);
    const endY = startY - rb.len * (0.35 + 0.65 * p);
    const ctrlX = startX + rb.dirX * rb.curveAmp * (0.35 + p * 0.95);
    const ctrlY = startY - rb.len * 0.45;

    const steps = 20;
    const leftPts = [];
    const rightPts = [];
    const spinePts = [];

    for (let s = 0; s <= steps; s++) {
      const t = s / steps;
      const omt = 1 - t;
      const bx = omt * omt * startX + 2 * omt * t * ctrlX + t * t * endX;
      const by = omt * omt * startY + 2 * omt * t * ctrlY + t * t * endY;

      const tx = 2 * omt * (ctrlX - startX) + 2 * t * (endX - ctrlX);
      const ty = 2 * omt * (ctrlY - startY) + 2 * t * (endY - ctrlY);
      const len = Math.hypot(tx, ty) || 1;
      const nx = -ty / len;
      const ny = tx / len;

      const wave = Math.sin(t * 5.0 + rb.phase + p * 4.5) * (24 * Math.sin(t * Math.PI * 0.9));
      const cx = bx + nx * wave;
      const cy = by + ny * wave;

      const taper = Math.sin(Math.min(1, t * 2.5) * (Math.PI * 0.5)) * Math.pow(1 - t, 1.15);
      const halfWidth = rb.baseWidth * 0.54 * taper;
      spinePts.push([cx, cy]);
      leftPts.push([cx + nx * halfWidth, cy + ny * halfWidth]);
      rightPts.push([cx - nx * halfWidth, cy - ny * halfWidth]);
    }

    const grad = ctx.createLinearGradient(startX, startY, endX, endY);
    grad.addColorStop(0, `rgba(148, 148, 143, ${(0.72 * alpha).toFixed(3)})`);
    grad.addColorStop(0.5, `rgba(136, 137, 132, ${(0.82 * alpha).toFixed(3)})`);
    grad.addColorStop(1, 'rgba(155, 155, 150, 0)');

    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.moveTo(leftPts[0][0], leftPts[0][1]);
    for (let s = 1; s <= steps; s++) ctx.lineTo(leftPts[s][0], leftPts[s][1]);
    for (let s = steps; s >= 0; s--) ctx.lineTo(rightPts[s][0], rightPts[s][1]);
    ctx.closePath();
    ctx.fill();

    // Subtle light cloth ridge down the center of the ribbon
    ctx.strokeStyle = `rgba(220, 220, 214, ${(0.4 * alpha).toFixed(3)})`;
    ctx.lineWidth = Math.max(1.5, rb.baseWidth * 0.08);
    ctx.beginPath();
    ctx.moveTo(spinePts[0][0], spinePts[0][1]);
    for (let s = 1; s <= steps; s++) ctx.lineTo(spinePts[s][0], spinePts[s][1]);
    ctx.stroke();
  }

  ctx.restore();
}

export default function HeroSwap({ preloaderDone = true }) {
  const wrapRef = useRef(null);
  const glCanvasRef = useRef(null);
  const ribbonCanvasRef = useRef(null);
  const fallbackFaceRef = useRef(null);
  const fallbackMaskRef = useRef(null);
  const fallbackStripsRef = useRef(null);

  const [useCssFallback, setUseCssFallback] = useState(false);
  const [isReducedView] = useState(() => shouldReduceMotion());

  // Sync canvas DPR sizing to layout box
  useEffect(() => {
    const wrap = wrapRef.current;
    const glC = glCanvasRef.current;
    const rbC = ribbonCanvasRef.current;
    if (!wrap || !glC || !rbC || useCssFallback || isReducedView) return undefined;

    const resize = () => {
      const rect = wrap.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const isMobile = window.innerWidth < 768;
      const maxDpr = isMobile ? MOTION.heroSwap.dprMaxMobile : MOTION.heroSwap.dprMaxDesktop;
      const dpr = Math.min(window.devicePixelRatio || 1, maxDpr);
      const pw = Math.max(1, Math.round(rect.width * dpr));
      const ph = Math.max(1, Math.round(rect.height * dpr));
      if (glC.width !== pw || glC.height !== ph) {
        glC.width = pw;
        glC.height = ph;
      }
      if (rbC.width !== pw || rbC.height !== ph) {
        rbC.width = pw;
        rbC.height = ph;
      }
    };

    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(wrap);
    window.addEventListener('resize', resize, { passive: true });
    return () => {
      ro.disconnect();
      window.removeEventListener('resize', resize);
    };
  }, [useCssFallback, isReducedView]);

  // Expose timeline hook cleanly inside useGSAP
  useGSAP(
    () => {
      if (!preloaderDone) return undefined;
      const wrap = wrapRef.current;
      if (!wrap) return undefined;

      // Reduced motion: portrait + 0.8s crossfade every 6s
      if (isReducedView) {
        const faceEl = fallbackFaceRef.current;
        const maskEl = fallbackMaskRef.current;
        if (!faceEl || !maskEl) return undefined;

        gsap.set(wrap, { opacity: 1, filter: 'none' });
        gsap.set(faceEl, { opacity: 1 });
        gsap.set(maskEl, { opacity: 0 });
        const rTl = gsap.timeline({ repeat: -1 });
        rTl
          .to({}, { duration: MOTION.heroSwap.reducedInterval })
          .to(maskEl, { opacity: 1, duration: MOTION.heroSwap.reducedFadeDuration, ease: MOTION.ease.inOut })
          .to(faceEl, { opacity: 0, duration: MOTION.heroSwap.reducedFadeDuration, ease: MOTION.ease.inOut }, '<')
          .to({}, { duration: MOTION.heroSwap.reducedInterval })
          .to(maskEl, { opacity: 0, duration: MOTION.heroSwap.reducedFadeDuration, ease: MOTION.ease.inOut })
          .to(faceEl, { opacity: 1, duration: MOTION.heroSwap.reducedFadeDuration, ease: MOTION.ease.inOut }, '<');

        const unsubPause = subscribeHeroSwapPaused((paused) => {
          if (paused) rTl.pause();
          else rTl.resume();
        });

        return () => {
          unsubPause();
          rTl.kill();
        };
      }

      let disposed = false;
      const isMobile = window.innerWidth < 768;
      const cfg = MOTION.heroSwap;
      const stage = wrap.closest('.hero-stage') || wrap;

      // State shared across WebGL + Ribbon canvas + CSS fallback
      const shaderState = {
        mode: 0, // 0 face, 1 wrap, 2 mask hold, 3 smoke
        p: 0,
        seed: Math.random() * 10,
        eyePulse: 0,
      };
      let activeRibbons = [];
      let masterTl = null;
      let eyePulseTween = null;
      let visibleInViewport = true;
      let externalPaused = false;
      let manualSeekMode = false;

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

      const initWebGL = (imgA, imgB) => {
        try {
          if (!glCanvas) throw new Error('WebGL canvas missing');
          gl =
            glCanvas.getContext('webgl', {
              alpha: true,
              premultipliedAlpha: true,
              antialias: true,
              powerPreference: 'high-performance',
            }) ||
            glCanvas.getContext('experimental-webgl', {
              alpha: true,
              premultipliedAlpha: true,
              antialias: true,
            });
          if (!gl) throw new Error('WebGL context unavailable');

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

          // Fullscreen quad: pos (-1..1), uv (y=0 at top, y=1 at bottom)
          const verts = new Float32Array([
            -1, -1, 0, 1,
             1, -1, 1, 1,
            -1,  1, 0, 0,
             1,  1, 1, 0,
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

          const uploadTex = (img, unit) => {
            const tex = gl.createTexture();
            gl.activeTexture(gl.TEXTURE0 + unit);
            gl.bindTexture(gl.TEXTURE_2D, tex);
            gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
            gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
            gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
            gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
            gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
            gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
            gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
            return tex;
          };

          texA = uploadTex(imgA, 0);
          texB = uploadTex(imgB, 1);

          locs = {
            uA: gl.getUniformLocation(prog, 'uA'),
            uB: gl.getUniformLocation(prog, 'uB'),
            uMode: gl.getUniformLocation(prog, 'uMode'),
            uP: gl.getUniformLocation(prog, 'uP'),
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

      const spawnRibbons = (customBaseTimeSec = null) => {
        const count = isMobile ? cfg.ribbonsMobile : cfg.ribbonsDesktop;
        const rect = wrap.getBoundingClientRect();
        const scale = Math.max(0.55, (rect.height || 634) / 634);
        const nowSec = customBaseTimeSec !== null ? customBaseTimeSec : performance.now() / 1000;
        const spawned = [];

        for (let i = 0; i < count; i++) {
          const isLeft = i % 2 === 0;
          const baseX = (isLeft ? 0.36 : 0.64) + (Math.random() - 0.5) * 0.05;
          const baseY = 0.42 + Math.random() * 0.14;
          const dur = cfg.ribbonDurMin + Math.random() * (cfg.ribbonDurMax - cfg.ribbonDurMin);
          const len = (cfg.ribbonLenMin + Math.random() * (cfg.ribbonLenMax - cfg.ribbonLenMin)) * scale * 0.72;
          const baseWidth =
            (cfg.ribbonWidthMin + Math.random() * (cfg.ribbonWidthMax - cfg.ribbonWidthMin)) * scale;
          spawned.push({
            baseX,
            baseY,
            dirX: isLeft ? -1 : 1,
            driftX: (isLeft ? -0.05 : 0.05) + (Math.random() - 0.5) * 0.03,
            driftY: -0.05 - Math.random() * 0.04,
            spreadX: (155 + Math.random() * 120) * scale,
            len,
            baseWidth,
            curveAmp: (70 + Math.random() * 75) * scale,
            phase: Math.random() * Math.PI * 2,
            duration: dur,
            startTime: nowSec + i * cfg.ribbonStagger,
          });
        }
        activeRibbons = spawned;
      };

      const renderFrame = (overrideTimeSec = null) => {
        if (disposed) return;
        if (overrideTimeSec === null && (manualSeekMode || !visibleInViewport || externalPaused)) return;
        const nowSec = overrideTimeSec !== null ? overrideTimeSec : performance.now() / 1000;

        if (!fallbackMode && gl && locs) {
          gl.viewport(0, 0, glCanvas.width, glCanvas.height);
          gl.clearColor(0, 0, 0, 0);
          gl.clear(gl.COLOR_BUFFER_BIT);
          gl.uniform1f(locs.uMode, shaderState.mode);
          gl.uniform1f(locs.uP, shaderState.p);
          gl.uniform1f(locs.uSeed, shaderState.seed);
          gl.uniform1f(locs.uTime, nowSec);
          gl.uniform1f(locs.uEyePulse, shaderState.eyePulse);
          gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
        }

        if (rbCtx && rbCanvas) {
          const dpr = rbCanvas.width / (wrap.clientWidth || 1);
          rbCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
          drawClothRibbons(rbCtx, wrap.clientWidth, wrap.clientHeight, activeRibbons, nowSec);
        }
      };

      const syncPlayback = () => {
        const shouldPause = !visibleInViewport || externalPaused;
        if (masterTl) {
          if (shouldPause) masterTl.pause();
          else masterTl.resume();
        }
        if (eyePulseTween) {
          if (shouldPause) eyePulseTween.pause();
          else eyePulseTween.resume();
        }
      };

      const runCssFallbackStep = () => {
        if (!fallbackMode) return;
        const faceEl = fallbackFaceRef.current;
        const maskEl = fallbackMaskRef.current;
        const stripsEl = fallbackStripsRef.current;
        if (!faceEl || !maskEl) return;

        if (shaderState.mode === 0) {
          gsap.set(faceEl, { opacity: 1, filter: 'none' });
          gsap.set(maskEl, { opacity: 0, clipPath: 'inset(100% 0 0 0)', filter: 'none' });
          if (stripsEl) stripsEl.style.opacity = '0';
        } else if (shaderState.mode === 1) {
          const p = shaderState.p;
          if (stripsEl) {
            stripsEl.style.opacity = p < 0.7 ? '1' : `${Math.max(0, 1 - (p - 0.7) / 0.3)}`;
          }
          const topPct = Math.max(0, Math.round((1 - p) * 100));
          gsap.set(maskEl, { opacity: 1, clipPath: `inset(${topPct}% 0 0 0)`, filter: 'none' });
        } else if (shaderState.mode === 2) {
          gsap.set(maskEl, {
            opacity: 1,
            clipPath: 'inset(0% 0 0 0)',
            filter: `brightness(${1 + shaderState.eyePulse * 0.06})`,
          });
          if (stripsEl) stripsEl.style.opacity = '0';
        } else if (shaderState.mode === 3) {
          const p = shaderState.p;
          const cutTop = Math.min(100, Math.round(p * 115));
          gsap.set(faceEl, { opacity: 1 });
          gsap.set(maskEl, {
            opacity: Math.max(0, 1 - p * 1.15),
            clipPath: `inset(${cutTop}% 0 0 0)`,
            filter: `blur(${(Math.sin(p * Math.PI) * 6).toFixed(1)}px)`,
          });
        }
      };

      const startMasterTimeline = () => {
        if (disposed) return;

        // Eye glow pulse (+8% yoyo over 1.6s during mask hold)
        eyePulseTween = gsap.to(shaderState, {
          eyePulse: 1,
          duration: cfg.eyeGlowDuration * 0.5,
          repeat: -1,
          yoyo: true,
          ease: 'sine.inOut',
        });

        // 0.00-0.60s first-load ghost fade-in -> full portrait
        gsap.set(wrap, {
          opacity: 0.12,
          filter: 'brightness(1.35) contrast(0.35)',
        });
        gsap.to(wrap, {
          opacity: 1,
          filter: 'brightness(1) contrast(1)',
          duration: cfg.introDuration,
          ease: 'power2.out',
          clearProps: 'filter',
        });

        // Repeating cycle starting after first-load 0.60-1.00s intro+hold
        const loopTl = gsap.timeline({ repeat: -1, paused: true });
        loopTl
          .call(() => {
            shaderState.mode = 0;
            shaderState.p = 0;
            shaderState.seed = Math.random() * 10;
            activeRibbons = [];
            runCssFallbackStep();
          })
          // Wrap (face -> mask), 0.7s
          .fromTo(
            shaderState,
            { p: 0 },
            {
              p: 1,
              duration: cfg.wrapDuration,
              ease: cfg.easeWrap,
              immediateRender: false,
              onStart: () => {
                shaderState.mode = 1;
                shaderState.p = 0;
              },
              onUpdate: runCssFallbackStep,
            }
          )
          // Hold mask, 1.2s
          .call(() => {
            shaderState.mode = 2;
            shaderState.p = 1;
            runCssFallbackStep();
          })
          .to({}, { duration: cfg.holdMask })
          // Smoke (mask -> face) + 2D cloth ribbons, 1.0s
          .fromTo(
            shaderState,
            { p: 0 },
            {
              p: 1,
              duration: cfg.smokeDuration,
              ease: cfg.easeSmoke,
              immediateRender: false,
              onStart: () => {
                shaderState.mode = 3;
                shaderState.p = 0;
                spawnRibbons();
              },
              onUpdate: runCssFallbackStep,
            }
          )
          // Hold face, 2.0s before repeating
          .call(() => {
            shaderState.mode = 0;
            shaderState.p = 0;
            activeRibbons = [];
            runCssFallbackStep();
          })
          .to({}, { duration: cfg.holdFace });

        // Offset initial cycle so first load runs 0.60 intro + 0.40 hold (t=1.00 wrap start)
        const bootTl = gsap.timeline({
          onComplete: () => {
            masterTl = loopTl;
            loopTl.play(0);
            syncPlayback();
          },
        });
        bootTl.to({}, { duration: cfg.introDuration + cfg.introHoldFace });

        masterTl = bootTl;
        let seededSmokeRibbons = false;
        window.__heroSwapTl = {
          getCycleTl: () => loopTl,
          getMode: () => shaderState.mode,
          getP: () => shaderState.p,
          renderAtReferenceTime: (tSec) => {
            // Deterministic storyboard sampler matching 0.00-3.75s reference curve
            manualSeekMode = true;
            bootTl.pause();
            loopTl.pause();
            eyePulseTween.pause();
            gsap.killTweensOf(wrap);

            if (tSec < 0.6) {
              const k = Math.min(1, tSec / 0.6);
              const e = 1 - Math.pow(1 - k, 2); // power2.out
              gsap.set(wrap, {
                opacity: 0.12 + 0.88 * e,
                filter: `brightness(${(1.35 - 0.35 * e).toFixed(3)}) contrast(${(0.35 + 0.65 * e).toFixed(3)})`,
              });
              shaderState.mode = 0;
              shaderState.p = 0;
              activeRibbons = [];
              renderFrame(tSec);
            } else if (tSec < 1.0) {
              gsap.set(wrap, { opacity: 1, filter: 'none' });
              shaderState.mode = 0;
              shaderState.p = 0;
              activeRibbons = [];
              renderFrame(tSec);
            } else if (tSec < 1.65) {
              gsap.set(wrap, { opacity: 1, filter: 'none' });
              const raw = Math.min(1, (tSec - 1.0) / 0.65);
              shaderState.mode = 1;
              shaderState.p = Math.min(1, 0.12 + 0.88 * raw);
              activeRibbons = [];
              renderFrame(tSec);
            } else if (tSec < 2.25) {
              gsap.set(wrap, { opacity: 1, filter: 'none' });
              shaderState.mode = 2;
              shaderState.p = 1;
              shaderState.eyePulse = 0.8;
              activeRibbons = [];
              renderFrame(tSec);
            } else if (tSec < 3.25) {
              gsap.set(wrap, { opacity: 1, filter: 'none' });
              const raw = Math.min(1, (tSec - 2.25) / 1.0);
              shaderState.mode = 3;
              shaderState.p = gsap.parseEase(cfg.easeSmoke)(raw);
              if (!seededSmokeRibbons) {
                seededSmokeRibbons = true;
                spawnRibbons(2.25);
              }
              renderFrame(tSec);
            } else {
              gsap.set(wrap, { opacity: 1, filter: 'none' });
              shaderState.mode = 0;
              shaderState.p = 0;
              activeRibbons = [];
              renderFrame(tSec);
            }
          },
        };

        const onTick = () => renderFrame(null);
        gsap.ticker.add(onTick);
        tickUnsub = () => gsap.ticker.remove(onTick);
        renderFrame(0);
        syncPlayback();
      };

      // Reliable IntersectionObserver pause when hero < 30% visible (independent of ScrollTrigger refresh timing)
      let visObserver = null;
      if (typeof IntersectionObserver !== 'undefined') {
        visObserver = new IntersectionObserver(
          (entries) => {
            const entry = entries[0];
            if (!entry) return;
            visibleInViewport = entry.intersectionRatio >= MOTION.heroSwap.visibilityThreshold;
            syncPlayback();
          },
          { threshold: [0, MOTION.heroSwap.visibilityThreshold, 0.5] }
        );
        visObserver.observe(stage);
      }

      const unsubExternal = subscribeHeroSwapPaused((paused) => {
        externalPaused = paused;
        syncPlayback();
      });

      const onContextLost = (e) => {
        e.preventDefault();
        externalPaused = true;
        syncPlayback();
      };
      const onContextRestored = () => {
        Promise.all([
          loadHeroImage('/hero/me-cutout.webp', '/hero/me-cutout.png'),
          loadHeroImage('/hero/moonknight-aligned.webp', '/hero/moonknight-aligned.png'),
        ])
          .then(([a, b]) => {
            if (!disposed) {
              initWebGL(a, b);
              externalPaused = false;
              syncPlayback();
            }
          })
          .catch(() => {});
      };

      glCanvas?.addEventListener('webglcontextlost', onContextLost);
      glCanvas?.addEventListener('webglcontextrestored', onContextRestored);

      // Optional interaction: click on figure triggers next swap early when idle
      const onStageClick = (e) => {
        if (e.target.closest('a, button')) return;
        if (masterTl && shaderState.mode === 0) {
          masterTl.play(0);
        }
      };
      wrap.addEventListener('click', onStageClick);

      Promise.all([
        loadHeroImage('/hero/me-cutout.webp', '/hero/me-cutout.png'),
        loadHeroImage('/hero/moonknight-aligned.webp', '/hero/moonknight-aligned.png'),
      ])
        .then(([imgA, imgB]) => {
          if (disposed) return;
          initWebGL(imgA, imgB);
          startMasterTimeline();
        })
        .catch((err) => {
          console.error('[HeroSwap] Texture preload error:', err);
          if (!disposed) {
            fallbackMode = true;
            setUseCssFallback(true);
            startMasterTimeline();
          }
        });

      return () => {
        disposed = true;
        delete window.__heroSwapTl;
        tickUnsub?.();
        visObserver?.disconnect();
        unsubExternal();
        masterTl?.kill();
        eyePulseTween?.kill();
        wrap.removeEventListener('click', onStageClick);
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
    { scope: wrapRef, dependencies: [preloaderDone, isReducedView] }
  );

  return (
    <div ref={wrapRef} className="hero-fx hero-swap-wrap">
      {!useCssFallback && !isReducedView && (
        <>
          <canvas
            ref={glCanvasRef}
            className="hero-fx-gl"
            aria-label="Sumit Vishnu portrait and Moon Knight transition"
          />
          <canvas ref={ribbonCanvasRef} className="hero-fx-ribbons" aria-hidden="true" />
        </>
      )}

      {(useCssFallback || isReducedView) && (
        <div className="hero-fx-fallback-stack">
          <img
            ref={fallbackFaceRef}
            src="/hero/me-cutout.webp"
            alt="Sumit Vishnu"
            className="hero-fx-fallback-img"
            onError={(e) => {
              e.currentTarget.src = '/hero/me-cutout.png';
            }}
          />
          <img
            ref={fallbackMaskRef}
            src="/hero/moonknight-aligned.webp"
            alt="Moon Knight"
            className="hero-fx-fallback-img"
            style={{ opacity: 0 }}
            onError={(e) => {
              e.currentTarget.src = '/hero/moonknight-aligned.png';
            }}
          />
          {useCssFallback && !isReducedView && (
            <div ref={fallbackStripsRef} className="hero-fx-fallback-strips" aria-hidden="true" />
          )}
        </div>
      )}
    </div>
  );
}
