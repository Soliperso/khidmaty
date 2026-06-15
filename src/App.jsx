import { useEffect, useMemo, useState } from 'react';
import { LangContext, translations, useLang } from './i18n.js';
import { useData } from './lib/DataContext.jsx';
import { scrollToEl } from './lib/scroll.js';
import Grain from './components/Grain.jsx';
import Cursor from './components/Cursor.jsx';
import Header from './components/Header.jsx';
import Hero from './components/Hero.jsx';
import Marquee from './components/Marquee.jsx';
import BigMarquee from './components/BigMarquee.jsx';
import Categories from './components/Categories.jsx';
import HowItWorks from './components/HowItWorks.jsx';
import StatsBar from './components/StatsBar.jsx';
import Providers from './components/Providers.jsx';
import CtaPro from './components/CtaPro.jsx';
import Testimonials from './components/Testimonials.jsx';
import FAQ from './components/FAQ.jsx';
import FooterCta from './components/FooterCta.jsx';
import Footer from './components/Footer.jsx';
import FooterReveal from './components/FooterReveal.jsx';
import Preloader from './components/Preloader.jsx';
import SceneRoot, { canRun3D } from './components/three/SceneRoot.jsx';
import QuoteModal from './components/QuoteModal.jsx';
import ProfileModal from './components/ProfileModal.jsx';
import AuthModal from './components/AuthModal.jsx';
import AccountModal from './components/AccountModal.jsx';
import Toast from './components/Toast.jsx';

function SkipLink() {
  const { t } = useLang();
  return (
    <a href="#main-content" className="skip-link">
      {t('skip_to_content')}
    </a>
  );
}

export default function App() {
  const [lang, setLang] = useState('fr');
  const [quoteOpen, setQuoteOpen] = useState(false);
  const [quoteCat, setQuoteCat] = useState('');
  const [profilePro, setProfilePro] = useState(null);
  const [toast, setToast] = useState('');
  const [catFilter, setCatFilter] = useState('all');
  const [wilayaFilter, setWilayaFilter] = useState('all');
  const [introDone, setIntroDone] = useState(false);
  const [sceneActive] = useState(() => canRun3D());
  const [authOpen, setAuthOpen] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);
  const { categories } = useData();

  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
  }, [lang]);

  const ctx = useMemo(
    () => ({ lang, setLang, t: (key) => translations[lang][key] ?? key }),
    [lang]
  );

  const openQuote = (catId = '') => {
    setQuoteCat(catId);
    setProfilePro(null);
    setQuoteOpen(true);
  };

  const showToast = (msg) => {
    setToast(msg);
    window.setTimeout(() => setToast(''), 3200);
  };

  const onSearch = (cat, wilaya) => {
    setCatFilter(cat || 'all');
    setWilayaFilter(wilaya || 'all');
    scrollToEl(document.getElementById('pros'));
  };

  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const onScroll = () => {
      const total = document.documentElement.scrollHeight - window.innerHeight;
      const pct = total > 0 ? (window.scrollY / total) * 100 : 0;
      document.documentElement.style.setProperty('--scroll-pct', `${pct}%`);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <LangContext.Provider value={ctx}>
      <Preloader onIntroStart={() => setIntroDone(true)} sceneActive={sceneActive} />
      {/* 3D balloons animation disabled */}
      {/* <SceneRoot /> */}
      <Grain />
      <div className="scroll-progress" aria-hidden="true" />
      <Cursor />
      <SkipLink />
      <Header
        onRequest={() => openQuote()}
        onLogin={() => setAuthOpen(true)}
        onAccount={() => setAccountOpen(true)}
      />
      <main id="main-content">
        <Hero onSearch={onSearch} onRequest={() => openQuote()} introDone={introDone} sceneActive={sceneActive} />
        <div className="section-sheet">
        <Marquee />
        <Categories onPick={(catId) => openQuote(catId)} />
        <HowItWorks />
        <StatsBar />
        <BigMarquee words={categories.slice(0, 6)} />
        <Providers
          catFilter={catFilter}
          wilayaFilter={wilayaFilter}
          setCatFilter={setCatFilter}
          setWilayaFilter={setWilayaFilter}
          onProfile={setProfilePro}
          onQuote={(pro) => openQuote(pro.cat)}
        />
        <CtaPro onJoin={() => { window.location.href = '/pro?signup'; }} />
        <Testimonials />
        <BigMarquee
          words={[
            { fr: 'Confiance', ar: 'ثقة' },
            { fr: 'Vérifié', ar: 'موثّق' },
            { fr: 'Rapide', ar: 'سريع' },
            { fr: 'Gratuit', ar: 'مجاني' },
          ]}
        />
        <FAQ />
        </div>
      </main>
      <FooterReveal>
        <FooterCta onRequest={() => openQuote()} />
        <Footer />
      </FooterReveal>
      {quoteOpen && (
        <QuoteModal
          initialCat={quoteCat}
          onClose={() => setQuoteOpen(false)}
        />
      )}
      {profilePro && (
        <ProfileModal
          pro={profilePro}
          onClose={() => setProfilePro(null)}
          onQuote={() => openQuote(profilePro.cat)}
        />
      )}
      {authOpen && <AuthModal onClose={() => setAuthOpen(false)} />}
      {accountOpen && <AccountModal onClose={() => setAccountOpen(false)} />}
      <Toast message={toast} />
    </LangContext.Provider>
  );
}
