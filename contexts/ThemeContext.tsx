import React, { createContext, useContext, useState, useCallback, ReactNode, useMemo } from 'react';
import { Platform } from 'react-native';

export type ThemeMode = 'light' | 'dark';

// Light theme palette
const lightColors = {
  background: '#E8EBE9',
  backgroundSecondary: '#DEE2DF',
  backgroundTertiary: '#D0D5D1',
  surface: '#FFFFFF',
  surfaceElevated: '#F8FAF8',
  surfaceTinted: '#F0F5F1',
  textPrimary: '#1A1F1B',
  textSecondary: '#5A6B5E',
  textTertiary: '#8A9A8E',
  textInverse: '#FFFFFF',
  border: '#C8D0CA',
  borderLight: '#DDE3DE',
  card: '#FFFFFF',
  cardElevated: '#F8FAF8',
  tabBar: '#FFFFFF',
  tabBarBorder: '#C8D0CA',
  inputBg: '#D0D5D1',
};

// Dark theme palette
const darkColors = {
  background: '#121514',
  backgroundSecondary: '#181B19',
  backgroundTertiary: '#1E2120',
  surface: '#1E2120',
  surfaceElevated: '#252826',
  surfaceTinted: '#2A2D2B',
  textPrimary: '#F0F2F0',
  textSecondary: '#A0A8A3',
  textTertiary: '#6B746D',
  textInverse: '#1A1F1B',
  border: '#333733',
  borderLight: '#2A2D2B',
  card: '#1E2120',
  cardElevated: '#252826',
  tabBar: '#161918',
  tabBarBorder: '#2A2D2B',
  inputBg: '#2A2D2B',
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
