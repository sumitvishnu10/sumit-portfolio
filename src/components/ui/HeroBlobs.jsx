import { useRef } from 'react';
import { gsap, useGSAP, shouldReduceMotion } from '../../config/motion';

const BLOB_SPECS = [
  {
    id: 'blob-1',
    className: 'hero-blob hero-blob--1',
    paths: [
      'M165,42 C245,15 340,78 352,168 C364,258 292,348 198,342 C104,336 22,262 32,165 C42,68 85,69 165,42 Z',
      'M192,28 C288,36 355,112 342,202 C329,292 252,364 156,336 C60,308 18,224 44,132 C70,40 96,20 192,28 Z',
      'M148,54 C236,12 356,92 348,188 C340,284 264,344 172,348 C80,352 14,250 28,154 C42,58 60,96 148,54 Z',
    ],
    duration: 14,
    delay: 0,
    driftX: 28,
    driftY: -22,
    driftRot: 8,
  },
  {
    id: 'blob-2',
    className: 'hero-blob hero-blob--2',
    paths: [
      'M184,32 C276,20 358,92 354,186 C350,280 266,356 172,348 C78,340 20,256 28,162 C36,68 92,44 184,32 Z',
      'M206,46 C296,62 362,134 338,224 C314,314 236,360 144,332 C52,304 16,206 48,120 C80,34 116,30 206,46 Z',
      'M162,24 C258,10 342,84 356,178 C370,272 280,346 186,352 C92,358 14,274 26,176 C38,78 66,38 162,24 Z',
    ],
    duration: 17,
    delay: 1.4,
    driftX: -32,
    driftY: 18,
    driftRot: -10,
  },
  {
    id: 'blob-3',
    className: 'hero-blob hero-blob--3',
    paths: [
      'M176,38 C264,26 348,88 354,182 C360,276 278,350 182,346 C86,342 18,266 26,170 C34,74 88,50 176,38 Z',
      'M154,52 C248,14 354,96 344,196 C334,296 246,354 150,334 C54,314 22,220 40,128 C58,36 60,90 154,52 Z',
      'M204,28 C294,48 360,124 342,216 C324,308 242,358 158,340 C74,322 14,238 34,146 C54,54 114,8 204,28 Z',
    ],
    duration: 19,
    delay: 0.7,
    driftX: 24,
    driftY: 26,
    driftRot: 7,
  },
  {
    id: 'blob-4',
    className: 'hero-blob hero-blob--4',
    paths: [
      'M192,36 C284,22 360,104 350,196 C340,288 260,354 166,344 C72,334 18,248 30,154 C42,60 100,50 192,36 Z',
      'M168,26 C264,34 352,118 346,210 C340,302 250,358 156,336 C62,314 14,218 38,128 C62,38 72,18 168,26 Z',
      'M208,48 C298,66 364,142 336,232 C308,322 224,362 138,328 C52,294 20,202 52,116 C84,30 118,30 208,48 Z',
    ],
    duration: 15,
    delay: 2.1,
    driftX: -26,
    driftY: -24,
    driftRot: -9,
  },
  {
    id: 'blob-5',
    className: 'hero-blob hero-blob--5',
    paths: [
      'M170,40 C260,18 348,84 354,176 C360,268 282,348 188,348 C94,348 20,264 28,168 C36,72 80,62 170,40 Z',
      'M196,26 C290,42 358,118 344,208 C330,298 248,358 154,338 C60,318 14,230 38,138 C62,46 102,10 196,26 Z',
      'M152,50 C244,12 352,98 344,192 C336,286 254,352 162,340 C70,328 18,242 34,148 C50,54 60,88 152,50 Z',
    ],
    duration: 16,
    delay: 1.1,
    driftX: 20,
    driftY: -18,
    driftRot: 6,
  },
];

export default function HeroBlobs() {
  const wrapRef = useRef(null);

  useGSAP(
    () => {
      if (shouldReduceMotion()) return undefined;
      const tweens = [];

      BLOB_SPECS.forEach((spec) => {
        const svg = wrapRef.current?.querySelector(`.${spec.id}-svg`);
        const path = svg?.querySelector('path');
        if (!svg || !path) return;

        const morphTl = gsap.timeline({
          repeat: -1,
          yoyo: true,
          delay: spec.delay,
        });

        morphTl
          .to(path, {
            morphSVG: spec.paths[1],
            duration: spec.duration,
            ease: 'sine.inOut',
          })
          .to(path, {
            morphSVG: spec.paths[2],
            duration: spec.duration * 0.9,
            ease: 'sine.inOut',
          });

        const driftTween = gsap.to(svg, {
          x: spec.driftX,
          y: spec.driftY,
          rotation: spec.driftRot,
          duration: spec.duration * 0.85,
          repeat: -1,
          yoyo: true,
          ease: 'sine.inOut',
          delay: spec.delay * 0.5,
        });

        tweens.push(morphTl, driftTween);
      });

      return () => {
        tweens.forEach((t) => t.kill());
      };
    },
    { scope: wrapRef }
  );

  return (
    <div ref={wrapRef} className="hero-blobs-layer" aria-hidden="true">
      {BLOB_SPECS.map((spec) => (
        <svg
          key={spec.id}
          viewBox="0 0 380 380"
          className={`${spec.className} ${spec.id}-svg`}
          fill="none"
        >
          <path d={spec.paths[0]} fill="#E6E8E1" />
        </svg>
      ))}
    </div>
  );
}
