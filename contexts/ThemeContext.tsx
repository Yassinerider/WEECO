import React, { createContext, useContext, useState, useCallback, ReactNode, useMemo } from 'react';
import { Platform } from 'react-native';

export type ThemeMode = 'light' | 'dark';

// Light theme - Frosty neumorphic (from reference photo)
const lightColors = {
  background: '#D6DCE2',
  backgroundSecondary: '#D0D6DC',
  backgroundTertiary: '#CAD0D8',
  surface: '#FFFFFF',
  surfaceElevated: '#FFFFFF',
  surfaceTinted: '#EEF1F4',
  textPrimary: '#1A2030',
  textSecondary: '#5A6678',
  textTertiary: '#8892A0',
  textInverse: '#FFFFFF',
  border: '#D8DEE4',
  borderLight: '#E8ECF0',
  card: '#FFFFFF',
  cardElevated: '#FFFFFF',
  tabBar: '#D6DCE2',
  tabBarBorder: '#C8CED6',
  inputBg: '#F0F2F5',
  shadowLight: '#FFFFFF',
  shadowDark: '#A8B0BC',
};

// Dark theme - Deep space charcoal (from reference photo)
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
  shadowLight: '#1A1F26',
  shadowDark: '#000000',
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

  const isDark = mode === 'dark';
  const colors = isDark ? darkColors : lightColors;

  const shadows = useMemo(() => ({
    card: Platform.select({
      ios: {
        shadowColor: isDark ? '#000' : '#8A94A2',
        shadowOffset: { width: 0, height: 6 },
        shadowOpacity: isDark ? 0.5 : 0.18,
        shadowRadius: 16,
      },
      android: { elevation: isDark ? 8 : 5 },
      default: {
        shadowColor: isDark ? '#000' : '#8A94A2',
        shadowOffset: { width: 0, height: 6 },
        shadowOpacity: isDark ? 0.5 : 0.18,
        shadowRadius: 16,
      },
    }),
    cardElevated: Platform.select({
      ios: {
        shadowColor: isDark ? '#000' : '#7A8492',
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: isDark ? 0.6 : 0.22,
        shadowRadius: 24,
      },
      android: { elevation: isDark ? 12 : 8 },
      default: {
        shadowColor: isDark ? '#000' : '#7A8492',
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: isDark ? 0.6 : 0.22,
        shadowRadius: 24,
      },
    }),
    modal: Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 12 },
        shadowOpacity: isDark ? 0.7 : 0.35,
        shadowRadius: 30,
      },
      android: { elevation: 24 },
      default: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 12 },
        shadowOpacity: isDark ? 0.7 : 0.35,
        shadowRadius: 30,
      },
    }),
    // Neumorphic soft raised shadow (matching reference)
    neumorphic: Platform.select({
      ios: {
        shadowColor: isDark ? '#000' : '#9AA4B0',
        shadowOffset: { width: 3, height: 5 },
        shadowOpacity: isDark ? 0.5 : 0.2,
        shadowRadius: 14,
      },
      android: { elevation: isDark ? 8 : 6 },
      default: {
        shadowColor: isDark ? '#000' : '#9AA4B0',
        shadowOffset: { width: 3, height: 5 },
        shadowOpacity: isDark ? 0.5 : 0.2,
        shadowRadius: 14,
      },
    }),
    neumorphicInset: Platform.select({
      ios: {
        shadowColor: isDark ? '#000' : '#A0A8B4',
        shadowOffset: { width: 2, height: 2 },
        shadowOpacity: isDark ? 0.3 : 0.12,
        shadowRadius: 6,
      },
      android: { elevation: 2 },
      default: {
        shadowColor: isDark ? '#000' : '#A0A8B4',
        shadowOffset: { width: 2, height: 2 },
        shadowOpacity: isDark ? 0.3 : 0.12,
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
