import React, { createContext, useContext, useState, useCallback, ReactNode, useMemo, useEffect } from 'react';
import { Platform } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

export type ThemeMode = 'light' | 'dark';

const THEME_STORAGE_KEY = '@weeco_theme_mode';

// Light theme - Soft frosted glass neumorphic
const lightColors = {
  background: '#D8DFE8',
  backgroundSecondary: '#D2D9E2',
  backgroundTertiary: '#CCD4DE',
  surface: '#E8EDF3',
  surfaceElevated: '#EEF2F7',
  surfaceTinted: '#E0E5EC',
  textPrimary: '#1B2438',
  textSecondary: '#546178',
  textTertiary: '#8494AA',
  textInverse: '#FFFFFF',
  border: '#C8D0DA',
  borderLight: '#D8DFE8',
  card: '#E8EDF3',
  cardElevated: '#EEF2F7',
  tabBar: '#D8DFE8',
  tabBarBorder: '#C8D0DA',
  inputBg: '#DDE3EB',
  neuShadowDark: '#A0AAB8',
  neuShadowLight: '#FFFFFF',
  neuHighlight: 'rgba(255,255,255,0.75)',
};

// Dark theme - Deep space charcoal
const darkColors = {
  background: '#0D1117',
  backgroundSecondary: '#0F1319',
  backgroundTertiary: '#111620',
  surface: '#161B22',
  surfaceElevated: '#1C2128',
  surfaceTinted: '#1A1F26',
  textPrimary: '#E8ECF0',
  textSecondary: '#8B949E',
  textTertiary: '#585F6A',
  textInverse: '#0D1117',
  border: '#21262D',
  borderLight: '#1C2128',
  card: '#161B22',
  cardElevated: '#1C2128',
  tabBar: '#0D1117',
  tabBarBorder: '#161B22',
  inputBg: '#1A1F26',
  neuShadowDark: '#000000',
  neuShadowLight: '#1E2530',
  neuHighlight: 'rgba(255,255,255,0.04)',
};

export type ThemeColors = typeof lightColors;

interface ThemeContextType {
  mode: ThemeMode;
  colors: ThemeColors;
  isDark: boolean;
  toggleTheme: () => void;
  setThemeMode: (mode: ThemeMode) => void;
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
  const [loaded, setLoaded] = useState(false);

  // Load saved theme on mount
  useEffect(() => {
    AsyncStorage.getItem(THEME_STORAGE_KEY).then((saved) => {
      if (saved === 'dark' || saved === 'light') {
        setMode(saved);
      }
      setLoaded(true);
    }).catch(() => setLoaded(true));
  }, []);

  // Persist theme changes
  useEffect(() => {
    if (loaded) {
      AsyncStorage.setItem(THEME_STORAGE_KEY, mode).catch(() => {});
    }
  }, [mode, loaded]);

  const isDark = mode === 'dark';
  const colors = isDark ? darkColors : lightColors;

  const shadows = useMemo(() => ({
    card: Platform.select({
      ios: {
        shadowColor: isDark ? '#000' : '#8A94A6',
        shadowOffset: { width: 0, height: 6 },
        shadowOpacity: isDark ? 0.55 : 0.22,
        shadowRadius: 14,
      },
      android: { elevation: isDark ? 8 : 6 },
      default: {
        shadowColor: isDark ? '#000' : '#8A94A6',
        shadowOffset: { width: 0, height: 6 },
        shadowOpacity: isDark ? 0.55 : 0.22,
        shadowRadius: 14,
      },
    }),
    cardElevated: Platform.select({
      ios: {
        shadowColor: isDark ? '#000' : '#7A8896',
        shadowOffset: { width: 0, height: 10 },
        shadowOpacity: isDark ? 0.65 : 0.28,
        shadowRadius: 22,
      },
      android: { elevation: isDark ? 14 : 10 },
      default: {
        shadowColor: isDark ? '#000' : '#7A8896',
        shadowOffset: { width: 0, height: 10 },
        shadowOpacity: isDark ? 0.65 : 0.28,
        shadowRadius: 22,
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
        shadowColor: isDark ? '#000' : '#97A1B0',
        shadowOffset: { width: 4, height: 6 },
        shadowOpacity: isDark ? 0.55 : 0.35,
        shadowRadius: 12,
      },
      android: { elevation: isDark ? 10 : 8 },
      default: {
        shadowColor: isDark ? '#000' : '#97A1B0',
        shadowOffset: { width: 4, height: 6 },
        shadowOpacity: isDark ? 0.55 : 0.35,
        shadowRadius: 12,
      },
    }),
    neumorphicInset: Platform.select({
      ios: {
        shadowColor: isDark ? '#000' : '#A0A8B6',
        shadowOffset: { width: 2, height: 2 },
        shadowOpacity: isDark ? 0.35 : 0.15,
        shadowRadius: 6,
      },
      android: { elevation: 2 },
      default: {
        shadowColor: isDark ? '#000' : '#A0A8B6',
        shadowOffset: { width: 2, height: 2 },
        shadowOpacity: isDark ? 0.35 : 0.15,
        shadowRadius: 6,
      },
    }),
  }), [isDark]);

  const toggleTheme = useCallback(() => {
    setMode(prev => prev === 'light' ? 'dark' : 'light');
  }, []);

  const setThemeMode = useCallback((m: ThemeMode) => {
    setMode(m);
  }, []);

  const value = useMemo(() => ({
    mode, colors, isDark, toggleTheme, setThemeMode, shadows,
  }), [mode, colors, isDark, toggleTheme, setThemeMode, shadows]);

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
