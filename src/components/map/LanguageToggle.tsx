import React from 'react';
import { useLanguage } from '@/i18n/LanguageContext';

const LanguageToggle: React.FC = () => {
  const { lang, setLang } = useLanguage();

  return (
    <button
      onClick={() => setLang(lang === 'vi' ? 'en' : 'vi')}
      className="absolute top-4 right-4 z-30 md:right-auto md:left-[calc(22rem+21rem+1rem)] bg-card rounded-xl shadow-lg border border-border px-3 py-2 text-xs font-semibold text-foreground hover:bg-muted transition-colors"
    >
      {lang === 'vi' ? '🇬🇧 EN' : '🇻🇳 VI'}
    </button>
  );
};

export default LanguageToggle;
