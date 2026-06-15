import { useLang } from '../i18n.js';
import useMagnetic from '../hooks/useMagnetic.js';
import useGsapReveal from '../hooks/useGsapReveal.js';

export default function CtaPro({ onJoin }) {
  const { t } = useLang();
  const perks = [t('perk1'), t('perk2'), t('perk3'), t('perk4')];
  const magnetRef = useMagnetic();
  const revealRef = useGsapReveal('.cta-pro', { stagger: 0 });

  return (
    <section id="join" ref={revealRef}>
      <div className="container">
        <div className="aurora-orb aurora-orb-1" style={{ width: '400px', height: '400px', top: '-60px', left: '-60px' }} aria-hidden="true" />
        <div className="aurora-orb aurora-orb-2" style={{ width: '350px', height: '350px', bottom: '-50px', right: '-40px' }} aria-hidden="true" />

        <div className="cta-pro">
          <div>
            <h2>{t('cta_title')}</h2>
            <p>{t('cta_sub')}</p>
            <button ref={magnetRef} className="btn btn-amber" onClick={onJoin}>
              {t('cta_btn')}
            </button>
          </div>
          <div className="cta-perks">
            {perks.map((p) => (
              <div className="perk" key={p}>
                <span className="check-ico-lg">✓</span> {p}
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
