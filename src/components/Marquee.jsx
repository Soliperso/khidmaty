import { useLang } from '../i18n.js';

const ITEMS = [
  { icon: '🔧', fr: 'Plomberie', ar: 'السباكة' },
  { icon: '⚡', fr: 'Électricité', ar: 'الكهرباء' },
  { icon: '🎨', fr: 'Peinture', ar: 'الدهان' },
  { icon: '❄️', fr: 'Climatisation', ar: 'التكييف' },
  { icon: '🏠', fr: 'Ménage', ar: 'التنظيف' },
  { icon: '🏗️', fr: 'Maçonnerie', ar: 'البناء' },
  { icon: '🔨', fr: 'Menuiserie', ar: 'النجارة' },
  { icon: '🌿', fr: 'Jardinage', ar: 'البستنة' },
  { icon: '🚗', fr: 'Mécanique', ar: 'ميكانيك' },
  { icon: '💻', fr: 'Informatique', ar: 'إعلام آلي' },
  { icon: '📚', fr: 'Cours', ar: 'دروس' },
];

export default function Marquee() {
  const { lang } = useLang();
  const items = [...ITEMS, ...ITEMS, ...ITEMS];

  return (
    <div className="marquee-outer" aria-hidden="true">
      <div className="marquee-track">
        {items.map((item, i) => (
          <span className="marquee-item" key={i}>
            <span className="marquee-icon">{item.icon}</span>
            {item[lang]}
          </span>
        ))}
      </div>
    </div>
  );
}
