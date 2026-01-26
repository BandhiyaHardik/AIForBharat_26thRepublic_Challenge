/**
 * Internationalization Configuration
 * React-i18next setup with automatic language detection and RTL support
 */

import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import LanguageDetector from 'i18next-browser-languagedetector';

// Import translation resources
import enTranslations from '../locales/en/common.json';
import hiTranslations from '../locales/hi/common.json';
import guTranslations from '../locales/gu/common.json';
import taTranslations from '../locales/ta/common.json';
import teTranslations from '../locales/te/common.json';
import bnTranslations from '../locales/bn/common.json';
import arTranslations from '../locales/ar/common.json';
import urTranslations from '../locales/ur/common.json';

// Translation resources
const resources = {
  en: {
    common: enTranslations,
  },
  hi: {
    common: hiTranslations,
  },
  gu: {
    common: guTranslations,
  },
  ta: {
    common: taTranslations,
  },
  te: {
    common: teTranslations,
  },
  bn: {
    common: bnTranslations,
  },
  ar: {
    common: arTranslations,
  },
  ur: {
    common: urTranslations,
  },
};

// Supported languages
export const SUPPORTED_LANGUAGE_CODES = ['en', 'hi', 'gu', 'ta', 'te', 'bn', 'ar', 'ur'];

// RTL languages
export const RTL_LANGUAGES = ['ar', 'ur'];

// Language detection options
const detectionOptions = {
  // Order of language detection methods
  order: ['localStorage', 'navigator', 'htmlTag'],
  
  // Cache user language
  caches: ['localStorage'],
  
  // Exclude certain detection methods
  excludeCacheFor: ['cimode'],
  
  // Check for supported languages only
  checkWhitelist: true,
};

// Initialize i18next
i18n
  .use(LanguageDetector) // Detect user language
  .use(initReactI18next) // Pass i18n instance to react-i18next
  .init({
    // Translation resources
    resources,
    
    // Fallback language
    fallbackLng: 'en',
    
    // Supported languages
    supportedLngs: SUPPORTED_LANGUAGE_CODES,
    
    // Language detection
    detection: detectionOptions,
    
    // Namespace configuration
    defaultNS: 'common',
    ns: ['common'],
    
    // Interpolation options
    interpolation: {
      escapeValue: false, // React already escapes values
    },
    
    // React options
    react: {
      useSuspense: false, // Disable suspense for SSR compatibility
    },
    
    // Debug mode (only in development)
    debug: import.meta.env.DEV,
    
    // Pluralization rules
    pluralSeparator: '_',
    contextSeparator: '_',
    
    // Key separator
    keySeparator: '.',
    nsSeparator: ':',
  });

// Helper function to check if language is RTL
export const isRTL = (language: string): boolean => {
  return RTL_LANGUAGES.includes(language);
};

// Helper function to get text direction
export const getTextDirection = (language: string): 'ltr' | 'rtl' => {
  return isRTL(language) ? 'rtl' : 'ltr';
};

// Helper function to change language and update document direction
export const changeLanguage = async (language: string): Promise<void> => {
  await i18n.changeLanguage(language);
  
  // Update document direction
  const direction = getTextDirection(language);
  document.documentElement.dir = direction;
  document.documentElement.lang = language;
  
  // Update font family based on language
  const fontFamily = getFontFamily(language);
  document.documentElement.style.fontFamily = fontFamily;
};

// Helper function to get appropriate font family for language
export const getFontFamily = (language: string): string => {
  const fontMap: Record<string, string> = {
    en: 'Inter, system-ui, sans-serif',
    hi: 'Noto Sans Devanagari, system-ui, sans-serif',
    gu: 'Noto Sans Gujarati, system-ui, sans-serif',
    ta: 'Noto Sans Tamil, system-ui, sans-serif',
    te: 'Noto Sans Telugu, system-ui, sans-serif',
    bn: 'Noto Sans Bengali, system-ui, sans-serif',
    ar: 'Noto Sans Arabic, system-ui, sans-serif',
    ur: 'Noto Sans Arabic, system-ui, sans-serif',
  };
  
  return fontMap[language] || fontMap.en;
};

// Initialize document direction on load
const currentLanguage = i18n.language || 'en';
document.documentElement.dir = getTextDirection(currentLanguage);
document.documentElement.lang = currentLanguage;
document.documentElement.style.fontFamily = getFontFamily(currentLanguage);

export default i18n;