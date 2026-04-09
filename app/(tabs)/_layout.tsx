import { Tabs } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Platform } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../contexts/ThemeContext';
import { useLanguage } from '../../contexts/LanguageContext';

export default function TabLayout() {
  const insets = useSafeAreaInsets();
  const { colors, isDark, isGlass, isDarkGlass } = useTheme();
  const { t } = useLanguage();

  // Glass mode: floating pill tab bar
  const glassTabBar: any = isGlass
    ? {
        position: 'absolute',
        bottom: Math.max(insets.bottom, 12) + 8,
        left: 16,
        right: 16,
        height: 68,
        paddingTop: 8,
        paddingBottom: 8,
        borderRadius: 35,
        backgroundColor: isDarkGlass ? 'rgba(18,18,18,0.82)' : 'rgba(255,255,255,0.70)',
        borderWidth: 1,
        borderColor: isDarkGlass ? 'rgba(255,255,255,0.08)' : 'rgba(255,255,255,0.50)',
        borderTopWidth: 1,
        borderTopColor: isDarkGlass ? 'rgba(255,255,255,0.10)' : 'rgba(255,255,255,0.55)',
        ...Platform.select({
          ios: {
            shadowColor: isDarkGlass ? '#000' : '#4A5568',
            shadowOffset: { width: 0, height: 16 },
            shadowOpacity: isDarkGlass ? 0.50 : 0.12,
            shadowRadius: isDarkGlass ? 30 : 40,
          },
          android: { elevation: 16 },
          default: {
            shadowColor: isDarkGlass ? '#000' : '#4A5568',
            shadowOffset: { width: 0, height: 16 },
            shadowOpacity: isDarkGlass ? 0.50 : 0.12,
            shadowRadius: isDarkGlass ? 30 : 40,
          },
        }),
      }
    : null;

  const defaultTabBar: any = {
    height: Platform.select({
      ios: insets.bottom + 60,
      android: insets.bottom + 60,
      default: 68,
    }),
    paddingTop: 8,
    paddingBottom: Platform.select({
      ios: insets.bottom + 8,
      android: insets.bottom + 8,
      default: 8,
    }),
    backgroundColor: isDark ? '#0D1117' : '#DAE1EB',
    borderTopWidth: isDark ? 1 : 0,
    borderTopColor: isDark ? '#161B22' : 'transparent',
    ...Platform.select({
      ios: {
        shadowColor: isDark ? '#000' : '#8A96A8',
        shadowOffset: { width: 0, height: -4 },
        shadowOpacity: isDark ? 0.5 : 0.14,
        shadowRadius: 16,
      },
      android: { elevation: 12 },
      default: {
        shadowColor: isDark ? '#000' : '#8A96A8',
        shadowOffset: { width: 0, height: -4 },
        shadowOpacity: isDark ? 0.5 : 0.14,
        shadowRadius: 16,
      },
    }),
  };

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarStyle: isGlass ? glassTabBar : defaultTabBar,
        tabBarActiveTintColor: '#4CAF50',
        tabBarInactiveTintColor: isGlass
          ? (isDarkGlass ? 'rgba(255,255,255,0.30)' : 'rgba(130,140,155,0.55)')
          : colors.textTertiary,
        tabBarLabelStyle: {
          fontSize: 10,
          fontWeight: '700',
        },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: t('tab.profile'),
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="person-circle" size={size} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="discover"
        options={{
          title: t('tab.discover'),
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="compass" size={size} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="matches"
        options={{
          title: t('tab.matches'),
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="chatbubbles" size={size} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="formations"
        options={{
          title: t('tab.formations'),
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="school" size={size} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="news"
        options={{
          title: t('tab.news'),
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="newspaper" size={size} color={color} />
          ),
        }}
      />
      {/* Hidden tabs - accessible via navigation but not in tab bar */}
      <Tabs.Screen
        name="posts"
        options={{
          href: null,
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="document-text" size={size} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="games"
        options={{
          href: null,
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="game-controller" size={size} color={color} />
          ),
        }}
      />
    </Tabs>
  );
}
