import React, { createContext, useContext, useState, useCallback, ReactNode, useMemo, useEffect } from 'react';
import { Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Colors } from '../constants/theme';

export type ThemeMode = 'light' | 'dark';
export type VisualStyle = 'neumorphic' | 'glass';

const THEME_STORAGE_KEY = '@weeco_theme_mode';
const VISUAL_STYLE_STORAGE_KEY = '@weeco_visual_style';

// ── Light — Brilliant Silver ──
const lightColors = {
  background: '#DEE1E5',
  backgroundSecondary: '#D6D9DD',
  backgroundTertiary: '#CDD1D6',
  surface: '#EBEDF0',
  surfaceElevated: '#F2F3F5',
  surfaceTinted: '#E3E5E8',
  textPrimary: Colors.ink,
  textSecondary: Colors.ink2,
  textTertiary: Colors.silver500,
  textInverse: '#FFFFFF',
  border: Colors.silver300,
  borderLight: Colors.silver200,
  card: '#EBEDF0',
  cardElevated: '#F2F3F5',
  tabBar: '#E0E3E7',
  tabBarBorder: Colors.silver300,
  inputBg: '#E3E5E8',
  inputBorder: 'rgba(120,128,138,0.30)',
  neuShadowDark: '#A0A4AA',
  neuShadowLight: '#FFFFFF',
  neuHighlight: 'rgba(255,255,255,0.90)',
};

// ── Dark — Charcoal ──
const darkColors = {
  background: '#1C1E20',
  backgroundSecondary: '#191B1D',
  backgroundTertiary: '#161719',
  surface: '#2C2E31',
  surfaceElevated: '#3A3C40',
  surfaceTinted: '#232528',
  textPrimary: '#E7E9EB',
  textSecondary: '#9A9FA5',
  textTertiary: '#65696E',
  textInverse: '#0E0F10',
  border: '#3A3C40',
  borderLight: '#2C2E31',
  card: '#2C2E31',
  cardElevated: '#3A3C40',
  tabBar: '#1C1E20',
  tabBarBorder: '#2C2E31',
  inputBg: '#232528',
  inputBorder: 'rgba(0,0,0,0.50)',
  neuShadowDark: '#000000',
  neuShadowLight: '#3A3C40',
  neuHighlight: 'rgba(255,255,255,0.06)',
};

// ── Glass Light ──
const glassLightColors = {
  ...lightColors,
  surface: 'rgba(255,255,255,0.45)',
  surfaceElevated: 'rgba(255,255,255,0.55)',
  surfaceTinted: 'rgba(255,255,255,0.35)',
  card: 'rgba(255,255,255,0.45)',
  cardElevated: 'rgba(255,255,255,0.55)',
  border: 'rgba(255,255,255,0.55)',
  borderLight: 'rgba(255,255,255,0.40)',
  tabBar: 'rgba(255,255,255,0.50)',
  tabBarBorder: 'rgba(255,255,255,0.55)',
};

// ── Glass Dark ──
const glassDarkColors = {
  ...darkColors,
  surface: 'rgba(30,30,30,0.65)',
  surfaceElevated: 'rgba(40,40,40,0.70)',
  surfaceTinted: 'rgba(25,25,25,0.55)',
  card: 'rgba(30,30,30,0.65)',
  cardElevated: 'rgba(40,40,40,0.70)',
  border: 'rgba(255,255,255,0.08)',
  borderLight: 'rgba(255,255,255,0.05)',
  tabBar: 'rgba(20,20,20,0.75)',
  tabBarBorder: 'rgba(255,255,255,0.08)',
};

export type ThemeColors = typeof lightColors;

