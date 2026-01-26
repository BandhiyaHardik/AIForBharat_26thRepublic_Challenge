/**
 * Theme type definitions and helper utilities for the Mandi-Mitra dashboard.
 */

export type ThemeMode = 'light' | 'dark' | 'republic-day';

export interface ThemePalette {
	primary: string;
	secondary: string;
	accent: string;
	background: string;
	surface: string;
	text: string;
	textSecondary: string;
	border: string;
	saffron: string;
	white: string;
	green: string;
}

export interface ThemeConfig {
	mode: ThemeMode;
	name: string;
	description: string;
	palette: ThemePalette;
}

export interface ThemePreferences {
	mode: ThemeMode;
	lastUpdated: Date;
}

export type ThemeCSSVariables = Record<string, string>;

const lightPalette: ThemePalette = {
	primary: '#FF671F',
	secondary: '#046A38',
	accent: '#667eea',
	background: '#ffffff',
	surface: '#f8fafc',
	text: '#1f2937',
	textSecondary: '#6b7280',
	border: '#e5e7eb',
	saffron: '#FF671F',
	white: '#ffffff',
	green: '#046A38',
};

const darkPalette: ThemePalette = {
	primary: '#FF8A3D',
	secondary: '#34D399',
	accent: '#a855f7',
	background: '#0f172a',
	surface: '#1f2937',
	text: '#f8fafc',
	textSecondary: '#94a3b8',
	border: '#1e293b',
	saffron: '#FF8A3D',
	white: '#ffffff',
	green: '#34D399',
};

const republicPalette: ThemePalette = {
	primary: '#FF671F',
	secondary: '#046A38',
	accent: '#2563eb',
	background: '#f0f9ff',
	surface: '#ffffff',
	text: '#0f172a',
	textSecondary: '#475569',
	border: '#e2e8f0',
	saffron: '#FF671F',
	white: '#ffffff',
	green: '#046A38',
};

export const THEME_CONFIGS: Record<ThemeMode, ThemeConfig> = {
	light: {
		mode: 'light',
		name: 'Light',
		description: 'Bright, clean look for daytime use.',
		palette: lightPalette,
	},
	dark: {
		mode: 'dark',
		name: 'Dark',
		description: 'High-contrast theme for low light conditions.',
		palette: darkPalette,
	},
	'republic-day': {
		mode: 'republic-day',
		name: 'Republic Day',
		description: 'Celebratory saffron-white-green experience.',
		palette: republicPalette,
	},
};

export const getThemeConfig = (mode: ThemeMode): ThemeConfig => {
	return THEME_CONFIGS[mode] ?? THEME_CONFIGS['republic-day'];
};

export const themeConfigToCSSVariables = (config: ThemeConfig): ThemeCSSVariables => {
	const { palette } = config;
	return {
		'--color-primary': palette.primary,
		'--color-secondary': palette.secondary,
		'--color-accent': palette.accent,
		'--color-background': palette.background,
		'--color-surface': palette.surface,
		'--color-text': palette.text,
		'--color-text-secondary': palette.textSecondary,
		'--color-border': palette.border,
		'--color-saffron': palette.saffron,
		'--color-white': palette.white,
		'--color-green': palette.green,
		'--gradient-tricolor': 'linear-gradient(135deg, #FF671F 0%, #FFFFFF 50%, #046A38 100%)',
		'--gradient-ai': config.mode === 'dark'
			? 'linear-gradient(135deg, #4c1d95 0%, #581c87 100%)'
			: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
		'--gradient-card': config.mode === 'dark'
			? 'linear-gradient(135deg, #1f2937 0%, #0f172a 100%)'
			: 'linear-gradient(135deg, #f8fafc 0%, #e2e8f0 100%)',
	};
};

const isBrowser = typeof window !== 'undefined';

export const getSystemThemePreference = (): ThemeMode => {
	if (!isBrowser) {
		return 'republic-day';
	}

	if (window.matchMedia('(prefers-color-scheme: dark)').matches) {
		return 'dark';
	}

	return 'light';
};

export const prefersReducedMotion = (): boolean => {
	return isBrowser ? window.matchMedia('(prefers-reduced-motion: reduce)').matches : false;
};

export const prefersHighContrast = (): boolean => {
	return isBrowser ? window.matchMedia('(prefers-contrast: more)').matches : false;
};
