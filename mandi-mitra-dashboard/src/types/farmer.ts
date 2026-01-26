/**
 * Farmer Profile Interface
 * Supports multilingual names and text direction for RTL languages
 */
export interface FarmerProfile {
  /** Farmer's name in multiple languages using ISO language codes */
  name: {
    [languageCode: string]: string; // e.g., 'en': 'Hardik', 'gu': 'હરદીક'
  };
  
  /** Current location of the farmer */
  location: string;
  
  /** Current produce load in kilograms */
  currentLoad: number;
  
  /** Preferred language using ISO 639-1 codes (e.g., 'en', 'gu', 'hi', 'ta', 'ar') */
  preferredLanguage: string;
  
  /** Text direction for the preferred language */
  textDirection: 'ltr' | 'rtl';
  
  /** Optional farmer ID for identification */
  id?: string;
  
  /** Contact information */
  contact?: {
    phone?: string;
    email?: string;
  };
  
  /** Farmer's experience level */
  experienceLevel?: 'beginner' | 'intermediate' | 'expert';
}

/**
 * Language configuration for supported languages
 */
export interface LanguageConfig {
  /** ISO 639-1 language code */
  code: string;
  
  /** Display name of the language in its native script */
  name: string;
  
  /** Display name in English */
  englishName: string;
  
  /** Text direction */
  direction: 'ltr' | 'rtl';
  
  /** Font family for proper rendering */
  fontFamily: string;
  
  /** Whether this language is currently supported */
  isSupported: boolean;
}

/**
 * Supported languages with their configurations
 */
export const SUPPORTED_LANGUAGES: LanguageConfig[] = [
  {
    code: 'en',
    name: 'English',
    englishName: 'English',
    direction: 'ltr',
    fontFamily: 'Inter, sans-serif',
    isSupported: true,
  },
  {
    code: 'hi',
    name: 'हिन्दी',
    englishName: 'Hindi',
    direction: 'ltr',
    fontFamily: 'Noto Sans Devanagari, sans-serif',
    isSupported: true,
  },
  {
    code: 'gu',
    name: 'ગુજરાતી',
    englishName: 'Gujarati',
    direction: 'ltr',
    fontFamily: 'Noto Sans Gujarati, sans-serif',
    isSupported: true,
  },
  {
    code: 'ta',
    name: 'தமிழ்',
    englishName: 'Tamil',
    direction: 'ltr',
    fontFamily: 'Noto Sans Tamil, sans-serif',
    isSupported: true,
  },
  {
    code: 'te',
    name: 'తెలుగు',
    englishName: 'Telugu',
    direction: 'ltr',
    fontFamily: 'Noto Sans Telugu, sans-serif',
    isSupported: true,
  },
  {
    code: 'bn',
    name: 'বাংলা',
    englishName: 'Bengali',
    direction: 'ltr',
    fontFamily: 'Noto Sans Bengali, sans-serif',
    isSupported: true,
  },
  {
    code: 'ar',
    name: 'العربية',
    englishName: 'Arabic',
    direction: 'rtl',
    fontFamily: 'Noto Sans Arabic, sans-serif',
    isSupported: true,
  },
  {
    code: 'ur',
    name: 'اردو',
    englishName: 'Urdu',
    direction: 'rtl',
    fontFamily: 'Noto Sans Arabic, sans-serif',
    isSupported: true,
  },
];

/**
 * Helper function to get language configuration by code
 */
export const getLanguageConfig = (code: string): LanguageConfig | undefined => {
  return SUPPORTED_LANGUAGES.find(lang => lang.code === code);
};

/**
 * Helper function to get text direction for a language
 */
export const getTextDirection = (languageCode: string): 'ltr' | 'rtl' => {
  const config = getLanguageConfig(languageCode);
  return config?.direction || 'ltr';
};