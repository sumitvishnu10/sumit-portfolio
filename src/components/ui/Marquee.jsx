import { useRef } from 'react';
import { gsap, useGSAP, ScrollTrigger, Draggable, MOTION, getQuery, getLenisInstance } from '../../config/motion';

export default function Marquee({
  items,
  direction = -1, // -1 = left, 1 = right
  speed = 48, // px per second
  variant = 'light', // 'light' | 'dark' | 'outline'
  label = 'Skills marquee',
}) {
  const viewportRef = useRef(null);
  const trackRef = useRef(null);
  const proxyRef = useRef(null);

  useGSAP(
    () => {
      const viewport = viewportRef.current;
      const track = trackRef.current;
      const proxy = proxyRef.current;
      if (!viewport || !track || !proxy) return;

      const mm = gsap.matchMedia();

      mm.add(getQuery('allowMotion'), () => {
        let singleWidth = track.scrollWidth / 3;
        if (!singleWidth || singleWidth <= 0) singleWidth = 600;
        let wrapX = gsap.utils.wrap(-singleWidth, 0);

        let offset = direction > 0 ? -singleWidth : 0;
        let isDragging = false;
        let isHovered = false;

        const speedState = { timeScale: direction };
        const scaleTo = gsap.quickTo(speedState, 'timeScale', {
          duration: 0.55,
          ease: MOTION.ease.out,
        });
        const skewTo = gsap.quickTo(track, 'skewX', {
          duration: 0.28,
          ease: MOTION.ease.out,
        });

        const getBaseScale = () => (isHovered ? direction * 0.15 : direction);

        const tick = () => {
          if (isDragging) return;
          const dt = gsap.ticker.deltaRatio() / 60;
          const lenis = getLenisInstance();
          if (lenis && Math.abs(lenis.velocity) > 0.25 && !isHovered) {
            const boost = gsap.utils.clamp(-3.2, 3.2, lenis.velocity * 0.22);
            const scrollDir = lenis.velocity >= 0 ? 1 : -1;
            scaleTo(direction * scrollDir + boost * direction);
          }
          offset += speed * speedState.timeScale * dt;
          gsap.set(track, { x: wrapX(offset) });
        };

        gsap.ticker.add(tick);

        // Scroll-reactive velocity, direction boost, and clamped skewX
        let idleTimer = null;
        let skewTimer = null;
        const maxSkew = MOTION.distances.skewMax;

        const scrollTrig = ScrollTrigger.create({
          start: 0,
          end: 'max',
          onUpdate: (self) => {
            const vel = self.getVelocity();
            if (Math.abs(vel) > 35) {
              skewTo(gsap.utils.clamp(-maxSkew, maxSkew, vel / 500));
              clearTimeout(skewTimer);
              skewTimer = setTimeout(() => skewTo(0), 110);
            }

            if (isDragging || isHovered || Math.abs(vel) < 35) return;

            const boost = gsap.utils.clamp(-3.2, 3.2, vel / 650);
            const reactiveScale = direction * self.direction + boost;
            scaleTo(reactiveScale);

            clearTimeout(idleTimer);
            idleTimer = setTimeout(() => {
              scaleTo(getBaseScale());
            }, 260);
          },
        });

        // Desktop & Touch Draggable with release inertia
        let lastDragX = 0;
        let dragVelocity = 0;

        const [draggable] = Draggable.create(proxy, {
          type: 'x',
          trigger: viewport,
          allowContextMenu: true,
          onPress() {
            isDragging = true;
            lastDragX = this.x;
            dragVelocity = 0;
            gsap.killTweensOf(speedState);
          },
          onDrag() {
            const dx = this.x - lastDragX;
            lastDragX = this.x;
            dragVelocity = dx;
            offset += dx;
            gsap.set(track, { x: wrapX(offset) });
          },
          onRelease() {
            isDragging = false;
            const inertiaScale = gsap.utils.clamp(-6, 6, dragVelocity * 0.32);
            speedState.timeScale = getBaseScale() + inertiaScale;
            gsap.to(speedState, {
              timeScale: getBaseScale(),
              duration: 1.0,
              ease: MOTION.ease.out,
            });
          },
        });

        // Desktop fine-pointer hover slow (0.15x) + neighbor chip push
        const isFinePointer = window.matchMedia(MOTION.queries.finePointer).matches;
        const onEnter = () => {
          if (!isFinePointer) return;
          isHovered = true;
          scaleTo(direction * 0.15);
        };
        const onLeave = () => {
          if (!isFinePointer) return;
          isHovered = false;
          scaleTo(direction);
        };

        viewport.addEventListener('mouseenter', onEnter);
        viewport.addEventListener('mouseleave', onLeave);

        const chips = Array.from(track.querySelectorAll('.sc-tech-chip'));
        const chipCleanups = [];
        if (isFinePointer) {
          chips.forEach((chip, idx) => {
            const prev = chips[idx - 1];
            const next = chips[idx + 1];
            const onChipEnter = () => {
              if (prev) gsap.to(prev, { x: -10, duration: 0.25, ease: MOTION.ease.out, overwrite: 'auto' });
              if (next) gsap.to(next, { x: 10, duration: 0.25, ease: MOTION.ease.out, overwrite: 'auto' });
            };
            const onChipLeave = () => {
              if (prev) gsap.to(prev, { x: 0, duration: 0.3, ease: MOTION.ease.out, overwrite: 'auto' });
              if (next) gsap.to(next, { x: 0, duration: 0.3, ease: MOTION.ease.out, overwrite: 'auto' });
            };
            chip.addEventListener('mouseenter', onChipEnter);
            chip.addEventListener('mouseleave', onChipLeave);
            chipCleanups.push(() => {
              chip.removeEventListener('mouseenter', onChipEnter);
              chip.removeEventListener('mouseleave', onChipLeave);
            });
          });
        }

        const onResize = () => {
          const nextWidth = track.scrollWidth / 3;
          if (nextWidth > 0) {
            singleWidth = nextWidth;
            wrapX = gsap.utils.wrap(-singleWidth, 0);
          }
        };
        window.addEventListener('resize', onResize);

        return () => {
          clearTimeout(idleTimer);
          clearTimeout(skewTimer);
          gsap.ticker.remove(tick);
          scrollTrig.kill();
          draggable?.kill();
          viewport.removeEventListener('mouseenter', onEnter);
          viewport.removeEventListener('mouseleave', onLeave);
          chipCleanups.forEach((fn) => fn());
          window.removeEventListener('resize', onResize);
          gsap.set([track, ...chips], { clearProps: 'transform' });
        };
      });
    },
    { scope: viewportRef, dependencies: [direction, speed, items.length] }
  );

  const chipClass =
    variant === 'dark'
      ? 'sc-tech-chip sc-tech-chip--alt'
      : variant === 'outline'
        ? 'sc-tech-chip sc-tech-chip--outline'
        : 'sc-tech-chip';

  const repeated = [...items, ...items, ...items];

  return (
    <div ref={viewportRef} className="marquee-viewport" aria-label={label}>
      <div ref={proxyRef} className="marquee-drag-proxy" aria-hidden="true" />
      <div ref={trackRef} className="sc-marquee-track">
        {repeated.map((tech, i) => (
          <span key={`${tech}-${i}`} className={chipClass}>
            {tech}
          </span>
        ))}
      </div>
    </div>
  );
}
