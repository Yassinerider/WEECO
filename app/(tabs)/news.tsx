import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  Platform,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons, MaterialIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { theme, Radius } from '../../constants/theme';
import { dashboardStats, recentTrainings } from '../../services/mockData';
import { useApp } from '../../contexts/AppContext';
import { useResponsive } from '../../hooks/useResponsive';
import { config } from '../../constants/config';
import { Avatar } from '../../components/ui/Avatar';
import { WeecoLabBanner } from '../../components/ui/WeecoLabBanner';
import { GradientBackground } from '../../components/layout/GradientBackground';
import { NeuCard } from '../../components/ui/NeuCard';
import { useTheme } from '../../contexts/ThemeContext';
import { useLanguage } from '../../contexts/LanguageContext';

const NEWS_ITEMS = [
  { id: 'n1', title: 'WEECO LAB lance son programme de points', excerpt: 'Gagnez des points en jouant, postant et partageant. Utilisez-les pour payer votre abonnement.', date: 'Il y a 1h', icon: 'star' as const, color: '#F5A623' },
  { id: 'n2', title: 'Nouveaux formateurs cette semaine', excerpt: '12 nouveaux formateurs certifies ont rejoint la plateforme WEECO LAB.', date: 'Il y a 3h', icon: 'person-add' as const, color: '#4CAF50' },
  { id: 'n3', title: 'Brain Gymnastics: 4 jeux disponibles', excerpt: 'Scramble, Sudoku, Mots Croises et Quiz sont maintenant accessibles.', date: 'Hier', icon: 'bulb' as const, color: theme.vibrant.purple },
  { id: 'n4', title: 'Formation leadership: tendances 2026', excerpt: 'Le leadership transformationnel est au coeur des demandes des entreprises marocaines.', date: 'Il y a 2j', icon: 'trending-up' as const, color: '#F97316' },
  { id: 'n5', title: 'Evenement networking WEECO LAB Casablanca', excerpt: 'Rejoignez-nous le 15 avril pour un evenement exclusif de networking entre formateurs et entreprises.', date: 'Il y a 3j', icon: 'calendar' as const, color: theme.vibrant.pink },
];

export default function NewsScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { matches, points } = useApp();
  const responsive = useResponsive();
  const { colors, isDark } = useTheme();
  const { t } = useLanguage();

  return (
    <GradientBackground>
      <SafeAreaView edges={['top']} style={s.container}>
        <WeecoLabBanner />
        <ScrollView style={{ flex: 1 }} contentContainerStyle={{ paddingBottom: insets.bottom + 100, paddingHorizontal: 16 }} showsVerticalScrollIndicator={false}>

          {/* Header */}
          <View style={s.header}>
            <Text style={[s.headerTitle, { color: colors.textPrimary }]}>{t('news.title')}</Text>
            <Pressable style={[s.notifButton, { backgroundColor: isDark ? colors.surface : '#E3E5E8', borderColor: isDark ? colors.border : 'rgba(200,204,209,0.40)' }]}>
              <Ionicons name="notifications-outline" size={22} color="#86C540" />
              <View style={[s.notifDot, { borderColor: isDark ? colors.surface : '#E3E5E8' }]} />
            </Pressable>
          </View>

          {/* Stats Row */}
          <View style={s.statsRow}>
            <NeuCard style={s.statCard}>
              <MaterialIcons name="school" size={20} color="#4CAF50" />
              <Text style={[s.statValue, { color: '#86C540' }]}>{dashboardStats.formations}</Text>
              <Text style={[s.statLabel, { color: colors.textSecondary }]}>Formations</Text>
            </NeuCard>
            <NeuCard style={s.statCard}>
              <Ionicons name="heart" size={20} color="#F97316" />
              <Text style={[s.statValue, { color: '#F97316' }]}>{matches.length}</Text>
              <Text style={[s.statLabel, { color: colors.textSecondary }]}>Matches</Text>
            </NeuCard>
            <NeuCard style={s.statCard}>
              <Ionicons name="star" size={20} color="#F5A623" />
              <Text style={[s.statValue, { color: '#F5A623' }]}>{points}</Text>
              <Text style={[s.statLabel, { color: colors.textSecondary }]}>Points</Text>
            </NeuCard>
          </View>

          {/* Conversations Banner */}
          <Pressable style={s.matchesBanner} onPress={() => router.push('/(tabs)/matches')}>
            <LinearGradient colors={['#B1DD5C', '#86C540', '#5FA01F']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={s.matchesBannerGradient}>
              <Ionicons name="chatbubbles" size={20} color="#FFFFFF" />
              <View style={{ flex: 1 }}>
                <Text style={s.matchesBannerTitle}>{matches.length} {t('news.activeConversations')}</Text>
                <Text style={s.matchesBannerSub}>{t('news.checkMatches')}</Text>
              </View>
              <Ionicons name="chevron-forward" size={18} color="#FFFFFF" />
            </LinearGradient>
          </Pressable>

          {/* Recent Trainings */}
          <Text style={[s.sectionTitle, { color: colors.textPrimary }]}>{t('news.recentTrainings')}</Text>
          {recentTrainings.slice(0, 3).map((training) => {
            const statusConfig = config.trainingStatuses[training.status];
            return (
              <NeuCard key={training.id} style={s.trainingCard}>
                <Avatar initial={training.trainerInitial} color={training.trainerAvatarColor} size={42} fontSize={16} name={training.trainerName} />
                <View style={s.trainingInfo}>
                  <Text style={[s.trainingTitle, { color: colors.textPrimary }]} numberOfLines={1}>{training.title}</Text>
                  <Text style={[s.trainingMeta, { color: colors.textSecondary }]} numberOfLines={1}>{training.trainerName} - {training.date}</Text>
                </View>
                <View style={[s.statusBadge, { backgroundColor: statusConfig.color + '18' }]}>
                  <Text style={[s.statusText, { color: statusConfig.color }]}>{statusConfig.label}</Text>
                </View>
              </NeuCard>
            );
          })}

          {/* News Items */}
          <Text style={[s.sectionTitle, { color: colors.textPrimary, marginTop: 20 }]}>{t('news.latestNews')}</Text>
          {NEWS_ITEMS.map((item) => (
            <NeuCard key={item.id} style={s.newsCard}>
              <View style={[s.newsIconBg, { backgroundColor: item.color + '18' }]}>
                <Ionicons name={item.icon} size={22} color={item.color} />
              </View>
              <View style={s.newsContent}>
                <Text style={[s.newsTitle, { color: colors.textPrimary }]} numberOfLines={2}>{item.title}</Text>
                <Text style={[s.newsExcerpt, { color: colors.textSecondary }]} numberOfLines={2}>{item.excerpt}</Text>
                <Text style={[s.newsDate, { color: colors.textTertiary }]}>{item.date}</Text>
              </View>
            </NeuCard>
          ))}
        </ScrollView>
      </SafeAreaView>
    </GradientBackground>
  );
}

