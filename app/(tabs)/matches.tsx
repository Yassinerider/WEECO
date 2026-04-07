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
import { useTheme } from '../../contexts/ThemeContext';
import { useLanguage } from '../../contexts/LanguageContext';

export default function MatchesScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { matches } = useApp();
  const responsive = useResponsive();
  const { colors, shadows } = useTheme();
  const { t } = useLanguage();

  const handleOpenChat = (matchId: string) => {
    if (Platform.OS !== 'web') Haptics.selectionAsync();
    router.push(`/chat/${matchId}`);
  };

  return (
    <GradientBackground>
    <SafeAreaView edges={['top']} style={styles.container}>
      <WeecoLabBanner />

      <View style={[styles.header, { paddingHorizontal: responsive.horizontalPadding }]}>
        <Text style={[styles.headerTitle, { color: colors.textPrimary }]}>{t('tab.matches')}</Text>
        <Text style={[styles.headerSubtitle, { color: colors.textSecondary }]}>{matches.length} {t('matches.connections')}</Text>
      </View>

      <View style={styles.newMatchesSection}>
        <Text style={[styles.sectionLabel, { paddingHorizontal: responsive.horizontalPadding, color: colors.textTertiary }]}>{t('matches.newMatches')}</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={[styles.newMatchesScroll, { paddingHorizontal: responsive.horizontalPadding }]}>
          {matches.slice(0, 5).map((match) => (
            <Pressable key={match.id} style={styles.newMatchItem} onPress={() => handleOpenChat(match.id)}>
              <View style={styles.newMatchAvatarContainer}>
                <Avatar initial={match.trainerInitial} color={match.trainerAvatarColor} size={64} fontSize={26} name={match.trainerName} photoUrl={match.trainerPhotoUrl} localAvatar={match.trainerLocalAvatar} />
                {match.unreadCount > 0 ? <View style={[styles.onlineDot, { borderColor: colors.background }]} /> : null}
              </View>
              <Text style={[styles.newMatchName, { color: colors.textPrimary }]} numberOfLines={1}>{match.trainerName}</Text>
            </Pressable>
          ))}
        </ScrollView>
      </View>

      <View style={[styles.divider, { marginHorizontal: responsive.horizontalPadding, backgroundColor: colors.borderLight }]} />

      <Text style={[styles.sectionLabel2, { paddingHorizontal: responsive.horizontalPadding, color: colors.textTertiary }]}>{t('matches.conversations')}</Text>
      <ScrollView style={styles.chatList} contentContainerStyle={{ paddingBottom: insets.bottom + 16, paddingHorizontal: responsive.horizontalPadding }} showsVerticalScrollIndicator={false}>
        {matches.map((match) => (
          <Pressable key={match.id} style={[styles.chatItem, { borderBottomColor: colors.borderLight, backgroundColor: colors.surface, ...shadows.neumorphic, marginBottom: 10, borderRadius: 18, paddingHorizontal: 14, borderBottomWidth: 0 }]} onPress={() => handleOpenChat(match.id)}>
            <Avatar initial={match.trainerInitial} color={match.trainerAvatarColor} size={52} fontSize={20} name={match.trainerName} photoUrl={match.trainerPhotoUrl} localAvatar={match.trainerLocalAvatar} />
            <View style={styles.chatInfo}>
              <View style={styles.chatInfoTop}>
                <Text style={[styles.chatName, { color: colors.textPrimary }]}>{match.trainerName}</Text>
                <Text style={[styles.chatTime, { color: colors.textTertiary }]}>{match.lastMessageAt}</Text>
              </View>
              <Text style={styles.chatSpecialty}>{match.trainerSpecialty}</Text>
              <Text style={[styles.chatLastMessage, { color: colors.textSecondary }]} numberOfLines={1}>{match.lastMessage}</Text>
            </View>
            {match.unreadCount > 0 ? (
              <View style={styles.unreadBadge}><Text style={styles.unreadText}>{match.unreadCount}</Text></View>
            ) : null}
          </Pressable>
        ))}
        {matches.length === 0 ? (
          <View style={styles.emptyState}>
            <Ionicons name="chatbubbles-outline" size={56} color={colors.textTertiary} />
            <Text style={[styles.emptyTitle, { color: colors.textPrimary }]}>{t('matches.noMatches')}</Text>
            <Text style={[styles.emptySubtitle, { color: colors.textSecondary }]}>{t('matches.exploreLike')}</Text>
          </View>
        ) : null}
      </ScrollView>
    </SafeAreaView>
    </GradientBackground>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { paddingHorizontal: 20, paddingTop: 8, paddingBottom: 12 },
  headerTitle: { fontSize: 28, fontWeight: '700' },
  headerSubtitle: { fontSize: 14, marginTop: 2 },
  newMatchesSection: { paddingTop: 4 },
  sectionLabel: { fontSize: 11, fontWeight: '700', letterSpacing: 1, paddingHorizontal: 20, marginBottom: 12 },
  sectionLabel2: { fontSize: 11, fontWeight: '700', letterSpacing: 1, paddingHorizontal: 20, marginTop: 16, marginBottom: 8 },
  newMatchesScroll: { paddingHorizontal: 20, gap: 16 },
  newMatchItem: { alignItems: 'center', width: 70 },
  newMatchAvatarContainer: { position: 'relative' },
  onlineDot: { position: 'absolute', bottom: 2, right: 2, width: 14, height: 14, borderRadius: 7, backgroundColor: theme.primary, borderWidth: 2.5 },
  newMatchName: { fontSize: 12, fontWeight: '600', marginTop: 6, textAlign: 'center' },
  divider: { height: 1, marginHorizontal: 20, marginTop: 16 },
  chatList: { flex: 1 },
  chatItem: { flexDirection: 'row', alignItems: 'center', paddingVertical: 14, gap: 14 },
  chatInfo: { flex: 1 },
  chatInfoTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  chatName: { fontSize: 16, fontWeight: '600' },
  chatTime: { fontSize: 12 },
  chatSpecialty: { fontSize: 12, color: theme.primary, fontWeight: '600', marginTop: 1 },
  chatLastMessage: { fontSize: 14, marginTop: 3 },
  unreadBadge: { width: 22, height: 22, borderRadius: 11, backgroundColor: theme.primary, alignItems: 'center', justifyContent: 'center', marginLeft: 8 },
  unreadText: { fontSize: 11, fontWeight: '700', color: '#FFFFFF' },
  emptyState: { alignItems: 'center', justifyContent: 'center', paddingTop: 80, gap: 12 },
  emptyTitle: { fontSize: 20, fontWeight: '700' },
  emptySubtitle: { fontSize: 15, textAlign: 'center', paddingHorizontal: 40 },
});
