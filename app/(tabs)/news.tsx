import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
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
import { useTheme } from '../../contexts/ThemeContext';
import { useLanguage } from '../../contexts/LanguageContext';

const NEWS_ITEMS = [
  { id: 'n1', title: 'WEECO LAB lance son programme de points', excerpt: 'Gagnez des points en jouant, postant et partageant. Utilisez-les pour payer votre abonnement.', date: 'Il y a 1h', icon: 'star' as const, color: theme.gold },
  { id: 'n2', title: 'Nouveaux formateurs cette semaine', excerpt: '12 nouveaux formateurs certifies ont rejoint la plateforme WEECO LAB.', date: 'Il y a 3h', icon: 'person-add' as const, color: theme.primary },
  { id: 'n3', title: 'Brain Gymnastics: 4 jeux disponibles', excerpt: 'Scramble, Sudoku, Mots Croises et Quiz sont maintenant accessibles.', date: 'Hier', icon: 'bulb' as const, color: theme.vibrant.purple },
  { id: 'n4', title: 'Formation leadership: tendances 2026', excerpt: 'Le leadership transformationnel est au coeur des demandes des entreprises marocaines.', date: 'Il y a 2j', icon: 'trending-up' as const, color: theme.accent },
  { id: 'n5', title: 'Evenement networking WEECO LAB Casablanca', excerpt: 'Rejoignez-nous le 15 avril pour un evenement exclusif de networking entre formateurs et entreprises.', date: 'Il y a 3j', icon: 'calendar' as const, color: theme.vibrant.pink },
];

