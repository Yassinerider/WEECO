import React, { createContext, useContext, useState, useCallback, ReactNode, useMemo } from 'react';
import { Platform } from 'react-native';

export type ThemeMode = 'light' | 'dark';

// Light theme palette - Metallic Grey premium style
const lightColors = {
  background: '#C0C0C0',
  backgroundSecondary: '#B8B8B8',
  backgroundTertiary: '#ABABAB',
  surface: '#D8D8D8',
  surfaceElevated: '#E8E8E8',
  surfaceTinted: '#CDCDCD',
  textPrimary: '#1A1A1A',
  textSecondary: '#4A4A4A',
  textTertiary: '#7A7A7A',
  textInverse: '#FFFFFF',
  border: '#A0A0A0',
  borderLight: '#C0C0C0',
  card: '#D8D8D8',
  cardElevated: '#E0E0E0',
  tabBar: '#D0D0D0',
  tabBarBorder: '#A0A0A0',
  inputBg: '#C8C8C8',
  // Metallic gradient for cards/containers
  metallicGradient: ['#e0e0e0', '#fcfcfc', '#b0b0b0', '#8a8a8a'] as string[],
};

// Dark theme palette - Charcoal with medium-dark cards
const darkColors = {
  background: '#1a1a1a',
  backgroundSecondary: '#222222',
  backgroundTertiary: '#2a2a2a',
  surface: '#333333',
  surfaceElevated: '#3a3a3a',
  surfaceTinted: '#383838',
  textPrimary: '#F0F0F0',
  textSecondary: '#A8A8A8',
  textTertiary: '#707070',
  textInverse: '#1a1a1a',
  border: '#444444',
  borderLight: '#3a3a3a',
  card: '#333333',
  cardElevated: '#3a3a3a',
  tabBar: '#1e1e1e',
  tabBarBorder: '#333333',
  inputBg: '#3a3a3a',
  metallicGradient: ['#1a1a1a', '#222222', '#1a1a1a', '#161616'] as string[],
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
  };
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [mode, setMode] = useState<ThemeMode>('light');

  const isDark = mode === 'dark';
  const colors = isDark ? darkColors : lightColors;

  const shadows = useMemo(() => ({
    card: Platform.select({
      ios: { shadowColor: isDark ? '#000' : '#1A3320', shadowOffset: { width: 0, height: 2 }, shadowOpacity: isDark ? 0.3 : 0.08, shadowRadius: 8 },
      android: { elevation: isDark ? 4 : 3 },
      default: { shadowColor: isDark ? '#000' : '#1A3320', shadowOffset: { width: 0, height: 2 }, shadowOpacity: isDark ? 0.3 : 0.08, shadowRadius: 8 },
    }),
    cardElevated: Platform.select({
      ios: { shadowColor: isDark ? '#000' : '#1A3320', shadowOffset: { width: 0, height: 4 }, shadowOpacity: isDark ? 0.4 : 0.12, shadowRadius: 16 },
      android: { elevation: isDark ? 8 : 6 },
      default: { shadowColor: isDark ? '#000' : '#1A3320', shadowOffset: { width: 0, height: 4 }, shadowOpacity: isDark ? 0.4 : 0.12, shadowRadius: 16 },
    }),
    modal: Platform.select({
      ios: { shadowColor: '#000', shadowOffset: { width: 0, height: 8 }, shadowOpacity: isDark ? 0.5 : 0.25, shadowRadius: 24 },
      android: { elevation: 16 },
      default: { shadowColor: '#000', shadowOffset: { width: 0, height: 8 }, shadowOpacity: isDark ? 0.5 : 0.25, shadowRadius: 24 },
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
