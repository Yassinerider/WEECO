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
import { theme } from '../../constants/theme';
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
  const { colors, isDark, isGlass, isDarkGlass } = useTheme();
  const { t } = useLanguage();

  const bottomPad = isGlass ? insets.bottom + 120 : insets.bottom + 16;
  const statR = isGlass ? 30 : 26;
  const cardR = isGlass ? 30 : 26;
  const bannerR = isGlass ? 26 : 20;
  const notifR = isGlass ? 26 : 23;

  return (
    <GradientBackground>
      <SafeAreaView edges={['top']} style={s.container}>
        <WeecoLabBanner />
        <ScrollView style={{ flex: 1 }} contentContainerStyle={{ paddingBottom: bottomPad, paddingHorizontal: 18 }} showsVerticalScrollIndicator={false}>
          <View style={responsive.isDesktop ? { maxWidth: 960, width: '100%', alignSelf: 'center' } : undefined}>
            <View style={s.header}>
              <Text style={[s.headerTitle, { color: colors.textPrimary }]}>{t('news.title')}</Text>
              <Pressable style={[s.notifButton, {
                width: 46, height: 46, borderRadius: notifR,
                backgroundColor: isDarkGlass ? 'rgba(255,255,255,0.06)' : isDark ? colors.surface : isGlass ? 'rgba(255,255,255,0.50)' : colors.surface,
                borderColor: isDarkGlass ? 'rgba(255,255,255,0.08)' : isDark ? colors.border : isGlass ? 'rgba(255,255,255,0.55)' : 'rgba(255,255,255,0.5)',
              }]}>
                <Ionicons name="notifications-outline" size={24} color="#4CAF50" />
                <View style={[s.notifDot, { borderColor: isDark ? colors.surface : isGlass ? 'rgba(230,236,244,0.9)' : '#E8EDF3' }]} />
              </Pressable>
            </View>

            <View style={s.statsRow}>
              <NeuCard style={[s.statCard, { borderRadius: statR }]}>
                <MaterialIcons name="school" size={24} color="#4CAF50" />
                <Text style={[s.statValue, { color: '#4CAF50' }]}>{dashboardStats.formations}</Text>
                <Text style={[s.statLabel, { color: colors.textSecondary }]}>{t('profile.formations')}</Text>
              </NeuCard>
              <NeuCard style={[s.statCard, { borderRadius: statR }]}>
                <Ionicons name="heart" size={24} color="#F97316" />
                <Text style={[s.statValue, { color: '#F97316' }]}>{matches.length}</Text>
                <Text style={[s.statLabel, { color: colors.textSecondary }]}>{t('profile.matches')}</Text>
              </NeuCard>
              <NeuCard style={[s.statCard, { borderRadius: statR }]}>
                <Ionicons name="star" size={24} color="#F5A623" />
                <Text style={[s.statValue, { color: '#F5A623' }]}>{points}</Text>
                <Text style={[s.statLabel, { color: colors.textSecondary }]}>{t('profile.points')}</Text>
              </NeuCard>
            </View>

            <Pressable style={[s.matchesBanner, { borderRadius: bannerR }]} onPress={() => router.push('/(tabs)/matches')}>
              <LinearGradient colors={['#4CAF50', '#2E9D3E', '#1B8A2F']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={[s.matchesBannerGradient, { borderRadius: bannerR }]}>
                <Ionicons name="chatbubbles" size={22} color="#FFFFFF" />
                <View style={{ flex: 1 }}>
                  <Text style={s.matchesBannerTitle}>{matches.length} {t('news.activeConversations')}</Text>
                  <Text style={s.matchesBannerSub}>{t('news.checkMatches')}</Text>
                </View>
                <Ionicons name="chevron-forward" size={20} color="#FFFFFF" />
              </LinearGradient>
            </Pressable>

            <View style={s.section}>
              <Text style={[s.sectionTitle, { color: colors.textPrimary }]}>{t('news.recentTrainings')}</Text>
              {recentTrainings.slice(0, 3).map((training) => {
                const statusConfig = config.trainingStatuses[training.status];
                return (
                  <NeuCard key={training.id} style={[s.trainingCard, { borderRadius: cardR }]}>
                    <Avatar initial={training.trainerInitial} color={training.trainerAvatarColor} size={46} fontSize={18} name={training.trainerName} />
                    <View style={s.trainingInfo}>
                      <Text style={[s.trainingTitle, { color: colors.textPrimary }]} numberOfLines={1}>{training.title}</Text>
                      <Text style={[s.trainingTrainer, { color: colors.textSecondary }]}>{training.trainerName} - {training.date}</Text>
                    </View>
                    <View style={[s.statusBadge, { backgroundColor: statusConfig.color + '18' }]}>
                      <Text style={[s.statusText, { color: statusConfig.color }]}>{statusConfig.label}</Text>
                    </View>
                  </NeuCard>
                );
              })}
            </View>

            <View style={s.section}>
              <Text style={[s.sectionTitle, { color: colors.textPrimary }]}>{t('news.latestNews')}</Text>
              {NEWS_ITEMS.map((item) => (
                <NeuCard key={item.id} style={[s.newsCard, { borderRadius: cardR }]}>
                  <View style={[s.newsIconBg, { backgroundColor: item.color + '18', borderRadius: isGlass ? 18 : 16 }]}>
                    <Ionicons name={item.icon} size={24} color={item.color} />
                  </View>
                  <View style={s.newsContent}>
                    <Text style={[s.newsTitle, { color: colors.textPrimary }]}>{item.title}</Text>
                    <Text style={[s.newsExcerpt, { color: colors.textSecondary }]} numberOfLines={2}>{item.excerpt}</Text>
                    <Text style={[s.newsDate, { color: colors.textTertiary }]}>{item.date}</Text>
                  </View>
                </NeuCard>
              ))}
            </View>
          </View>
        </ScrollView>
      </SafeAreaView>
    </GradientBackground>
  );
}

