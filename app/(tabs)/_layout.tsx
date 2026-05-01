import { Tabs } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Platform, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useTheme } from '../../contexts/ThemeContext';
import { useLanguage } from '../../contexts/LanguageContext';

export default function TabLayout() {
  const insets = useSafeAreaInsets();
  const { colors, isDark, isGlass, isDarkGlass } = useTheme();
  const { t } = useLanguage();

  // Spec §5.1 — NeuCard-recipe tab bar with gradient bg
  // Height: 84 (iOS w/ indicator) / 64 (Android)
  const tabHeight = Platform.select({
    ios: Math.max(insets.bottom, 20) + 64,
    android: 64,
    default: 68,
  });

  const tabBarStyle: any = isGlass
    ? {
        position: 'absolute',
        bottom: Math.max(insets.bottom, 12) + 8,
        left: 16,
        right: 16,
        height: 68,
        paddingTop: 8,
        paddingBottom: 8,
        borderRadius: 999,
        backgroundColor: isDarkGlass ? 'rgba(28,30,32,0.82)' : 'rgba(208,211,215,0.72)',
        borderWidth: 1,
        borderColor: isDarkGlass ? 'rgba(255,255,255,0.08)' : 'rgba(255,255,255,0.55)',
        borderTopWidth: 1,
        borderTopColor: isDarkGlass ? 'rgba(255,255,255,0.10)' : 'rgba(255,255,255,0.85)',
        ...Platform.select({
          ios: {
            shadowColor: isDarkGlass ? '#000' : '#5F6976',
            shadowOffset: { width: 0, height: 12 },
            shadowOpacity: isDarkGlass ? 0.55 : 0.25,
            shadowRadius: 22,
          },
          android: { elevation: 14 },
          default: {},
        }),
      }
    : {
        height: tabHeight,
        paddingTop: 8,
        paddingBottom: Platform.select({
          ios: insets.bottom + 8,
          android: 8,
          default: 8,
        }),
        backgroundColor: isDark ? '#1C1E20' : '#D0D3D7',
        borderTopWidth: 1,
        borderTopColor: isDark ? 'rgba(255,255,255,0.06)' : 'rgba(255,255,255,0.85)',
        ...Platform.select({
          ios: {
            shadowColor: isDark ? '#000' : '#5F6976',
            shadowOffset: { width: 0, height: -6 },
            shadowOpacity: isDark ? 0.5 : 0.18,
            shadowRadius: 16,
          },
          android: { elevation: 12 },
          default: {},
        }),
      };

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarStyle,
        tabBarActiveTintColor: '#86C540',
        tabBarInactiveTintColor: isDark ? Colors.silver600 : Colors.silver500,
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
          tabBarIcon: ({ color, size }) => <Ionicons name="person-circle" size={size} color={color} />,
        }}
      />
      <Tabs.Screen
        name="discover"
        options={{
          title: t('tab.discover'),
          tabBarIcon: ({ color, size }) => <Ionicons name="compass" size={size} color={color} />,
        }}
      />
      <Tabs.Screen
        name="matches"
        options={{
          title: t('tab.matches'),
          tabBarIcon: ({ color, size }) => <Ionicons name="chatbubbles" size={size} color={color} />,
        }}
      />
      <Tabs.Screen
        name="formations"
        options={{
          title: t('tab.formations'),
          tabBarIcon: ({ color, size }) => <Ionicons name="school" size={size} color={color} />,
        }}
      />
      <Tabs.Screen
        name="news"
        options={{
          title: t('tab.news'),
          tabBarIcon: ({ color, size }) => <Ionicons name="newspaper" size={size} color={color} />,
        }}
      />
      <Tabs.Screen name="posts" options={{ href: null, tabBarIcon: ({ color, size }) => <Ionicons name="document-text" size={size} color={color} /> }} />
      <Tabs.Screen name="games" options={{ href: null, tabBarIcon: ({ color, size }) => <Ionicons name="game-controller" size={size} color={color} /> }} />
    </Tabs>
  );
}

// Import color tokens for inactive tint
import { Colors } from '../../constants/theme';