const s = StyleSheet.create({
  container: { flex: 1 },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 6,
    paddingBottom: 12,
  },
  headerTitle: { fontSize: 26, fontWeight: '800' },
  notifButton: {
    width: 42,
    height: 42,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    position: 'relative',
  },
  notifDot: {
    position: 'absolute',
    top: 8,
    right: 10,
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: theme.error,
    borderWidth: 1.5,
  },
  statsRow: {
    flexDirection: 'row',
    gap: 8,
    marginBottom: 14,
  },
  statCard: {
    flex: 1,
    paddingVertical: 14,
    alignItems: 'center',
    gap: 4,
  },
  statValue: { fontSize: 20, fontWeight: '800' },
  statLabel: { fontSize: 10, fontWeight: '600' },
  matchesBanner: {
    marginBottom: 18,
    overflow: 'hidden',
    borderRadius: 14,
    ...Platform.select({
      ios: { shadowColor: '#5FA01F', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.35, shadowRadius: 10 },
      android: { elevation: 6 },
      default: {},
    }),
  },
  matchesBannerGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    gap: 12,
    borderRadius: 14,
  },
  matchesBannerTitle: { fontSize: 15, fontWeight: '700', color: '#FFFFFF' },
  matchesBannerSub: { fontSize: 11, color: 'rgba(255,255,255,0.75)', marginTop: 1 },
  sectionTitle: { fontSize: 17, fontWeight: '700', marginBottom: 10 },
  trainingCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    marginBottom: 10,
    gap: 12,
  },
  trainingInfo: { flex: 1 },
  trainingTitle: { fontSize: 14, fontWeight: '600' },
  trainingMeta: { fontSize: 11, marginTop: 2 },
  statusBadge: { borderRadius: 8, paddingHorizontal: 8, paddingVertical: 4 },
  statusText: { fontSize: 10, fontWeight: '700' },
  newsCard: {
    flexDirection: 'row',
    padding: 14,
    marginBottom: 10,
    gap: 12,
  },
  newsIconBg: {
    width: 44,
    height: 44,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  newsContent: { flex: 1 },
  newsTitle: { fontSize: 14, fontWeight: '700', marginBottom: 3 },
  newsExcerpt: { fontSize: 12, lineHeight: 18 },
  newsDate: { fontSize: 10, marginTop: 4 },
});
