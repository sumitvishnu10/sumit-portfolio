import { useRef } from 'react';
import { gsap, useGSAP, Draggable, MOTION, getQuery, getLenisInstance } from '../../config/motion';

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
        let isVisible = false;
        let curTimeScale = direction;
        let curSkew = 0;
        let lastWrittenSkew = 0;

        const setX = gsap.quickSetter(track, 'x', 'px');
        const setSkew = gsap.quickSetter(track, 'skewX', 'deg');
        const maxSkew = MOTION.distances.skewMax;
        const getBaseScale = () => (isHovered ? direction * 0.15 : direction);

        const tick = () => {
          if (isDragging || !isVisible) return;
          const dt = gsap.ticker.deltaRatio() / 60;
          const lenis = getLenisInstance();
          const v = lenis ? lenis.velocity : 0;

          let targetScale = getBaseScale();
          let targetSkew = 0;
          if (Math.abs(v) > 0.25 && !isHovered) {
            const boost = gsap.utils.clamp(-3.2, 3.2, v * 0.22);
            const scrollDir = v >= 0 ? 1 : -1;
            targetScale = direction * scrollDir + boost * direction;
            targetSkew = gsap.utils.clamp(-maxSkew, maxSkew, v * 0.25);
          }

          curTimeScale += (targetScale - curTimeScale) * 0.12;
          curSkew += (targetSkew - curSkew) * 0.16;
          if (Math.abs(curSkew) < 0.02) curSkew = 0;

          offset += speed * curTimeScale * dt;
          setX(wrapX(offset));
          if (curSkew !== lastWrittenSkew) {
            lastWrittenSkew = curSkew;
            setSkew(curSkew);
          }
        };

        gsap.ticker.add(tick);

        let visObserver = null;
        if (typeof IntersectionObserver !== 'undefined') {
          visObserver = new IntersectionObserver(
            (entries) => {
              isVisible = Boolean(entries[0]?.isIntersecting);
            },
            { rootMargin: '250px 0px' }
          );
          visObserver.observe(viewport);
        } else {
          isVisible = true;
        }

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
          },
          onDrag() {
            const dx = this.x - lastDragX;
            lastDragX = this.x;
            dragVelocity = dx;
            offset += dx;
            setX(wrapX(offset));
          },
          onRelease() {
            isDragging = false;
            const inertiaScale = gsap.utils.clamp(-6, 6, dragVelocity * 0.32);
            curTimeScale = getBaseScale() + inertiaScale;
          },
        });

        // Desktop fine-pointer hover slow (0.15x) + neighbor chip push
        const isFinePointer = window.matchMedia(MOTION.queries.finePointer).matches;
        const onEnter = () => {
          if (!isFinePointer) return;
          isHovered = true;
        };
        const onLeave = () => {
          if (!isFinePointer) return;
          isHovered = false;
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
          visObserver?.disconnect();
          gsap.ticker.remove(tick);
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
