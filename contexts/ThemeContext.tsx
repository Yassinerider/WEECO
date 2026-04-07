import React, { createContext, useContext, useState, useCallback, ReactNode, useMemo } from 'react';
import { Platform } from 'react-native';

export type ThemeMode = 'light' | 'dark';

// Light theme palette - Neumorphic / Glassmorphism - Soft frosty white
const lightColors = {
  background: '#E8ECF0',
  backgroundSecondary: '#E0E5EA',
  backgroundTertiary: '#D8DDE2',
  surface: '#F0F4F8',
  surfaceElevated: '#FFFFFF',
  surfaceTinted: '#E4E9EE',
  textPrimary: '#1A2332',
  textSecondary: '#5A6A7A',
  textTertiary: '#8A96A4',
  textInverse: '#FFFFFF',
  border: '#D0D8E0',
  borderLight: '#E0E6EC',
  card: '#F0F4F8',
  cardElevated: '#FFFFFF',
  tabBar: '#E8ECF0',
  tabBarBorder: '#D0D8E0',
  inputBg: '#E4E9EE',
  // Neumorphic shadow colors
  shadowLight: '#FFFFFF',
  shadowDark: '#B8C0CC',
};

// Dark theme palette - Deep charcoal with lifted cards
const darkColors = {
  background: '#121212',
  backgroundSecondary: '#161616',
  backgroundTertiary: '#1A1A1A',
  surface: '#1E1E1E',
  surfaceElevated: '#262626',
  surfaceTinted: '#222222',
  textPrimary: '#F0F2F5',
  textSecondary: '#A0A8B4',
  textTertiary: '#606870',
  textInverse: '#121212',
  border: '#2A2E32',
  borderLight: '#252830',
  card: '#1E1E1E',
  cardElevated: '#262626',
  tabBar: '#141414',
  tabBarBorder: '#1E1E1E',
  inputBg: '#262626',
  shadowLight: '#262626',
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
        shadowColor: isDark ? '#000' : '#B8C0CC',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: isDark ? 0.4 : 0.25,
        shadowRadius: 12,
      },
      android: { elevation: isDark ? 6 : 4 },
      default: {
        shadowColor: isDark ? '#000' : '#B8C0CC',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: isDark ? 0.4 : 0.25,
        shadowRadius: 12,
      },
    }),
    cardElevated: Platform.select({
      ios: {
        shadowColor: isDark ? '#000' : '#A0A8B8',
        shadowOffset: { width: 0, height: 6 },
        shadowOpacity: isDark ? 0.5 : 0.3,
        shadowRadius: 20,
      },
      android: { elevation: isDark ? 10 : 8 },
      default: {
        shadowColor: isDark ? '#000' : '#A0A8B8',
        shadowOffset: { width: 0, height: 6 },
        shadowOpacity: isDark ? 0.5 : 0.3,
        shadowRadius: 20,
      },
    }),
    modal: Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 10 },
        shadowOpacity: isDark ? 0.6 : 0.3,
        shadowRadius: 30,
      },
      android: { elevation: 20 },
      default: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 10 },
        shadowOpacity: isDark ? 0.6 : 0.3,
        shadowRadius: 30,
      },
    }),
    // Neumorphic raised shadow (convex look)
    neumorphic: Platform.select({
      ios: {
        shadowColor: isDark ? '#000' : '#B0B8C4',
        shadowOffset: { width: 4, height: 4 },
        shadowOpacity: isDark ? 0.5 : 0.35,
        shadowRadius: 10,
      },
      android: { elevation: isDark ? 8 : 6 },
      default: {
        shadowColor: isDark ? '#000' : '#B0B8C4',
        shadowOffset: { width: 4, height: 4 },
        shadowOpacity: isDark ? 0.5 : 0.35,
        shadowRadius: 10,
      },
    }),
    // Neumorphic inset shadow (for inputs)
    neumorphicInset: Platform.select({
      ios: {
        shadowColor: isDark ? '#000' : '#B8C0CC',
        shadowOffset: { width: 2, height: 2 },
        shadowOpacity: isDark ? 0.3 : 0.15,
        shadowRadius: 4,
      },
      android: { elevation: 1 },
      default: {
        shadowColor: isDark ? '#000' : '#B8C0CC',
        shadowOffset: { width: 2, height: 2 },
        shadowOpacity: isDark ? 0.3 : 0.15,
        shadowRadius: 4,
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
