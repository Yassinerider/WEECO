import { Tabs } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Platform } from 'react-native';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { useTheme } from '../../contexts/ThemeContext';
import { useLanguage } from '../../contexts/LanguageContext';

export default function TabLayout() {
  const insets = useSafeAreaInsets();
  const { colors, isDark, isGlass } = useTheme();
  const { t } = useLanguage();

  // Glass mode: floating pill tab bar
  const glassTabBar: any = isGlass
    ? {
        position: 'absolute',
        bottom: Math.max(insets.bottom, 12) + 8,
        left: 16,
        right: 16,
        height: 72,
        paddingTop: 10,
        paddingBottom: 10,
        borderRadius: 40,
        backgroundColor: 'rgba(255,255,255,0.42)',
        borderWidth: 1.5,
        borderColor: 'rgba(255,255,255,0.50)',
        borderTopWidth: 1.5,
        borderTopColor: 'rgba(255,255,255,0.55)',
        ...Platform.select({
          ios: {
            shadowColor: '#4A5568',
            shadowOffset: { width: 0, height: 20 },
            shadowOpacity: 0.12,
            shadowRadius: 50,
          },
          android: { elevation: 16 },
          default: {
            shadowColor: '#4A5568',
            shadowOffset: { width: 0, height: 20 },
            shadowOpacity: 0.12,
            shadowRadius: 50,
          },
        }),
      }
    : null;

  const defaultTabBar: any = {
    height: Platform.select({
      ios: insets.bottom + 62,
      android: insets.bottom + 62,
      default: 70,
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
        tabBarInactiveTintColor: isGlass ? 'rgba(120,135,155,0.55)' : colors.textTertiary,
        tabBarLabelStyle: {
          fontSize: 10,
          fontWeight: '700',
          ...(isGlass ? { letterSpacing: -0.2 } : {}),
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
      <Tabs.Screen
        name="posts"
        options={{
          title: t('tab.posts'),
          tabBarIcon: ({ color, size }) => (
            <Ionicons name="document-text" size={size} color={color} />
          ),
        }}
      />
      <Tabs.Screen
        name="games"
        options={{
          title: t('tab.brainGym'),
          tabBarIcon: ({ color, size }) => (
            <MaterialCommunityIcons name="brain" size={size} color={color} />
          ),
        }}
      />
    </Tabs>
  );
}
