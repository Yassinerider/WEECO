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

  const tabBarBg = isDark
    ? '#0D1117'
    : isGlass
      ? 'rgba(230,236,245,0.78)'
      : '#DAE1EB';

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarStyle: {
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
          backgroundColor: tabBarBg,
          borderTopWidth: isDark ? 1 : isGlass ? 0.5 : 0,
          borderTopColor: isDark ? '#161B22' : isGlass ? 'rgba(255,255,255,0.5)' : 'transparent',
          ...Platform.select({
            ios: {
              shadowColor: isDark ? '#000' : '#8A96A8',
              shadowOffset: { width: 0, height: -4 },
              shadowOpacity: isDark ? 0.5 : isGlass ? 0.10 : 0.14,
              shadowRadius: isGlass ? 20 : 16,
            },
            android: { elevation: 12 },
            default: {
              shadowColor: isDark ? '#000' : '#8A96A8',
              shadowOffset: { width: 0, height: -4 },
              shadowOpacity: isDark ? 0.5 : isGlass ? 0.10 : 0.14,
              shadowRadius: isGlass ? 20 : 16,
            },
          }),
        },
        tabBarActiveTintColor: '#4CAF50',
        tabBarInactiveTintColor: colors.textTertiary,
        tabBarLabelStyle: {
          fontSize: 10,
          fontWeight: '600',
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
