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
import { Image } from 'expo-image';
import { Ionicons, MaterialIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import * as Haptics from 'expo-haptics';
import { theme } from '../../constants/theme';
import { useApp } from '../../contexts/AppContext';
import { useResponsive } from '../../hooks/useResponsive';

export default function MatchesScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { matches } = useApp();
  const responsive = useResponsive();

  const handleOpenChat = (matchId: string) => {
    if (Platform.OS !== 'web') Haptics.selectionAsync();
    router.push(`/chat/${matchId}`);
  };

  return (
    <SafeAreaView edges={['top']} style={styles.container}>
      <View style={responsive.isDesktop ? { maxWidth: 960, width: '100%', alignSelf: 'center' } : undefined}>
        <View style={[styles.header, { paddingHorizontal: responsive.horizontalPadding }]}>
          <Text style={[styles.headerTitle, { fontSize: responsive.fontSize(28, 30, 32) }]}>Matches</Text>
          <Text style={styles.headerSubtitle}>{matches.length} connexions</Text>
        </View>
      </View>

      {/* Desktop: side-by-side list + chat preview */}
      {responsive.isDesktop ? (
        <View style={styles.desktopLayout}>
          {/* Left: matches list */}
          <View style={styles.desktopMatchesList}>
            {/* New Matches Horizontal */}
            <View style={styles.newMatchesSection}>
              <Text style={styles.sectionLabel}>NOUVEAUX MATCHS</Text>
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={styles.newMatchesScroll}
              >
                {matches.slice(0, 5).map((match) => (
                  <Pressable
                    key={match.id}
                    style={styles.newMatchItem}
                    onPress={() => handleOpenChat(match.id)}
                  >
                    <View style={styles.newMatchAvatarContainer}>
                      <Image
                        source={{ uri: match.trainerPhoto }}
                        style={styles.newMatchAvatar}
                        contentFit="cover"
                      />
                      {match.unreadCount > 0 && (
                        <View style={styles.onlineDot} />
                      )}
                    </View>
                    <Text style={styles.newMatchName} numberOfLines={1}>
                      {match.trainerName.split(' ')[0]}
                    </Text>
                  </Pressable>
                ))}
              </ScrollView>
            </View>

            <View style={styles.divider} />
            <Text style={styles.sectionLabel2}>CONVERSATIONS</Text>

            <ScrollView
              style={{ flex: 1 }}
              contentContainerStyle={{ paddingBottom: 16 }}
              showsVerticalScrollIndicator={false}
            >
              {matches.map((match) => (
                <Pressable
                  key={match.id}
                  style={styles.chatItem}
                  onPress={() => handleOpenChat(match.id)}
                >
                  <View style={styles.chatAvatarContainer}>
                    <Image
                      source={{ uri: match.trainerPhoto }}
                      style={styles.chatAvatar}
                      contentFit="cover"
                    />
                  </View>
                  <View style={styles.chatInfo}>
                    <View style={styles.chatInfoTop}>
                      <Text style={styles.chatName}>{match.trainerName}</Text>
                      <Text style={styles.chatTime}>{match.lastMessageAt}</Text>
                    </View>
                    <Text style={styles.chatSpecialty}>{match.trainerSpecialty}</Text>
                    <Text style={styles.chatLastMessage} numberOfLines={1}>
                      {match.lastMessage}
                    </Text>
                  </View>
                  {match.unreadCount > 0 && (
                    <View style={styles.unreadBadge}>
                      <Text style={styles.unreadText}>{match.unreadCount}</Text>
                    </View>
                  )}
                </Pressable>
              ))}
            </ScrollView>
          </View>

          {/* Right: placeholder for desktop chat preview */}
          <View style={styles.desktopChatPreview}>
            <View style={styles.chatPreviewPlaceholder}>
              <Ionicons name="chatbubbles-outline" size={64} color={theme.textTertiary} />
              <Text style={styles.chatPreviewTitle}>Sélectionnez une conversation</Text>
              <Text style={styles.chatPreviewSubtitle}>
                Cliquez sur un match pour ouvrir la conversation
              </Text>
            </View>
          </View>
        </View>
      ) : (
        /* Mobile/Tablet: standard layout */
        <>
          {/* New Matches Horizontal */}
          <View style={styles.newMatchesSection}>
            <Text style={[styles.sectionLabel, { paddingHorizontal: responsive.horizontalPadding }]}>NOUVEAUX MATCHS</Text>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={[styles.newMatchesScroll, { paddingHorizontal: responsive.horizontalPadding }]}
            >
              {matches.slice(0, 5).map((match) => (
                <Pressable
                  key={match.id}
                  style={styles.newMatchItem}
                  onPress={() => handleOpenChat(match.id)}
                >
                  <View style={styles.newMatchAvatarContainer}>
                    <Image
                      source={{ uri: match.trainerPhoto }}
                      style={styles.newMatchAvatar}
                      contentFit="cover"
                    />
                    {match.unreadCount > 0 && (
                      <View style={styles.onlineDot} />
                    )}
                  </View>
                  <Text style={styles.newMatchName} numberOfLines={1}>
                    {match.trainerName.split(' ')[0]}
                  </Text>
                </Pressable>
              ))}
            </ScrollView>
          </View>

          <View style={[styles.divider, { marginHorizontal: responsive.horizontalPadding }]} />

          {/* Conversations */}
          <Text style={[styles.sectionLabel2, { paddingHorizontal: responsive.horizontalPadding }]}>CONVERSATIONS</Text>
          <ScrollView
            style={styles.chatList}
            contentContainerStyle={{ paddingBottom: insets.bottom + 16, paddingHorizontal: responsive.horizontalPadding }}
            showsVerticalScrollIndicator={false}
          >
            {matches.map((match) => (
              <Pressable
                key={match.id}
                style={styles.chatItem}
                onPress={() => handleOpenChat(match.id)}
              >
                <View style={styles.chatAvatarContainer}>
                  <Image
                    source={{ uri: match.trainerPhoto }}
                    style={styles.chatAvatar}
                    contentFit="cover"
                  />
                </View>
                <View style={styles.chatInfo}>
                  <View style={styles.chatInfoTop}>
                    <Text style={styles.chatName}>{match.trainerName}</Text>
                    <Text style={styles.chatTime}>{match.lastMessageAt}</Text>
                  </View>
                  <Text style={styles.chatSpecialty}>{match.trainerSpecialty}</Text>
                  <Text style={styles.chatLastMessage} numberOfLines={1}>
                    {match.lastMessage}
                  </Text>
                </View>
                {match.unreadCount > 0 && (
                  <View style={styles.unreadBadge}>
                    <Text style={styles.unreadText}>{match.unreadCount}</Text>
                  </View>
                )}
              </Pressable>
            ))}

            {matches.length === 0 && (
              <View style={styles.emptyState}>
                <Ionicons name="chatbubbles-outline" size={56} color={theme.textTertiary} />
                <Text style={styles.emptyTitle}>Pas encore de matches</Text>
                <Text style={styles.emptySubtitle}>
                  Explorez les profils et likez les formateurs qui vous intéressent
                </Text>
              </View>
            )}
          </ScrollView>
        </>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.background,
  },
  header: {
    paddingHorizontal: 20,
    paddingTop: 8,
    paddingBottom: 12,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: '700',
    color: theme.textPrimary,
  },
  headerSubtitle: {
    fontSize: 14,
    color: theme.textSecondary,
    marginTop: 2,
  },
  // Desktop layout
  desktopLayout: {
    flex: 1,
    flexDirection: 'row',
    maxWidth: 960,
    width: '100%',
    alignSelf: 'center',
  },
  desktopMatchesList: {
    width: 380,
    borderRightWidth: 1,
    borderRightColor: theme.border,
    paddingHorizontal: 20,
  },
  desktopChatPreview: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  chatPreviewPlaceholder: {
    alignItems: 'center',
    gap: 12,
  },
  chatPreviewTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: theme.textPrimary,
  },
  chatPreviewSubtitle: {
    fontSize: 14,
    color: theme.textSecondary,
    textAlign: 'center',
    paddingHorizontal: 40,
  },
  newMatchesSection: {
    paddingTop: 4,
  },
  sectionLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: theme.textSecondary,
    letterSpacing: 1,
    paddingHorizontal: 20,
    marginBottom: 12,
  },
  sectionLabel2: {
    fontSize: 11,
    fontWeight: '700',
    color: theme.textSecondary,
    letterSpacing: 1,
    paddingHorizontal: 20,
    marginTop: 16,
    marginBottom: 8,
  },
  newMatchesScroll: {
    paddingHorizontal: 20,
    gap: 16,
  },
  newMatchItem: {
    alignItems: 'center',
    width: 70,
  },
  newMatchAvatarContainer: {
    position: 'relative',
  },
  newMatchAvatar: {
    width: 64,
    height: 64,
    borderRadius: 32,
    borderWidth: 2.5,
    borderColor: theme.primary,
  },
  onlineDot: {
    position: 'absolute',
    bottom: 2,
    right: 2,
    width: 14,
    height: 14,
    borderRadius: 7,
    backgroundColor: theme.primary,
    borderWidth: 2.5,
    borderColor: '#FFFFFF',
  },
  newMatchName: {
    fontSize: 12,
    fontWeight: '600',
    color: theme.textPrimary,
    marginTop: 6,
    textAlign: 'center',
  },
  divider: {
    height: 1,
    backgroundColor: theme.border,
    marginHorizontal: 20,
    marginTop: 16,
  },
  chatList: {
    flex: 1,
  },
  chatItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: theme.borderLight,
  },
  chatAvatarContainer: {
    position: 'relative',
  },
  chatAvatar: {
    width: 56,
    height: 56,
    borderRadius: 28,
  },
  chatInfo: {
    flex: 1,
    marginLeft: 14,
  },
  chatInfoTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  chatName: {
    fontSize: 16,
    fontWeight: '600',
    color: theme.textPrimary,
  },
  chatTime: {
    fontSize: 12,
    color: theme.textTertiary,
  },
  chatSpecialty: {
    fontSize: 12,
    color: theme.primary,
    fontWeight: '600',
    marginTop: 1,
  },
  chatLastMessage: {
    fontSize: 14,
    color: theme.textSecondary,
    marginTop: 3,
  },
  unreadBadge: {
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: theme.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 8,
  },
  unreadText: {
    fontSize: 11,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  emptyState: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: 80,
    gap: 12,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: theme.textPrimary,
  },
  emptySubtitle: {
    fontSize: 15,
    color: theme.textSecondary,
    textAlign: 'center',
    paddingHorizontal: 40,
  },
});
