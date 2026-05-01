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
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import * as Haptics from 'expo-haptics';
import { theme, Radius } from '../../constants/theme';
import { useApp } from '../../contexts/AppContext';
import { useResponsive } from '../../hooks/useResponsive';
import { Avatar } from '../../components/ui/Avatar';
import { WeecoLabBanner } from '../../components/ui/WeecoLabBanner';
import { GradientBackground } from '../../components/layout/GradientBackground';
import { NeuCard } from '../../components/ui/NeuCard';
import { useTheme } from '../../contexts/ThemeContext';
import { useLanguage } from '../../contexts/LanguageContext';

export default function MatchesScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { matches } = useApp();
  const responsive = useResponsive();
  const { colors, isDark } = useTheme();
  const { t } = useLanguage();

  const handleOpenChat = (matchId: string) => {
    if (Platform.OS !== 'web') Haptics.selectionAsync();
    router.push(`/chat/${matchId}`);
  };

  const dotBorderColor = isDark ? colors.surface : '#E3E5E8';
  const divider = isDark ? 'rgba(255,255,255,0.06)' : 'rgba(180,184,190,0.22)';

  return (
    <GradientBackground>
      <SafeAreaView edges={['top']} style={s.container}>
        <WeecoLabBanner />

        <View style={s.header}>
          <Text style={[s.headerTitle, { color: colors.textPrimary }]}>{t('tab.matches')}</Text>
          <Text style={[s.headerSubtitle, { color: colors.textSecondary }]}>{matches.length} {t('matches.connections')}</Text>
        </View>

        {/* New Matches Horizontal Scroll */}
        <View style={s.newMatchesSection}>
          <Text style={[s.sectionLabel, { color: colors.textTertiary }]}>{t('matches.newMatches')}</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={s.newMatchesScroll}>
            {matches.slice(0, 6).map((match) => (
              <Pressable key={match.id} style={s.newMatchItem} onPress={() => handleOpenChat(match.id)}>
                <View style={s.newMatchAvatarWrap}>
                  <Avatar initial={match.trainerInitial} color={match.trainerAvatarColor} size={58} fontSize={22} name={match.trainerName} photoUrl={match.trainerPhotoUrl} localAvatar={match.trainerLocalAvatar} />
                  {match.unreadCount > 0 ? <View style={[s.onlineDot, { borderColor: dotBorderColor }]} /> : null}
                </View>
                <Text style={[s.newMatchName, { color: colors.textPrimary }]} numberOfLines={1}>{match.trainerName.split(' ')[0]}</Text>
              </Pressable>
            ))}
          </ScrollView>
        </View>

        {/* Divider */}
        <View style={[s.divider, { backgroundColor: divider }]} />

        {/* Conversations */}
        <Text style={[s.sectionLabel2, { color: colors.textTertiary }]}>{t('matches.conversations')}</Text>
        <ScrollView style={{ flex: 1 }} contentContainerStyle={{ paddingBottom: insets.bottom + 100, paddingHorizontal: 16 }} showsVerticalScrollIndicator={false}>
          {matches.map((match) => (
            <Pressable key={match.id} onPress={() => handleOpenChat(match.id)}>
              <NeuCard style={s.chatCard}>
                <Avatar initial={match.trainerInitial} color={match.trainerAvatarColor} size={48} fontSize={18} name={match.trainerName} photoUrl={match.trainerPhotoUrl} localAvatar={match.trainerLocalAvatar} />
                <View style={s.chatInfo}>
                  <View style={s.chatTop}>
                    <Text style={[s.chatName, { color: colors.textPrimary }]} numberOfLines={1}>{match.trainerName}</Text>
                    <Text style={[s.chatTime, { color: colors.textTertiary }]}>{match.lastMessageAt}</Text>
                  </View>
                  <Text style={s.chatSpecialty} numberOfLines={1}>{match.trainerSpecialty}</Text>
                  <Text style={[s.chatMessage, { color: colors.textSecondary }]} numberOfLines={1}>{match.lastMessage}</Text>
                </View>
                {match.unreadCount > 0 ? (
                  <View style={s.unreadBadge}><Text style={s.unreadText}>{match.unreadCount}</Text></View>
                ) : null}
              </NeuCard>
            </Pressable>
          ))}
          {matches.length === 0 ? (
            <View style={s.emptyState}>
              <Ionicons name="chatbubbles-outline" size={48} color={colors.textTertiary} />
              <Text style={[s.emptyTitle, { color: colors.textPrimary }]}>{t('matches.noMatches')}</Text>
              <Text style={[s.emptySubtitle, { color: colors.textSecondary }]}>{t('matches.exploreLike')}</Text>
            </View>
          ) : null}
        </ScrollView>
      </SafeAreaView>
    </GradientBackground>
  );
}

const s = StyleSheet.create({
  container: { flex: 1 },
  header: { paddingHorizontal: 16, paddingTop: 6, paddingBottom: 10 },
  headerTitle: { fontSize: 26, fontWeight: '800' },
  headerSubtitle: { fontSize: 13, marginTop: 2 },

  newMatchesSection: { paddingTop: 2 },
  sectionLabel: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 1.2,
    textTransform: 'uppercase',
    paddingHorizontal: 16,
    marginBottom: 10,
  },
  newMatchesScroll: { paddingHorizontal: 16, gap: 14 },
  newMatchItem: { alignItems: 'center', width: 64 },
  newMatchAvatarWrap: { position: 'relative' },
  onlineDot: {
    position: 'absolute',
    bottom: 1,
    right: 1,
    width: 13,
    height: 13,
    borderRadius: 7,
    backgroundColor: '#4CAF50',
    borderWidth: 2.5,
  },
  newMatchName: { fontSize: 11, fontWeight: '600', marginTop: 5, textAlign: 'center' },

  divider: { height: 1, marginHorizontal: 16, marginTop: 14 },

  sectionLabel2: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 1.2,
    textTransform: 'uppercase',
    paddingHorizontal: 16,
    marginTop: 14,
    marginBottom: 10,
  },

  chatCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    gap: 12,
    marginBottom: 10,
  },
  chatInfo: { flex: 1 },
  chatTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  chatName: { fontSize: 15, fontWeight: '700', flex: 1 },
  chatTime: { fontSize: 11, marginLeft: 8 },
  chatSpecialty: { fontSize: 11, color: '#86C540', fontWeight: '600', marginTop: 1 },
  chatMessage: { fontSize: 13, marginTop: 3 },
  unreadBadge: {
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: '#86C540',
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 6,
  },
  unreadText: { fontSize: 10, fontWeight: '700', color: '#FFFFFF' },

  emptyState: { alignItems: 'center', justifyContent: 'center', paddingTop: 60, gap: 10 },
  emptyTitle: { fontSize: 18, fontWeight: '700' },
  emptySubtitle: { fontSize: 14, textAlign: 'center', paddingHorizontal: 32 },
});
