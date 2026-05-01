
import React, { useState, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  Pressable,
  ScrollView,
  Platform,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { Image } from 'expo-image';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import * as Haptics from 'expo-haptics';
import { theme, Radius } from '../../constants/theme';
import { useApp } from '../../contexts/AppContext';
import { useResponsive } from '../../hooks/useResponsive';
import { Article } from '../../services/mockArticles';
import { Avatar } from '../../components/ui/Avatar';
import { WeecoLabBanner } from '../../components/ui/WeecoLabBanner';
import { GradientBackground } from '../../components/layout/GradientBackground';
import { useTheme } from '../../contexts/ThemeContext';
import { useLanguage } from '../../contexts/LanguageContext';
import { NeuCard } from '../../components/ui/NeuCard';

const ARTICLE_CATEGORIES = ['Tous', 'Leadership', 'Communication', 'Marketing digital', 'RH strategique', 'Agilite', 'Finance', 'Developpement personnel'];

function ArticleCard({ article, onLike, onPress, colors, shadows, isGlass }: { article: Article; onLike: () => void; onPress: () => void; colors: any; shadows: any; isGlass: boolean }) {
  return (
    <Pressable onPress={onPress}>
    <NeuCard style={[styles.articleCard, { borderRadius: isGlass ? 30 : 26 }]}>
      <Image source={{ uri: article.coverImage }} style={styles.articleCover} contentFit="cover" transition={200} />
      <View style={styles.articleContent}>
        <View style={styles.articleMeta}>
          <View style={styles.categoryBadge}><Text style={styles.categoryBadgeText}>{article.category}</Text></View>
          <Text style={[styles.readTime, { color: colors.textTertiary }]}>{article.readTime} min</Text>
        </View>
        <Text style={[styles.articleTitle, { color: colors.textPrimary }]} numberOfLines={2}>{article.title}</Text>
        <Text style={[styles.articleExcerpt, { color: colors.textSecondary }]} numberOfLines={2}>{article.excerpt}</Text>
        <View style={styles.articleFooter}>
          <View style={styles.authorRow}>
            <Avatar initial={article.trainerInitial} color={article.trainerAvatarColor} size={32} fontSize={13} name={article.trainerName} photoUrl={article.trainerPhotoUrl} localAvatar={article.trainerLocalAvatar} />
            <View>
              <Text style={[styles.authorName, { color: colors.textPrimary }]}>{article.trainerName}</Text>
              <Text style={[styles.publishedAt, { color: colors.textTertiary }]}>{article.publishedAt}</Text>
            </View>
          </View>
          <View style={styles.engagementRow}>
            <Pressable style={styles.engagementButton} onPress={onLike}>
              <Ionicons name={article.isLiked ? 'heart' : 'heart-outline'} size={18} color={article.isLiked ? theme.heartRed : colors.textTertiary} />
              <Text style={[styles.engagementCount, { color: colors.textTertiary }, article.isLiked && { color: theme.heartRed }]}>{article.likes}</Text>
            </Pressable>
            <View style={styles.engagementButton}>
              <Ionicons name="chatbubble-outline" size={16} color={colors.textTertiary} />
              <Text style={[styles.engagementCount, { color: colors.textTertiary }]}>{article.comments}</Text>
            </View>
          </View>
        </View>
      </View>
    </NeuCard>
    </Pressable>
  );
}

export default function PostsScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { articles, toggleArticleLike } = useApp();
  const [selectedCategory, setSelectedCategory] = useState('Tous');
  const responsive = useResponsive();
  const { colors, shadows, isGlass, isDark, isDarkGlass } = useTheme();
  const { t } = useLanguage();
  const safeInsets = useSafeAreaInsets();

  const filteredArticles = selectedCategory === 'Tous' ? articles : articles.filter(a => a.category === selectedCategory);
  const bottomPad = isGlass ? safeInsets.bottom + 120 : safeInsets.bottom + 16;
  const chipR = Radius.tile;

  const handleLike = useCallback((articleId: string) => {
    if (Platform.OS !== 'web') Haptics.selectionAsync();
    toggleArticleLike(articleId);
  }, [toggleArticleLike]);

  const handleArticlePress = useCallback((article: Article) => {
    router.push(`/trainer/${article.trainerId}`);
  }, [router]);

  return (
    <GradientBackground>
    <SafeAreaView edges={['top']} style={styles.container}>
      <WeecoLabBanner />

      <View style={styles.filterBar}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filterScroll}>
          {ARTICLE_CATEGORIES.map((cat) => (
            <Pressable key={cat} style={[
              styles.filterChip,
              {
                backgroundColor: isDark ? colors.surface : '#DDE0E3',
                borderRadius: chipR,
                borderWidth: 1,
                borderColor: isDark ? 'rgba(255,255,255,0.06)' : 'rgba(200,204,209,0.40)',
                borderTopColor: isDark ? 'rgba(255,255,255,0.06)' : 'rgba(255,255,255,0.85)',
              },
              selectedCategory === cat && styles.filterChipActive,
            ]} onPress={() => setSelectedCategory(cat)}>
              <Text style={[styles.filterChipText, { color: colors.textSecondary }, selectedCategory === cat && styles.filterChipTextActive]}>{cat}</Text>
            </Pressable>
          ))}
        </ScrollView>
      </View>

      <FlatList
        data={filteredArticles}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <ArticleCard article={item} onLike={() => handleLike(item.id)} onPress={() => handleArticlePress(item)} colors={colors} shadows={shadows} isGlass={isGlass} />
        )}
        contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: bottomPad }}
        showsVerticalScrollIndicator={false}
        ItemSeparatorComponent={() => <View style={{ height: 16 }} />}
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <Ionicons name="document-text-outline" size={48} color={colors.textTertiary} />
            <Text style={[styles.emptyTitle, { color: colors.textPrimary }]}>{t('posts.noPost')}</Text>
          </View>
        }
      />
    </SafeAreaView>
    </GradientBackground>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  // The line below was causing the error due to an extra colon after `container`.
  // The property assignment expected error was pointing to this specific location.
  // Original: : { height: 48, marginBottom: 4 },
  // Corrected: filterBar: { height: 48, marginBottom: 4 }, // Assuming this was meant to be a `filterBar` style
  filterBar: { height: 48, marginBottom: 4 },
  filterScroll: { paddingHorizontal: 16, gap: 8, alignItems: 'center' },
  filterChip: { paddingHorizontal: 18, paddingVertical: 10, borderRadius: 22 },
  filterChipActive: { backgroundColor: '#86C540', borderColor: '#86C540', borderTopColor: '#86C540' },
  filterChipText: { fontSize: 13, fontWeight: '600' },
  filterChipTextActive: { color: '#FFFFFF' },
  articleCard: { borderRadius: Radius.card, overflow: 'hidden' },
  articleCover: { width: '100%', height: 180 },
  articleContent: { padding: 16 },
  articleMeta: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 },
  categoryBadge: { backgroundColor: theme.primary + '15', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 8 },
  categoryBadgeText: { fontSize: 11, fontWeight: '700', color: theme.primary },
  readTime: { fontSize: 12, fontWeight: '500' },
  articleTitle: { fontSize: 18, fontWeight: '700', lineHeight: 24, marginBottom: 6 },
  articleExcerpt: { fontSize: 14, lineHeight: 20, marginBottom: 14 },
  articleFooter: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  authorRow: { flexDirection: 'row', alignItems: 'center', gap: 8, flex: 1 },
  authorName: { fontSize: 13, fontWeight: '600' },
  publishedAt: { fontSize: 11 },
  engagementRow: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  engagementButton: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  engagementCount: { fontSize: 13, fontWeight: '600' },
  emptyState: { alignItems: 'center', paddingTop: 80, gap: 10 },
  emptyTitle: { fontSize: 18, fontWeight: '700' },
});
