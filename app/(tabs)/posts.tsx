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
import { theme } from '../../constants/theme';
import { useApp } from '../../contexts/AppContext';
import { useResponsive } from '../../hooks/useResponsive';
import { Article } from '../../services/mockArticles';
import { Avatar } from '../../components/ui/Avatar';

const ARTICLE_CATEGORIES = ['Tous', 'Leadership', 'Communication', 'Marketing digital', 'RH strategique', 'Agilite', 'Finance', 'Developpement personnel'];

function ArticleCard({ article, onLike, onPress }: { article: Article; onLike: () => void; onPress: () => void }) {
  return (
    <Pressable style={styles.articleCard} onPress={onPress}>
      <Image source={{ uri: article.coverImage }} style={styles.articleCover} contentFit="cover" transition={200} />
      <View style={styles.articleContent}>
        <View style={styles.articleMeta}>
          <View style={styles.categoryBadge}><Text style={styles.categoryBadgeText}>{article.category}</Text></View>
          <Text style={styles.readTime}>{article.readTime} min</Text>
        </View>
        <Text style={styles.articleTitle} numberOfLines={2}>{article.title}</Text>
        <Text style={styles.articleExcerpt} numberOfLines={2}>{article.excerpt}</Text>
        <View style={styles.articleFooter}>
          <View style={styles.authorRow}>
            <Avatar initial={article.trainerInitial} color={article.trainerAvatarColor} size={32} fontSize={13} name={article.trainerName} />
            <View>
              <Text style={styles.authorName}>{article.trainerName}</Text>
              <Text style={styles.publishedAt}>{article.publishedAt}</Text>
            </View>
          </View>
          <View style={styles.engagementRow}>
            <Pressable style={styles.engagementButton} onPress={onLike}>
              <Ionicons name={article.isLiked ? 'heart' : 'heart-outline'} size={18} color={article.isLiked ? theme.heartRed : theme.textTertiary} />
              <Text style={[styles.engagementCount, article.isLiked && { color: theme.heartRed }]}>{article.likes}</Text>
            </Pressable>
            <View style={styles.engagementButton}>
              <Ionicons name="chatbubble-outline" size={16} color={theme.textTertiary} />
              <Text style={styles.engagementCount}>{article.comments}</Text>
            </View>
          </View>
        </View>
      </View>
    </Pressable>
  );
}

export default function PostsScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { articles, toggleArticleLike } = useApp();
  const [selectedCategory, setSelectedCategory] = useState('Tous');
  const responsive = useResponsive();

  const filteredArticles = selectedCategory === 'Tous' ? articles : articles.filter(a => a.category === selectedCategory);

  const handleLike = useCallback((articleId: string) => {
    if (Platform.OS !== 'web') Haptics.selectionAsync();
    toggleArticleLike(articleId);
  }, [toggleArticleLike]);

  const handleArticlePress = useCallback((article: Article) => {
    router.push(`/trainer/${article.trainerId}`);
  }, [router]);

  return (
    <SafeAreaView edges={['top']} style={styles.container}>
      <View style={styles.header}>
        <Image source={require('../../assets/images/weeco-logo.jpeg')} style={styles.logoImage} contentFit="contain" />
        <Text style={styles.headerTitle}>Posts</Text>
      </View>

      <View style={styles.filterBar}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filterScroll}>
          {ARTICLE_CATEGORIES.map((cat) => (
            <Pressable key={cat} style={[styles.filterChip, selectedCategory === cat && styles.filterChipActive]} onPress={() => setSelectedCategory(cat)}>
              <Text style={[styles.filterChipText, selectedCategory === cat && styles.filterChipTextActive]}>{cat}</Text>
            </Pressable>
          ))}
        </ScrollView>
      </View>

      <FlatList
        data={filteredArticles}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <ArticleCard article={item} onLike={() => handleLike(item.id)} onPress={() => handleArticlePress(item)} />
        )}
        contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: insets.bottom + 16 }}
        showsVerticalScrollIndicator={false}
        ItemSeparatorComponent={() => <View style={{ height: 16 }} />}
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <Ionicons name="document-text-outline" size={48} color={theme.textTertiary} />
            <Text style={styles.emptyTitle}>Aucun post</Text>
          </View>
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: theme.background },
  header: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 20, paddingTop: 8, paddingBottom: 4, gap: 10 },
  logoImage: { width: 36, height: 36, borderRadius: 8 },
  headerTitle: { fontSize: 26, fontWeight: '800', color: theme.textPrimary },
  filterBar: { height: 48, marginBottom: 4 },
  filterScroll: { paddingHorizontal: 16, gap: 8, alignItems: 'center' },
  filterChip: { paddingHorizontal: 16, paddingVertical: 8, borderRadius: 20, backgroundColor: theme.surface, borderWidth: 1, borderColor: theme.border },
  filterChipActive: { backgroundColor: theme.primary, borderColor: theme.primary },
  filterChipText: { fontSize: 13, fontWeight: '600', color: theme.textSecondary },
  filterChipTextActive: { color: '#FFFFFF' },
  articleCard: { backgroundColor: theme.surface, borderRadius: 16, overflow: 'hidden', borderWidth: 1, borderColor: theme.border, ...theme.shadows.card },
  articleCover: { width: '100%', height: 180 },
  articleContent: { padding: 16 },
  articleMeta: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 },
  categoryBadge: { backgroundColor: theme.primaryLime + '20', paddingHorizontal: 10, paddingVertical: 4, borderRadius: 8 },
  categoryBadgeText: { fontSize: 11, fontWeight: '700', color: theme.primaryLime },
  readTime: { fontSize: 12, color: theme.textTertiary, fontWeight: '500' },
  articleTitle: { fontSize: 18, fontWeight: '700', color: theme.textPrimary, lineHeight: 24, marginBottom: 6 },
  articleExcerpt: { fontSize: 14, color: theme.textSecondary, lineHeight: 20, marginBottom: 14 },
  articleFooter: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  authorRow: { flexDirection: 'row', alignItems: 'center', gap: 8, flex: 1 },
  authorName: { fontSize: 13, fontWeight: '600', color: theme.textPrimary },
  publishedAt: { fontSize: 11, color: theme.textTertiary },
  engagementRow: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  engagementButton: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  engagementCount: { fontSize: 13, fontWeight: '600', color: theme.textTertiary },
  emptyState: { alignItems: 'center', paddingTop: 80, gap: 10 },
  emptyTitle: { fontSize: 18, fontWeight: '700', color: theme.textPrimary },
});
