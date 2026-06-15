import { useLang } from '../i18n.js';
import useScrambleNumber from '../hooks/useScrambleNumber.js';
import useInView from '../hooks/useInView.js';
import useGsapReveal from '../hooks/useGsapReveal.js';

const statsData = [
  { num: 12000, suffix: '+', key: 'stats_clients' },
  { num: 2200, suffix: '+', key: 'stats_pros_label' },
  { num: 58, suffix: '', key: 'stats_wilayas_label' },
  { num: 15000, suffix: '+', key: 'stats_missions_label' },
];

function StatItem({ num, suffix, label, isActive }) {
  const display = useScrambleNumber(num, 1400, isActive);

  return (
    <div className="stats-bar-item">
      <div className="stats-bar-num">
        {display}
        {suffix}
      </div>
      <div className="stats-bar-lbl">{label}</div>
    </div>
  );
}

export default function StatsBar() {
  const { t } = useLang();
  const [countRef, inView] = useInView();
  const revealRef = useGsapReveal('.stats-bar-item', { stagger: 0.12 });

  return (
    <section className="stats-bar" ref={revealRef}>
      <div className="container">
        <div className="stats-bar-grid" ref={countRef}>
          {statsData.map((stat) => (
            <StatItem
              key={stat.key}
              num={stat.num}
              suffix={stat.suffix}
              label={t(stat.key)}
              isActive={inView}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