interface ThemeContextType {
  mode: ThemeMode;
  visualStyle: VisualStyle;
  colors: ThemeColors;
  isDark: boolean;
  isGlass: boolean;
  isDarkGlass: boolean;
  isLightGlass: boolean;
  toggleTheme: () => void;
  setThemeMode: (mode: ThemeMode) => void;
  toggleVisualStyle: () => void;
  setVisualStyle: (style: VisualStyle) => void;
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
  const [visualStyle, setVisualStyleState] = useState<VisualStyle>('neumorphic');
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    Promise.all([
      AsyncStorage.getItem(THEME_STORAGE_KEY),
      AsyncStorage.getItem(VISUAL_STYLE_STORAGE_KEY),
    ]).then(([savedMode, savedStyle]) => {
      if (savedMode === 'dark' || savedMode === 'light') setMode(savedMode);
      if (savedStyle === 'glass' || savedStyle === 'neumorphic') setVisualStyleState(savedStyle);
      setLoaded(true);
    }).catch(() => setLoaded(true));
  }, []);

  useEffect(() => {
    if (loaded) {
      AsyncStorage.setItem(THEME_STORAGE_KEY, mode).catch(() => {});
      AsyncStorage.setItem(VISUAL_STYLE_STORAGE_KEY, visualStyle).catch(() => {});
    }
  }, [mode, visualStyle, loaded]);

  const isDark = mode === 'dark';
  const isGlass = visualStyle === 'glass';
  const isDarkGlass = isDark && isGlass;
  const isLightGlass = !isDark && isGlass;

  const colors = useMemo(() => {
    if (isGlass) return isDark ? glassDarkColors : glassLightColors;
    return isDark ? darkColors : lightColors;
  }, [isDark, isGlass]);

  const shadows = useMemo(() => ({
    card: Platform.select({
      ios: {
        shadowColor: isDark ? '#000' : '#6B7580',
        shadowOffset: { width: 0, height: 10 },
        shadowOpacity: isDark ? 0.50 : 0.22,
        shadowRadius: 20,
      },
      android: { elevation: isDark ? 12 : 7 },
      default: {
        shadowColor: isDark ? '#000' : '#6B7580',
        shadowOffset: { width: 0, height: 10 },
        shadowOpacity: isDark ? 0.50 : 0.22,
        shadowRadius: 20,
      },
    }),
    cardElevated: Platform.select({
      ios: {
        shadowColor: isDark ? '#000' : '#5F6976',
        shadowOffset: { width: 0, height: 14 },
        shadowOpacity: isDark ? 0.60 : 0.28,
        shadowRadius: 26,
      },
      android: { elevation: isDark ? 16 : 10 },
      default: {
        shadowColor: isDark ? '#000' : '#5F6976',
        shadowOffset: { width: 0, height: 14 },
        shadowOpacity: isDark ? 0.60 : 0.28,
        shadowRadius: 26,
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
    neumorphic: Platform.select({
      ios: {
        shadowColor: isDark ? '#000' : '#6B7580',
        shadowOffset: { width: 3, height: 5 },
        shadowOpacity: isDark ? 0.5 : 0.22,
        shadowRadius: 10,
      },
      android: { elevation: isDark ? 10 : 6 },
      default: {
        shadowColor: isDark ? '#000' : '#6B7580',
        shadowOffset: { width: 3, height: 5 },
        shadowOpacity: isDark ? 0.5 : 0.22,
        shadowRadius: 10,
      },
    }),
    neumorphicInset: Platform.select({
      ios: {
        shadowColor: isDark ? '#000' : '#6B7580',
        shadowOffset: { width: 2, height: 2 },
        shadowOpacity: isDark ? 0.35 : 0.12,
        shadowRadius: 6,
      },
      android: { elevation: 2 },
      default: {
        shadowColor: isDark ? '#000' : '#6B7580',
        shadowOffset: { width: 2, height: 2 },
        shadowOpacity: isDark ? 0.35 : 0.12,
        shadowRadius: 6,
      },
    }),
  }), [isDark]);

  const toggleTheme = useCallback(() => setMode(p => p === 'light' ? 'dark' : 'light'), []);
  const setThemeMode = useCallback((m: ThemeMode) => setMode(m), []);
  const toggleVisualStyle = useCallback(() => setVisualStyleState(p => p === 'neumorphic' ? 'glass' : 'neumorphic'), []);
  const setVisualStyle = useCallback((s: VisualStyle) => setVisualStyleState(s), []);

  const value = useMemo(() => ({
    mode, visualStyle, colors, isDark, isGlass, isDarkGlass, isLightGlass,
    toggleTheme, setThemeMode, toggleVisualStyle, setVisualStyle, shadows,
  }), [mode, visualStyle, colors, isDark, isGlass, isDarkGlass, isLightGlass, toggleTheme, setThemeMode, toggleVisualStyle, setVisualStyle, shadows]);

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme() {
  const context = useContext(ThemeContext);
  if (!context) throw new Error('useTheme must be used within ThemeProvider');
  return context;
}
