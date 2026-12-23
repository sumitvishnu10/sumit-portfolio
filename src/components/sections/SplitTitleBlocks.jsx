import { useRef } from 'react';
import { ArrowRight } from 'lucide-react';
import MediaSlot from '../ui/MediaSlot';
import { scrollToTarget } from '../../config/motion';
import Panel from '../ui/Panel';
import RollingText from '../ui/RollingText';
import { useSplitWorkScroll } from '../../hooks/scroll/useSelectedWorkScroll';

const SPLIT_BLOCKS = [
  {
    top: 'SELECTED',
    bottom: 'WORK',
    desc: 'Full-stack web applications, client marketplaces, and IoT platforms built end-to-end.',
    href: '#projects',
    targetId: 'projects',
    cta: 'Explore Hall of Fame',
  },
  {
    top: 'OPEN',
    bottom: 'SOURCE',
    desc: 'Public repositories, experiments, and code shared directly on GitHub.',
    href: '#opensource',
    targetId: 'opensource',
    cta: 'Browse Repositories',
  },
];

export default function SplitTitleBlocks() {
  const sectionRef = useRef(null);

  useSplitWorkScroll(sectionRef);

  return (
    <Panel ref={sectionRef} id="split-titles" className="split-blocks-section topo-bg" aria-label="Work pathways">
      <div className="split-stage">
        <div className="split-flank split-flank--left">
          <MediaSlot
            caption="Production Storefronts"
            subcaption="MERN · Payments · Admin"
            aspectRatio="3 / 4"
            tone="night"
            badge="01"
            accentOutline
          />
        </div>

        <div className="split-blocks-grid">
          {SPLIT_BLOCKS.map((item) => (
            <a
              key={item.top}
              href={item.href}
              onClick={(e) => {
                e.preventDefault();
                scrollToTarget(item.targetId);
              }}
              className="split-block-card"
            >
              <h2 className="split-block-title">
                <span className="split-line-1">{item.top}</span>
                <span className="split-line-2 split-block-accent">
                  {item.bottom}
                  <svg
                    className="split-scribble-svg"
                    viewBox="0 0 220 18"
                    preserveAspectRatio="none"
                    aria-hidden="true"
                  >
                    <path
                      className="split-scribble-path"
                      d="M4 12 C54 4, 118 16, 174 7 C192 4, 206 9, 216 6"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="4.5"
                      strokeLinecap="round"
                    />
                  </svg>
                </span>
              </h2>
              <p className="split-block-desc">{item.desc}</p>
              <span className="split-block-cta split-cta-sweep">
                <RollingText>{item.cta}</RollingText>
                <ArrowRight size={18} className="split-block-arrow" aria-hidden="true" />
              </span>
            </a>
          ))}
        </div>

        <div className="split-flank split-flank--right">
          <MediaSlot
            caption="Open-Source Lab"
            subcaption="ESP32 · Computer Vision · CLI"
            aspectRatio="3 / 4"
            tone="forest"
            badge="02"
            accentOutline
          />
        </div>
      </div>
    </Panel>
  );
}