const s = StyleSheet.create({
  container: { flex: 1 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingTop: 8, paddingBottom: 14 },
  headerTitle: { fontSize: 28, fontWeight: '800' },
  notifButton: { alignItems: 'center', justifyContent: 'center', position: 'relative', borderWidth: 1.5 },
  notifDot: { position: 'absolute', top: 10, right: 12, width: 9, height: 9, borderRadius: 4.5, backgroundColor: theme.error, borderWidth: 1.5 },
  statsRow: { flexDirection: 'row', gap: 12, marginBottom: 18 },
  statCard: { flex: 1, paddingVertical: 18, alignItems: 'center', gap: 6 },
  statValue: { fontSize: 24, fontWeight: '800' },
  statLabel: { fontSize: 11, fontWeight: '500' },
  matchesBanner: {
    marginBottom: 22, overflow: 'hidden',
    ...Platform.select({
      ios: { shadowColor: '#1B8A2F', shadowOffset: { width: 0, height: 6 }, shadowOpacity: 0.35, shadowRadius: 14 },
      android: { elevation: 8 },
      default: { shadowColor: '#1B8A2F', shadowOffset: { width: 0, height: 6 }, shadowOpacity: 0.35, shadowRadius: 14 },
    }),
  },
  matchesBannerGradient: { flexDirection: 'row', alignItems: 'center', padding: 18, gap: 14 },
  matchesBannerTitle: { fontSize: 16, fontWeight: '700', color: '#FFFFFF' },
  matchesBannerSub: { fontSize: 12, color: 'rgba(255,255,255,0.7)', marginTop: 2 },
  section: { marginBottom: 22 },
  sectionTitle: { fontSize: 19, fontWeight: '700', marginBottom: 14 },
  trainingCard: { flexDirection: 'row', alignItems: 'center', padding: 16, marginBottom: 12, gap: 14 },
  trainingInfo: { flex: 1 },
  trainingTitle: { fontSize: 15, fontWeight: '600' },
  trainingTrainer: { fontSize: 12, marginTop: 3 },
  statusBadge: { borderRadius: 10, paddingHorizontal: 10, paddingVertical: 5 },
  statusText: { fontSize: 11, fontWeight: '700' },
  newsCard: { flexDirection: 'row', padding: 18, marginBottom: 12, gap: 16 },
  newsIconBg: { width: 52, height: 52, alignItems: 'center', justifyContent: 'center' },
  newsContent: { flex: 1 },
  newsTitle: { fontSize: 16, fontWeight: '700', marginBottom: 5 },
  newsExcerpt: { fontSize: 13, lineHeight: 20 },
  newsDate: { fontSize: 11, marginTop: 7 },
});