export default function NewsScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { matches, points } = useApp();
  const responsive = useResponsive();
  const { colors, shadows } = useTheme();
  const { t } = useLanguage();

  return (
    <GradientBackground>
    <SafeAreaView edges={['top']} style={styles.container}>
      <WeecoLabBanner />
      <ScrollView style={{ flex: 1 }} contentContainerStyle={{ paddingBottom: insets.bottom + 16 }} showsVerticalScrollIndicator={false}>
        <View style={responsive.isDesktop ? { maxWidth: 960, width: '100%', alignSelf: 'center' } : undefined}>
          <View style={[styles.header, { paddingHorizontal: responsive.horizontalPadding }]}>
            <Text style={[styles.headerTitle, { color: colors.textPrimary }]}>{t('news.title')}</Text>
            <Pressable style={[styles.notifButton, { backgroundColor: colors.surface, borderColor: colors.border }]}>
              <Ionicons name="notifications-outline" size={24} color={theme.primary} />
              <View style={[styles.notifDot, { borderColor: colors.surface }]} />
            </Pressable>
          </View>

          <View style={[styles.statsRow, { paddingHorizontal: responsive.horizontalPadding }]}>
            <View style={[styles.statCard, { backgroundColor: colors.surface, borderColor: colors.border, ...shadows.card }]}>
              <MaterialIcons name="school" size={22} color={theme.primary} />
              <Text style={[styles.statValue, { color: theme.primary }]}>{dashboardStats.formations}</Text>
              <Text style={[styles.statLabel, { color: colors.textSecondary }]}>{t('profile.formations')}</Text>
            </View>
            <View style={[styles.statCard, { backgroundColor: colors.surface, borderColor: colors.border, ...shadows.card }]}>
              <Ionicons name="heart" size={22} color={theme.accent} />
              <Text style={[styles.statValue, { color: theme.accent }]}>{matches.length}</Text>
              <Text style={[styles.statLabel, { color: colors.textSecondary }]}>{t('profile.matches')}</Text>
            </View>
            <View style={[styles.statCard, { backgroundColor: colors.surface, borderColor: colors.border, ...shadows.card }]}>
              <Ionicons name="star" size={22} color={theme.gold} />
              <Text style={[styles.statValue, { color: theme.gold }]}>{points}</Text>
              <Text style={[styles.statLabel, { color: colors.textSecondary }]}>{t('profile.points')}</Text>
            </View>
          </View>

          <Pressable style={[styles.matchesBanner, { marginHorizontal: responsive.horizontalPadding }]} onPress={() => router.push('/(tabs)/matches')}>
            <LinearGradient colors={[theme.primary, theme.primaryDark]} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={styles.matchesBannerGradient}>
              <Ionicons name="chatbubbles" size={22} color="#FFFFFF" />
              <View style={{ flex: 1 }}>
                <Text style={styles.matchesBannerTitle}>{matches.length} {t('news.activeConversations')}</Text>
                <Text style={styles.matchesBannerSub}>{t('news.checkMatches')}</Text>
              </View>
              <Ionicons name="chevron-forward" size={20} color="#FFFFFF" />
            </LinearGradient>
          </Pressable>

          <View style={[styles.section, { paddingHorizontal: responsive.horizontalPadding }]}>
            <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>{t('news.recentTrainings')}</Text>
            {recentTrainings.slice(0, 3).map((training) => {
              const statusConfig = config.trainingStatuses[training.status];
              return (
                <View key={training.id} style={[styles.trainingCard, { backgroundColor: colors.surface, borderColor: colors.border, ...shadows.card }]}>
                  <Avatar initial={training.trainerInitial} color={training.trainerAvatarColor} size={44} fontSize={18} name={training.trainerName} />
                  <View style={styles.trainingInfo}>
                    <Text style={[styles.trainingTitle, { color: colors.textPrimary }]} numberOfLines={1}>{training.title}</Text>
                    <Text style={[styles.trainingTrainer, { color: colors.textSecondary }]}>{training.trainerName} - {training.date}</Text>
                  </View>
                  <View style={[styles.statusBadge, { backgroundColor: statusConfig.color + '15' }]}>
                    <Text style={[styles.statusText, { color: statusConfig.color }]}>{statusConfig.label}</Text>
                  </View>
                </View>
              );
            })}
          </View>

          <View style={[styles.section, { paddingHorizontal: responsive.horizontalPadding }]}>
            <Text style={[styles.sectionTitle, { color: colors.textPrimary }]}>{t('news.latestNews')}</Text>
            {NEWS_ITEMS.map((item) => (
              <Pressable key={item.id} style={[styles.newsCard, { backgroundColor: colors.surface, borderColor: colors.border, ...shadows.card }]}>
                <View style={[styles.newsIconBg, { backgroundColor: item.color + '15' }]}>
                  <Ionicons name={item.icon} size={22} color={item.color} />
                </View>
                <View style={styles.newsContent}>
                  <Text style={[styles.newsTitle, { color: colors.textPrimary }]}>{item.title}</Text>
                  <Text style={[styles.newsExcerpt, { color: colors.textSecondary }]} numberOfLines={2}>{item.excerpt}</Text>
                  <Text style={[styles.newsDate, { color: colors.textTertiary }]}>{item.date}</Text>
                </View>
              </Pressable>
            ))}
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
    </GradientBackground>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingHorizontal: 20, paddingTop: 8, paddingBottom: 12 },
  headerTitle: { fontSize: 28, fontWeight: '700' },
  notifButton: { width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center', borderWidth: 1, position: 'relative' },
  notifDot: { position: 'absolute', top: 10, right: 12, width: 8, height: 8, borderRadius: 4, backgroundColor: theme.error, borderWidth: 1.5 },
  statsRow: { flexDirection: 'row', gap: 10, marginBottom: 16 },
  statCard: { flex: 1, borderRadius: 14, padding: 14, alignItems: 'center', gap: 6, borderWidth: 1 },
  statValue: { fontSize: 22, fontWeight: '700' },
  statLabel: { fontSize: 11, fontWeight: '500' },
  matchesBanner: { marginBottom: 20, borderRadius: 16, overflow: 'hidden' },
  matchesBannerGradient: { flexDirection: 'row', alignItems: 'center', padding: 16, gap: 12 },
  matchesBannerTitle: { fontSize: 15, fontWeight: '700', color: '#FFFFFF' },
  matchesBannerSub: { fontSize: 12, color: 'rgba(255,255,255,0.7)', marginTop: 2 },
  section: { marginBottom: 20 },
  sectionTitle: { fontSize: 18, fontWeight: '700', marginBottom: 12 },
  trainingCard: { flexDirection: 'row', alignItems: 'center', borderRadius: 14, padding: 14, marginBottom: 10, gap: 12, borderWidth: 1 },
  trainingInfo: { flex: 1 },
  trainingTitle: { fontSize: 14, fontWeight: '600' },
  trainingTrainer: { fontSize: 12, marginTop: 2 },
  statusBadge: { borderRadius: 8, paddingHorizontal: 8, paddingVertical: 4 },
  statusText: { fontSize: 11, fontWeight: '700' },
  newsCard: { flexDirection: 'row', borderRadius: 14, padding: 16, marginBottom: 10, gap: 14, borderWidth: 1 },
  newsIconBg: { width: 48, height: 48, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  newsContent: { flex: 1 },
  newsTitle: { fontSize: 15, fontWeight: '700', marginBottom: 4 },
  newsExcerpt: { fontSize: 13, lineHeight: 19 },
  newsDate: { fontSize: 11, marginTop: 6 },
});
