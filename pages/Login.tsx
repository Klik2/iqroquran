import React, { useEffect, useRef, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
  Loader2,
  LogIn,
  Languages,
  Check,
  Search,
  ChevronDown,
} from 'lucide-react';
import { useTranslation, languages } from '../contexts/LanguageContext';
import { usePiAuth } from '../contexts/PiAuthContext';
import { triggerHaptic } from '../utils/haptics';

interface LoginProps {
  onLogin: () => void;
}

const Login: React.FC<LoginProps> = ({ onLogin }) => {
  const navigate = useNavigate();
  const {
    t,
    currentLanguage,
    isRTL,
    changeLanguage,
    isLoading: isTranslating,
    translationError,
  } = useTranslation();
  const { signInAsGuest, clearAuthError } = usePiAuth();

  const [isLangOpen, setIsLangOpen] = useState(false);
  const [langFilter, setLangFilter] = useState('');
  const [pendingLang, setPendingLang] = useState<string | null>(null);
  const langMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleOutside = (event: MouseEvent) => {
      if (langMenuRef.current && !langMenuRef.current.contains(event.target as Node)) {
        setIsLangOpen(false);
      }
    };
    if (isLangOpen) {
      document.addEventListener('mousedown', handleOutside);
    }
    return () => document.removeEventListener('mousedown', handleOutside);
  }, [isLangOpen]);

  const filteredLanguages = languages.filter(
    (lang) =>
      lang.name.toLowerCase().includes(langFilter.toLowerCase()) ||
      lang.code.toLowerCase().includes(langFilter.toLowerCase())
  );

  const handleSelectLanguage = async (langCode: string) => {
    if (isTranslating) return;
    triggerHaptic('tap');
    setPendingLang(langCode);
    await changeLanguage(langCode);
    setPendingLang(null);
    setIsLangOpen(false);
    triggerHaptic('success');
  };

  const handleSignIn = () => {
    triggerHaptic('tap');
    clearAuthError();
    signInAsGuest();
    onLogin();
    navigate('/');
  };

  return (
    <div
      dir={isRTL ? 'rtl' : 'ltr'}
      className="relative flex flex-col items-center justify-center min-h-screen bg-soft-white dark:bg-dark-blue px-4 py-16 sm:p-6"
    >
      {/* Top-Right Translate Language Dropdown */}
      <div ref={langMenuRef} className="fixed top-4 right-4 z-50">
        <button
          type="button"
          onClick={() => {
            triggerHaptic('tap');
            setIsLangOpen((prev) => !prev);
          }}
          aria-expanded={isLangOpen}
          aria-haspopup="listbox"
          aria-label={t('selectTranslationLanguage')}
          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white dark:bg-dark-blue-card border border-gray-200 dark:border-gray-700 shadow-sm hover:bg-gray-50 dark:hover:bg-slate-800 text-emerald-dark dark:text-emerald-light text-xs font-semibold transition min-h-[40px]"
        >
          {isTranslating ? (
            <Loader2 className="w-4 h-4 animate-spin shrink-0" />
          ) : (
            <Languages className="w-4 h-4 shrink-0" />
          )}
          <span className="uppercase tracking-wide">{currentLanguage}</span>
          <ChevronDown
            className={`w-3.5 h-3.5 transition-transform ${isLangOpen ? 'rotate-180' : ''}`}
          />
        </button>

        {isLangOpen && (
          <div className="absolute right-0 mt-2 w-72 bg-white dark:bg-dark-blue-card rounded-2xl shadow-2xl border border-gray-200 dark:border-gray-700 p-3 space-y-2.5">
            <div className="flex items-center justify-between text-xs font-semibold text-gray-600 dark:text-gray-300 px-1">
              <span className="flex items-center gap-1.5">
                <Languages className="w-3.5 h-3.5 text-emerald-dark dark:text-emerald-light" />
                {t('language')}
              </span>
              <span className="text-[11px] font-bold text-emerald-dark dark:text-emerald-light truncate max-w-[130px]">
                {languages.find((l) => l.code === currentLanguage)?.name || currentLanguage}
              </span>
            </div>

            <div className="relative">
              <Search
                size={14}
                className="absolute left-2.5 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none"
              />
              <input
                type="text"
                value={langFilter}
                onChange={(e) => setLangFilter(e.target.value)}
                placeholder={t('searchLanguage')}
                aria-label={t('searchLanguage')}
                className="w-full pl-8 pr-3 py-1.5 bg-gray-100 dark:bg-dark-blue border border-gray-200 dark:border-gray-700 rounded-lg text-xs text-gray-800 dark:text-gray-100 focus:outline-none focus:ring-2 focus:ring-emerald-dark"
              />
            </div>

            <div
              role="listbox"
              aria-label={t('language')}
              className="max-h-56 overflow-y-auto space-y-1 pr-1"
            >
              {filteredLanguages.map((lang) => {
                const isSelected = currentLanguage === lang.code;
                const isTranslatingThis = isTranslating && pendingLang === lang.code;
                return (
                  <button
                    key={lang.code}
                    type="button"
                    role="option"
                    aria-selected={isSelected}
                    disabled={isTranslating}
                    onClick={() => void handleSelectLanguage(lang.code)}
                    className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs font-semibold text-left transition ${
                      isSelected
                        ? 'bg-emerald-dark text-white shadow-sm'
                        : 'bg-gray-100/80 dark:bg-dark-blue text-gray-700 dark:text-gray-200 hover:bg-emerald-50 dark:hover:bg-slate-700'
                    } disabled:opacity-60`}
                  >
                    <span className="truncate">{lang.name}</span>
                    {isTranslatingThis ? (
                      <Loader2 size={14} className="animate-spin shrink-0" />
                    ) : isSelected ? (
                      <Check size={14} className="shrink-0" />
                    ) : null}
                  </button>
                );
              })}
            </div>

            {isTranslating && (
              <p className="text-[11px] text-emerald-dark dark:text-emerald-light animate-pulse px-1">
                {t('translating')}...
              </p>
            )}
            {translationError && !isTranslating && (
              <p className="text-[11px] text-red-600 dark:text-red-400 px-1">
                {translationError}
              </p>
            )}
          </div>
        )}
      </div>

      {/* Main Login Card */}
      <div className="w-full max-w-sm text-center">
        <p
          dir="rtl"
          className="font-arabic text-2xl sm:text-3xl text-emerald-dark dark:text-emerald-light mb-4 leading-relaxed"
        >
          بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ
        </p>

        <div className="flex items-center justify-center gap-3 mb-6">
          <img
            src="/assets/aistudio/IQRO_Quran_logo_1848fd23.jpg"
            alt="IQRO Quran Logo"
            className="w-12 h-12 sm:w-14 sm:h-14 rounded-full object-cover shadow-md border-2 border-emerald-dark/20 dark:border-emerald-light/30 shrink-0"
          />
          <h1 className="text-3xl sm:text-4xl font-bold text-emerald-dark dark:text-emerald-light">
            IQRO Quran
          </h1>
        </div>

        <div className="bg-white dark:bg-dark-blue-card p-6 sm:p-8 rounded-2xl shadow-lg border border-gray-100 dark:border-gray-700/60">
          <button
            type="button"
            onClick={handleSignIn}
            className="w-full flex items-center justify-center gap-2 bg-emerald-dark text-white font-semibold py-3.5 px-4 rounded-xl hover:bg-opacity-90 shadow-md transition min-h-[48px]"
          >
            <LogIn className="w-5 h-5 shrink-0" />
            <span>{t('loginSignInButton')}</span>
          </button>
        </div>

        <p className="mt-6 text-xs text-gray-500 dark:text-gray-400 leading-relaxed">
          {t('loginAgreementPrefix')}{' '}
          <Link to="/terms" className="text-emerald-dark dark:text-emerald-light hover:underline">
            {t('termsOfService')}
          </Link>{' '}
          {t('loginAgreementAnd')}{' '}
          <Link to="/privacy" className="text-emerald-dark dark:text-emerald-light hover:underline">
            {t('privacyPolicy')}
          </Link>
          {t('loginAgreementSuffix') && ` ${t('loginAgreementSuffix')}`}
        </p>

        <p className="mt-4 text-xs sm:text-sm text-gray-600 dark:text-gray-300 leading-relaxed">
          {t('loginTranslateHint')}
        </p>
      </div>
    </div>
  );
};

export default Login;