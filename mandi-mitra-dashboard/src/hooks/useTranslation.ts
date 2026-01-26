/**
 * Custom Translation Hook
 * Enhanced useTranslation hook with additional utilities for Mandi-Mitra
 */

import { useTranslation as useI18nTranslation } from 'react-i18next';
import { getTextDirection, isRTL } from '../i18n';

export const useTranslation = () => {
  const { t, i18n, ready } = useI18nTranslation();
  
  const currentLanguage = i18n.language;
  const textDirection = getTextDirection(currentLanguage);
  const isRightToLeft = isRTL(currentLanguage);
  
  // Helper function to format currency based on locale
  const formatCurrency = (amount: number): string => {
    return new Intl.NumberFormat(currentLanguage === 'en' ? 'en-IN' : currentLanguage, {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  };
  
  // Helper function to format numbers based on locale
  const formatNumber = (number: number): string => {
    return new Intl.NumberFormat(currentLanguage === 'en' ? 'en-IN' : currentLanguage).format(number);
  };
  
  // Helper function to format dates based on locale
  const formatDate = (date: Date): string => {
    return new Intl.DateTimeFormat(currentLanguage === 'en' ? 'en-IN' : currentLanguage, {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    }).format(date);
  };
  
  // Helper function to format time based on locale
  const formatTime = (date: Date): string => {
    return new Intl.DateTimeFormat(currentLanguage === 'en' ? 'en-IN' : currentLanguage, {
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
    }).format(date);
  };
  
  // Helper function to get direction-aware CSS classes
  const getDirectionClasses = (ltrClasses: string, rtlClasses?: string): string => {
    if (isRightToLeft && rtlClasses) {
      return rtlClasses;
    }
    return ltrClasses;
  };
  
  // Helper function to get margin/padding classes based on direction
  const getSpacingClasses = (property: 'margin' | 'padding', side: 'left' | 'right', size: string): string => {
    const prefix = property === 'margin' ? 'm' : 'p';
    const actualSide = isRightToLeft ? (side === 'left' ? 'r' : 'l') : side.charAt(0);
    return `${prefix}${actualSide}-${size}`;
  };
  
  return {
    t,
    i18n,
    ready,
    currentLanguage,
    textDirection,
    isRightToLeft,
    formatCurrency,
    formatNumber,
    formatDate,
    formatTime,
    getDirectionClasses,
    getSpacingClasses,
  };
};

export default useTranslation;