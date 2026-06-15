import { useLang } from '../i18n.js';
import { ClipboardList, MessageSquare, ShieldCheck } from 'lucide-react';
import { useScrubStagger } from '../hooks/useSectionTransition.js';
import useTilt from '../hooks/useTilt.js';
import SectionHeader from './ui/SectionHeader.jsx';

function HowCard({ step, index }) {
  const tiltRef = useTilt();
  const StepIcon = step.icon;

  return (
    <div ref={tiltRef} className="how-card tilt-card">
      <div className="tilt-sheen" aria-hidden="true" />
      <div className="how-step-badge">
        <StepIcon size={28} className="how-icon" />
        <div className="how-num">{index + 1}</div>
      </div>
      <h3>{step.t}</h3>
      <p>{step.p}</p>
    </div>
  );
}

export default function HowItWorks() {
  const { t } = useLang();
  const gridRef = useScrubStagger('.how-card');
  const steps = [
    { t: t('how1_t'), p: t('how1_p'), icon: ClipboardList },
    { t: t('how2_t'), p: t('how2_p'), icon: MessageSquare },
    { t: t('how3_t'), p: t('how3_p'), icon: ShieldCheck },
  ];

  return (
    <section className="how" id="how">
      <div className="container">
        <SectionHeader
          kicker={t('how_kicker')}
          title={t('how_title')}
          subtitle={t('how_sub')}
        />
        <div className="how-grid" ref={gridRef}>
          {steps.map((s, i) => (
            <HowCard key={i} step={s} index={i} />
          ))}
        </div>
      </div>
    </section>
  );
}
