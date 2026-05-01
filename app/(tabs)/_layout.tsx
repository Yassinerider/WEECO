import { Tabs } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Platform } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../../contexts/ThemeContext';
import { useLanguage } from '../../contexts/LanguageContext';
import { Colors } from '../../constants/theme';

export default function TabLayout() {
  const insets = useSafeAreaInsets();
  const { isDark, isGlass } = useTheme();
  const { t } = useLanguage();

  const tabHeight = Platform.select({
    ios: Math.max(insets.bottom, 20) + 64,
    android: 64,
    default: 68,
  });

  const tabBarBg = isGlass
    ? (isDark ? 'rgba(20,20,20,0.75)' : 'rgba(255,255,255,0.55)')
    : (isDark ? '#1C1E20' : '#E0E3E7');

  const tabBarBorderColor = isGlass
    ? (isDark ? 'rgba(255,255,255,0.08)' : 'rgba(255,255,255,0.70)')
    : (isDark ? 'rgba(255,255,255,0.06)' : 'rgba(255,255,255,0.88)');

  const tabBarStyle: any = {
    height: tabHeight,
    paddingTop: 8,
    paddingBottom: Platform.select({
      ios: insets.bottom + 8,
      android: 8,
      default: 8,
    }),
    backgroundColor: tabBarBg,
    borderTopWidth: 1,
    borderTopColor: tabBarBorderColor,
    ...(isGlass ? {
      // Glass: floating pill style
      position: 'absolute',
      bottom: Platform.select({ ios: insets.bottom + 12, android: 12, default: 12 }),
      left: 16,
      right: 16,
      borderRadius: 35,
      borderWidth: 1,
      borderColor: tabBarBorderColor,
      height: 64,
      paddingBottom: 8,
    } : {}),
    ...Platform.select({
      ios: {
        shadowColor: isDark ? '#000' : '#6B7580',
        shadowOffset: { width: 0, height: -4 },
        shadowOpacity: isDark ? 0.45 : 0.14,
        shadowRadius: 12,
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
