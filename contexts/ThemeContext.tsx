import React, { createContext, useContext, useState, useCallback, ReactNode, useMemo, useEffect } from 'react';
import { Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

export type ThemeMode = 'light' | 'dark';
export type VisualStyle = 'neumorphic' | 'glass';
export type AccentColor = 'green' | 'blue' | 'purple';

const THEME_STORAGE_KEY = '@weeco_theme_mode';
const STYLE_STORAGE_KEY = '@weeco_visual_style';
const ACCENT_STORAGE_KEY = '@weeco_accent_color';

export const ACCENT_PALETTES = {
  green: { primary: '#4CAF50', dark: '#2E9D3E', light: '#81C784', glow: 'rgba(76,175,80,0.25)' },
  blue: { primary: '#2196F3', dark: '#1976D2', light: '#64B5F6', glow: 'rgba(33,150,243,0.25)' },
  purple: { primary: '#7C3AED', dark: '#6D28D9', light: '#A78BFA', glow: 'rgba(124,58,237,0.25)' },
} as const;

// ── Light Neumorphic - Metallic Silver ──
const lightColors = {
  background: '#C8D0DC',
  backgroundSecondary: '#CDD5E0',
  backgroundTertiary: '#D2DAE4',
  surface: '#E0E5EC',
  surfaceElevated: '#E8ECF2',
  surfaceTinted: '#D6DCE6',
  textPrimary: '#1A2332',
  textSecondary: '#5A6A7E',
  textTertiary: '#8896A8',
  textInverse: '#FFFFFF',
  border: '#B4BCC8',
  borderLight: '#C8D0DC',
  card: '#E2E7EE',
  cardElevated: '#EBF0F5',
  tabBar: '#C8D0DC',
  tabBarBorder: '#B4BCC8',
  inputBg: '#D4DAE4',
  inputBorder: '#B8C2CE',
  neuShadowDark: '#8A96A8',
  neuShadowLight: '#FFFFFF',
  neuHighlight: 'rgba(255,255,255,0.85)',
};

// ── Light Glass ──
const glassLightColors = {
  ...lightColors,
  background: '#D8DFE8',
  backgroundSecondary: '#D2D9E3',
  backgroundTertiary: '#CBD4DF',
  surface: 'rgba(255,255,255,0.42)',
  surfaceElevated: 'rgba(255,255,255,0.55)',
  surfaceTinted: 'rgba(255,255,255,0.28)',
  card: 'rgba(255,255,255,0.40)',
  cardElevated: 'rgba(255,255,255,0.52)',
  tabBar: 'rgba(235,240,248,0.72)',
  inputBg: 'rgba(255,255,255,0.35)',
  inputBorder: 'rgba(180,195,215,0.35)',
  neuHighlight: 'rgba(255,255,255,0.85)',
};

// ── Dark Neumorphic - Charcoal Metallic ──
const darkColors = {
  background: '#121514',
  backgroundSecondary: '#141716',
  backgroundTertiary: '#161918',
  surface: '#1E2220',
  surfaceElevated: '#252928',
  surfaceTinted: '#1A1E1C',
  textPrimary: '#E8ECF0',
  textSecondary: '#8B949E',
  textTertiary: '#585F6A',
  textInverse: '#0D1117',
  border: '#2A2E2C',
  borderLight: '#232726',
  card: '#1E2220',
  cardElevated: '#252928',
  tabBar: '#121514',
  tabBarBorder: '#1E2220',
  inputBg: '#1E2220',
  inputBorder: '#2A2E2C',
  neuShadowDark: '#000000',
  neuShadowLight: '#2A2E2C',
  neuHighlight: 'rgba(255,255,255,0.05)',
};

// ── Dark Glass ──
const glassDarkColors = {
  ...darkColors,
  background: '#121212',
  backgroundSecondary: '#141414',
  backgroundTertiary: '#161616',
  surface: 'rgba(30,30,30,0.65)',
  surfaceElevated: 'rgba(40,40,40,0.72)',
  surfaceTinted: 'rgba(28,28,28,0.50)',
  card: 'rgba(30,30,30,0.60)',
  cardElevated: 'rgba(38,38,38,0.68)',
  tabBar: 'rgba(18,18,18,0.82)',
  inputBg: 'rgba(38,38,38,0.65)',
  inputBorder: 'rgba(255,255,255,0.08)',
  border: 'rgba(255,255,255,0.08)',
  borderLight: 'rgba(255,255,255,0.05)',
  neuShadowDark: '#000000',
  neuShadowLight: '#1A1A1A',
  neuHighlight: 'rgba(255,255,255,0.04)',
};

export type ThemeColors = typeof lightColors;

interface ThemeContextType {
  mode: ThemeMode;
  colors: ThemeColors;
  isDark: boolean;
  isGlass: boolean;
  isDarkGlass: boolean;
  isLightGlass: boolean;
  visualStyle: VisualStyle;
  accentColor: AccentColor;
  accent: { primary: string; dark: string; light: string; glow: string };
  toggleTheme: () => void;
  setThemeMode: (mode: ThemeMode) => void;
  toggleVisualStyle: () => void;
  setVisualStyle: (style: VisualStyle) => void;
  setAccentColor: (color: AccentColor) => void;
  shadows: {
    card: any;
    cardElevated: any;
    modal: any;
    neumorphic: any;
    neumorphicInset: any;
  };
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [mode, setMode] = useState<ThemeMode>('light');
  const [visualStyle, setVisualStyleState] = useState<VisualStyle>('glass');
  const [accentColor, setAccentColorState] = useState<AccentColor>('green');
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    Promise.all([
      AsyncStorage.getItem(THEME_STORAGE_KEY),
      AsyncStorage.getItem(STYLE_STORAGE_KEY),
      AsyncStorage.getItem(ACCENT_STORAGE_KEY),
    ]).then(([savedMode, savedStyle, savedAccent]) => {
      if (savedMode === 'dark' || savedMode === 'light') setMode(savedMode);
      if (savedStyle === 'neumorphic' || savedStyle === 'glass') setVisualStyleState(savedStyle);
      if (savedAccent === 'green' || savedAccent === 'blue' || savedAccent === 'purple') setAccentColorState(savedAccent);
      setLoaded(true);
    }).catch(() => setLoaded(true));
  }, []);

  useEffect(() => {
    if (loaded) {
      AsyncStorage.setItem(THEME_STORAGE_KEY, mode).catch(() => {});
      AsyncStorage.setItem(STYLE_STORAGE_KEY, visualStyle).catch(() => {});
      AsyncStorage.setItem(ACCENT_STORAGE_KEY, accentColor).catch(() => {});
    }
  }, [mode, visualStyle, accentColor, loaded]);

  const isDark = mode === 'dark';
  const isGlass = visualStyle === 'glass';
  const isDarkGlass = isDark && isGlass;
  const isLightGlass = !isDark && isGlass;
  const accent = useMemo(() => ACCENT_PALETTES[accentColor], [accentColor]);

  const colors = useMemo(() => {
    if (isDarkGlass) return glassDarkColors;
    if (isDark) return darkColors;
    if (isGlass) return glassLightColors;
    return lightColors;
  }, [isDark, isGlass, isDarkGlass]);

  const shadows = useMemo(() => {
    const glassShadow = isDark
      ? {
          ios: { shadowColor: '#000', shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.35, shadowRadius: 24 },
          android: { elevation: 6 },
          default: { shadowColor: '#000', shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.35, shadowRadius: 24 },
        }
      : {
          ios: { shadowColor: '#8A96A8', shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.12, shadowRadius: 24 },
          android: { elevation: 4 },
          default: { shadowColor: '#8A96A8', shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.12, shadowRadius: 24 },
        };

    return {
      card: Platform.select(isGlass ? glassShadow : {
        ios: {
          shadowColor: isDark ? '#000' : '#7A8494',
          shadowOffset: { width: 3, height: 5 },
          shadowOpacity: isDark ? 0.5 : 0.25,
          shadowRadius: 14,
        },
        android: { elevation: isDark ? 8 : 6 },
        default: {
          shadowColor: isDark ? '#000' : '#7A8494',
          shadowOffset: { width: 3, height: 5 },
          shadowOpacity: isDark ? 0.5 : 0.25,
          shadowRadius: 14,
        },
      }),
      cardElevated: Platform.select(isGlass ? {
        ios: {
          shadowColor: isDark ? '#000' : '#7A8898',
          shadowOffset: { width: 0, height: 10 },
          shadowOpacity: isDark ? 0.45 : 0.15,
          shadowRadius: 28,
        },
        android: { elevation: 6 },
        default: {
          shadowColor: isDark ? '#000' : '#7A8898',
          shadowOffset: { width: 0, height: 10 },
          shadowOpacity: isDark ? 0.45 : 0.15,
          shadowRadius: 28,
        },
      } : {
        ios: {
          shadowColor: isDark ? '#000' : '#6A7686',
          shadowOffset: { width: 5, height: 8 },
          shadowOpacity: isDark ? 0.6 : 0.30,
          shadowRadius: 20,
        },
        android: { elevation: isDark ? 14 : 10 },
        default: {
          shadowColor: isDark ? '#000' : '#6A7686',
          shadowOffset: { width: 5, height: 8 },
          shadowOpacity: isDark ? 0.6 : 0.30,
          shadowRadius: 20,
        },
      }),
      modal: Platform.select({
        ios: {
          shadowColor: '#000',
          shadowOffset: { width: 0, height: 14 },
          shadowOpacity: isDark ? 0.75 : 0.4,
          shadowRadius: 32,
        },
        android: { elevation: 26 },
        default: {
          shadowColor: '#000',
          shadowOffset: { width: 0, height: 14 },
          shadowOpacity: isDark ? 0.75 : 0.4,
          shadowRadius: 32,
        },
      }),
      neumorphic: Platform.select(isGlass ? glassShadow : {
        ios: {
          shadowColor: isDark ? '#000' : '#7A8494',
          shadowOffset: { width: 4, height: 6 },
          shadowOpacity: isDark ? 0.5 : 0.28,
          shadowRadius: 12,
        },
        android: { elevation: isDark ? 10 : 7 },
        default: {
          shadowColor: isDark ? '#000' : '#7A8494',
          shadowOffset: { width: 4, height: 6 },
          shadowOpacity: isDark ? 0.5 : 0.28,
          shadowRadius: 12,
        },
      }),
      neumorphicInset: Platform.select({
        ios: {
          shadowColor: isDark ? '#000' : '#8A96A8',
          shadowOffset: { width: 2, height: 2 },
          shadowOpacity: isDark ? 0.35 : 0.15,
          shadowRadius: 6,
        },
        android: { elevation: 2 },
        default: {
          shadowColor: isDark ? '#000' : '#8A96A8',
          shadowOffset: { width: 2, height: 2 },
          shadowOpacity: isDark ? 0.35 : 0.15,
          shadowRadius: 6,
        },
      }),
    };
  }, [isDark, isGlass]);

  const toggleTheme = useCallback(() => {
    setMode(prev => prev === 'light' ? 'dark' : 'light');
  }, []);

  const setThemeMode = useCallback((m: ThemeMode) => {
    setMode(m);
  }, []);

  const toggleVisualStyle = useCallback(() => {
    setVisualStyleState(prev => prev === 'neumorphic' ? 'glass' : 'neumorphic');
  }, []);

  const setVisualStyle = useCallback((s: VisualStyle) => {
    setVisualStyleState(s);
  }, []);

  const setAccentColor = useCallback((c: AccentColor) => {
    setAccentColorState(c);
  }, []);

  const value = useMemo(() => ({
    mode, colors, isDark, isGlass, isDarkGlass, isLightGlass, visualStyle, accentColor, accent, toggleTheme, setThemeMode, toggleVisualStyle, setVisualStyle, setAccentColor, shadows,
  }), [mode, colors, isDark, isGlass, isDarkGlass, isLightGlass, visualStyle, accentColor, accent, toggleTheme, setThemeMode, toggleVisualStyle, setVisualStyle, setAccentColor, shadows]);

  return (
    <ThemeContext.Provider value={value}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const context = useContext(ThemeContext);
  if (!context) throw new Error('useTheme must be used within ThemeProvider');
  return context;
}
