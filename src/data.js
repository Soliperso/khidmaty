// Reference + marketplace data (wilayas, categories, providers, reviews) now
// lives in Supabase and is loaded via src/lib/DataContext.jsx (useData()).
// What remains here is static marketing content and avatar helpers.

const colors = ['#11694b', '#b56a1e', '#3b5fa0', '#8a4baf', '#c2503c', '#1f7a8c', '#6b7d2c', '#a04468', '#386641'];

export const testimonials = [
  {
    name: 'Fatima Z.', city: { fr: 'Alger', ar: 'الجزائر' }, rating: 4.8,
    quote: {
      fr: 'J\'ai trouvé un plombier vérifié en moins d\'une heure. Trois devis reçus le jour même, j\'ai pu comparer tranquillement.',
      ar: 'وجدت سبّاكًا موثّقًا في أقل من ساعة. استلمت ثلاثة عروض في نفس اليوم وقارنت بكل راحة.',
    },
  },
  {
    name: 'Yacine B.', city: { fr: 'Oran', ar: 'وهران' }, rating: 5.0,
    quote: {
      fr: 'En tant qu\'électricien, Khidmaty m\'apporte des clients sérieux chaque semaine. Mon activité a doublé en six mois.',
      ar: 'كوني كهربائيًا، توفر لي خدمتي عملاء جادّين كل أسبوع. تضاعف نشاطي في ستة أشهر.',
    },
  },
  {
    name: 'Salima M.', city: { fr: 'Constantine', ar: 'قسنطينة' }, rating: 4.9,
    quote: {
      fr: 'Les avis clients m\'ont aidée à choisir une femme de ménage de confiance. Service impeccable depuis des mois.',
      ar: 'ساعدتني تقييمات العملاء على اختيار عاملة تنظيف موثوقة. خدمة ممتازة منذ أشهر.',
    },
  },
  {
    name: 'Omar K.', city: { fr: 'Tizi Ouzou', ar: 'تيزي وزو' }, rating: 4.8,
    quote: {
      fr: 'J\'ai trouvé un électricien vérifié et compétent pour mon projet. Travail professionnel et délais respectés.',
      ar: 'وجدت كهربائيًا موثّقًا وكفؤًا لمشروعي. عمل احترافي والمواعيد محترمة.',
    },
  },
  {
    name: 'Nadia B.', city: { fr: 'Sétif', ar: 'سطيف' }, rating: 5.0,
    quote: {
      fr: 'Application facile à utiliser. Les professionnels sont vraiment vérifiés et sérieux. Je recommande!',
      ar: 'التطبيق سهل الاستخدام جداً. المحترفون موثوقون وجادون فعلاً. أنصح به!',
    },
  },
  {
    name: 'Rachid M.', city: { fr: 'Blida', ar: 'البليدة' }, rating: 4.9,
    quote: {
      fr: 'Comme professionnel, j\'ai reçu des demandes de clients qualifiés. Khidmaty m\'a aidé à développer mon activité.',
      ar: 'كمحترف، تلقيت طلبات من عملاء مؤهلين. ساعدتني خدمتي على تطوير نشاطي.',
    },
  },
];

export const heroStats = [
  { num: '2 200', suffix: '+', key: 'stat_pros' },
  { num: '15 000', suffix: '+', key: 'stat_jobs' },
  { num: '58', suffix: '', key: 'stat_wilayas' },
];

export function avatarColor(id) {
  // ids are now UUID strings (were integers) — hash to a stable palette index.
  const str = String(id);
  let h = 0;
  for (let i = 0; i < str.length; i++) h = (h * 31 + str.charCodeAt(i)) >>> 0;
  return colors[h % colors.length];
}

export function initials(name) {
  return name.split(' ').map((p) => p[0]).join('').slice(0, 2).toUpperCase();
}
