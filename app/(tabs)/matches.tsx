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
import { theme } from '../../constants/theme';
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
  const { colors, isDark, isGlass, isDarkGlass, accent } = useTheme();
  const { t } = useLanguage();

  const handleOpenChat = (matchId: string) => {
    if (Platform.OS !== 'web') Haptics.selectionAsync();
    router.push(`/chat/${matchId}`);
  };

  const bottomPad = isGlass ? insets.bottom + 120 : insets.bottom + 16;
  const cardR = isGlass ? 30 : 26;
  const dotBorderColor = isDarkGlass ? '#1e1e1e' : isDark ? colors.surface : isGlass ? 'rgba(230,236,244,0.9)' : '#E2E8F0';

  return (
    <GradientBackground>
      <SafeAreaView edges={['top']} style={s.container}>
        <WeecoLabBanner />

        <View style={[s.header, { paddingHorizontal: responsive.horizontalPadding }]}>
          <Text style={[s.headerTitle, { color: colors.textPrimary }]}>{t('tab.matches')}</Text>
          <Text style={[s.headerSubtitle, { color: colors.textSecondary }]}>{matches.length} {t('matches.connections')}</Text>
        </View>

        <View style={s.newMatchesSection}>
          <Text style={[s.sectionLabel, { paddingHorizontal: responsive.horizontalPadding, color: colors.textTertiary }]}>{t('matches.newMatches')}</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={[s.newMatchesScroll, { paddingHorizontal: responsive.horizontalPadding }]}>
            {matches.slice(0, 5).map((match) => (
              <Pressable key={match.id} style={s.newMatchItem} onPress={() => handleOpenChat(match.id)}>
                <View style={s.newMatchAvatarContainer}>
                  <Avatar initial={match.trainerInitial} color={match.trainerAvatarColor} size={66} fontSize={26} name={match.trainerName} photoUrl={match.trainerPhotoUrl} localAvatar={match.trainerLocalAvatar} />
                  {match.unreadCount > 0 ? <View style={[s.onlineDot, { borderColor: dotBorderColor, backgroundColor: accent.primary }]} /> : null}
                </View>
                <Text style={[s.newMatchName, { color: colors.textPrimary }]} numberOfLines={1}>{match.trainerName}</Text>
              </Pressable>
            ))}
          </ScrollView>
        </View>

        <View style={[s.divider, {
          marginHorizontal: responsive.horizontalPadding,
          backgroundColor: isDarkGlass ? 'rgba(255,255,255,0.06)' : isDark ? colors.borderLight : isGlass ? 'rgba(180,190,204,0.15)' : 'rgba(180,190,204,0.25)',
        }]} />

        <Text style={[s.sectionLabel2, { paddingHorizontal: responsive.horizontalPadding, color: colors.textTertiary }]}>{t('matches.conversations')}</Text>
        <ScrollView style={s.chatList} contentContainerStyle={{ paddingBottom: bottomPad, paddingHorizontal: responsive.horizontalPadding }} showsVerticalScrollIndicator={false}>
          {matches.map((match) => (
            <Pressable key={match.id} onPress={() => handleOpenChat(match.id)}>
              <NeuCard style={[s.chatCard, { borderRadius: cardR }]}>
                <Avatar initial={match.trainerInitial} color={match.trainerAvatarColor} size={54} fontSize={20} name={match.trainerName} photoUrl={match.trainerPhotoUrl} localAvatar={match.trainerLocalAvatar} />
                <View style={s.chatInfo}>
                  <View style={s.chatInfoTop}>
                    <Text style={[s.chatName, { color: colors.textPrimary }]}>{match.trainerName}</Text>
                    <Text style={[s.chatTime, { color: colors.textTertiary }]}>{match.lastMessageAt}</Text>
                  </View>
                  <Text style={s.chatSpecialty}>{match.trainerSpecialty}</Text>
                  <Text style={[s.chatLastMessage, { color: colors.textSecondary }]} numberOfLines={1}>{match.lastMessage}</Text>
                </View>
                {match.unreadCount > 0 ? (
                  <View style={s.unreadBadge}><Text style={s.unreadText}>{match.unreadCount}</Text></View>
                ) : null}
              </NeuCard>
            </Pressable>
          ))}
          {matches.length === 0 ? (
            <View style={s.emptyState}>
              <Ionicons name="chatbubbles-outline" size={56} color={colors.textTertiary} />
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
  header: { paddingHorizontal: 20, paddingTop: 8, paddingBottom: 12 },
  headerTitle: { fontSize: 28, fontWeight: '800' },
  headerSubtitle: { fontSize: 14, marginTop: 3 },
  newMatchesSection: { paddingTop: 4 },
  sectionLabel: { fontSize: 11, fontWeight: '700', letterSpacing: 1.2, paddingHorizontal: 20, marginBottom: 14, textTransform: 'uppercase' },
  sectionLabel2: { fontSize: 11, fontWeight: '700', letterSpacing: 1.2, paddingHorizontal: 20, marginTop: 18, marginBottom: 10, textTransform: 'uppercase' },
  newMatchesScroll: { paddingHorizontal: 20, gap: 18 },
  newMatchItem: { alignItems: 'center', width: 72 },
  newMatchAvatarContainer: { position: 'relative' },
  onlineDot: { position: 'absolute', bottom: 2, right: 2, width: 14, height: 14, borderRadius: 7, backgroundColor: '#4CAF50', borderWidth: 2.5 },
  newMatchName: { fontSize: 12, fontWeight: '600', marginTop: 7, textAlign: 'center' },
  divider: { height: 1, marginHorizontal: 20, marginTop: 16 },
  chatList: { flex: 1 },
  chatCard: {
    flexDirection: 'row', alignItems: 'center',
    paddingVertical: 16, paddingHorizontal: 16, gap: 14,
    marginBottom: 14,
  },
  chatInfo: { flex: 1 },
  chatInfoTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  chatName: { fontSize: 17, fontWeight: '700' },
  chatTime: { fontSize: 12 },
  chatSpecialty: { fontSize: 12, color: '#4CAF50', fontWeight: '600', marginTop: 2 },
  chatLastMessage: { fontSize: 14, marginTop: 4 },
  unreadBadge: { width: 24, height: 24, borderRadius: 12, backgroundColor: '#4CAF50', alignItems: 'center', justifyContent: 'center', marginLeft: 8 },
  unreadText: { fontSize: 11, fontWeight: '700', color: '#FFFFFF' },
  emptyState: { alignItems: 'center', justifyContent: 'center', paddingTop: 80, gap: 12 },
  emptyTitle: { fontSize: 20, fontWeight: '700' },
  emptySubtitle: { fontSize: 15, textAlign: 'center', paddingHorizontal: 40 },
});
