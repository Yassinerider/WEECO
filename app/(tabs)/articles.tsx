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
import { Ionicons, FontAwesome } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import * as Haptics from 'expo-haptics';
import { theme } from '../../constants/theme';
import { useApp } from '../../contexts/AppContext';
import { useResponsive } from '../../hooks/useResponsive';
import { Article } from '../../services/mockArticles';

const ARTICLE_CATEGORIES = ['Tous', 'Leadership', 'Communication', 'Marketing digital', 'RH stratégique', 'Agilité', 'Finance', 'Développement personnel'];

function ArticleCard({ article, onLike, onPress, isWide }: { article: Article; onLike: () => void; onPress: () => void; isWide?: boolean }) {
  if (isWide) {
    return (
      <Pressable style={styles.articleCardWide} onPress={onPress}>
        <Image
          source={{ uri: article.coverImage }}
          style={styles.articleCoverWide}
          contentFit="cover"
          transition={200}
        />
        <View style={styles.articleContentWide}>
          <View style={styles.articleMeta}>
            <View style={styles.categoryBadge}>
              <Text style={styles.categoryBadgeText}>{article.category}</Text>
            </View>
            <Text style={styles.readTime}>{article.readTime} min</Text>
          </View>
          <Text style={styles.articleTitle} numberOfLines={2}>{article.title}</Text>
          <Text style={styles.articleExcerpt} numberOfLines={3}>{article.excerpt}</Text>
          <View style={styles.articleFooter}>
            <Pressable style={styles.authorRow} onPress={onPress}>
              <Image source={{ uri: article.trainerPhoto }} style={styles.authorAvatar} contentFit="cover" />
              <View>
                <Text style={styles.authorName}>{article.trainerName}</Text>
                <Text style={styles.publishedAt}>{article.publishedAt}</Text>
              </View>
            </Pressable>
            <View style={styles.engagementRow}>
              <Pressable style={styles.engagementButton} onPress={onLike}>
                <Ionicons
                  name={article.isLiked ? 'heart' : 'heart-outline'}
                  size={18}
                  color={article.isLiked ? theme.heartRed : theme.textTertiary}
                />
                <Text style={[styles.engagementCount, article.isLiked && { color: theme.heartRed }]}>
                  {article.likes}
                </Text>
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

  return (
    <Pressable style={styles.articleCard} onPress={onPress}>
      <Image
        source={{ uri: article.coverImage }}
        style={styles.articleCover}
        contentFit="cover"
        transition={200}
      />
      <View style={styles.articleContent}>
        <View style={styles.articleMeta}>
          <View style={styles.categoryBadge}>
            <Text style={styles.categoryBadgeText}>{article.category}</Text>
          </View>
          <Text style={styles.readTime}>{article.readTime} min</Text>
        </View>

        <Text style={styles.articleTitle} numberOfLines={2}>{article.title}</Text>
        <Text style={styles.articleExcerpt} numberOfLines={2}>{article.excerpt}</Text>

        <View style={styles.articleFooter}>
          <Pressable style={styles.authorRow} onPress={onPress}>
            <Image source={{ uri: article.trainerPhoto }} style={styles.authorAvatar} contentFit="cover" />
            <View>
              <Text style={styles.authorName}>{article.trainerName}</Text>
              <Text style={styles.publishedAt}>{article.publishedAt}</Text>
            </View>
          </Pressable>
          <View style={styles.engagementRow}>
            <Pressable style={styles.engagementButton} onPress={onLike}>
              <Ionicons
                name={article.isLiked ? 'heart' : 'heart-outline'}
                size={18}
                color={article.isLiked ? theme.heartRed : theme.textTertiary}
              />
              <Text style={[styles.engagementCount, article.isLiked && { color: theme.heartRed }]}>
                {article.likes}
              </Text>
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

export default function ArticlesScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { articles, toggleArticleLike, subscriptionTier } = useApp();
  const [selectedCategory, setSelectedCategory] = useState('Tous');
  const responsive = useResponsive();

  const filteredArticles = selectedCategory === 'Tous'
    ? articles
    : articles.filter(a => a.category === selectedCategory);

  const handleLike = useCallback((articleId: string) => {
    if (Platform.OS !== 'web') Haptics.selectionAsync();
    toggleArticleLike(articleId);
  }, [toggleArticleLike]);

  const handleArticlePress = useCallback((article: Article) => {
    router.push(`/trainer/${article.trainerId}`);
  }, [router]);

  if (subscriptionTier === 'silver') {
    return (
      <SafeAreaView edges={['top']} style={styles.container}>
        <View style={[styles.header, { paddingHorizontal: responsive.horizontalPadding }]}>
          <Image source={require('../../assets/images/weeco-logo.jpeg')} style={styles.logoImage} contentFit="contain" />
          <Text style={styles.headerTitle}>Articles</Text>
        </View>
        <View style={styles.lockedContainer}>
          <View style={styles.lockedIcon}>
            <Ionicons name="lock-closed" size={48} color={theme.tierGold} />
          </View>
          <Text style={styles.lockedTitle}>Contenu Premium</Text>
          <Text style={styles.lockedSubtitle}>
            Passez au plan Gold ou Diamond pour accéder aux articles des formateurs
          </Text>
          <Pressable style={styles.upgradeButton} onPress={() => router.push('/subscription')}>
            <Ionicons name="diamond" size={18} color="#FFFFFF" />
            <Text style={styles.upgradeButtonText}>Voir les abonnements</Text>
          </Pressable>
        </View>
      </SafeAreaView>
    );
  }

  // Desktop/Tablet: grid layout
  if (responsive.isDesktop || responsive.isTablet) {
    const numColumns = responsive.isDesktop ? 3 : 2;
    return (
      <SafeAreaView edges={['top']} style={styles.container}>
        <View style={{ maxWidth: 960, width: '100%', alignSelf: 'center' }}>
          <View style={[styles.header, { paddingHorizontal: responsive.horizontalPadding }]}>
            <Image source={require('../../assets/images/weeco-logo.jpeg')} style={styles.logoImage} contentFit="contain" />
            <Text style={[styles.headerTitle, { fontSize: responsive.fontSize(26, 28, 30) }]}>Articles</Text>
            {responsive.isDesktop && (
              <Text style={styles.headerCount}>{filteredArticles.length} articles</Text>
            )}
          </View>

          <View style={[styles.filterBar, { marginBottom: 8 }]}>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={[styles.filterScroll, { paddingHorizontal: responsive.horizontalPadding }]}
            >
              {ARTICLE_CATEGORIES.map((cat) => (
                <Pressable
                  key={cat}
                  style={[styles.filterChip, selectedCategory === cat && styles.filterChipActive]}
                  onPress={() => setSelectedCategory(cat)}
                >
                  <Text style={[styles.filterChipText, selectedCategory === cat && styles.filterChipTextActive]}>
                    {cat}
                  </Text>
                </Pressable>
              ))}
            </ScrollView>
          </View>
        </View>

        <FlatList
          data={filteredArticles}
          keyExtractor={(item) => item.id}
          numColumns={numColumns}
          key={`articles-${numColumns}`}
          renderItem={({ item }) => (
            <View style={{ flex: 1, padding: 8, maxWidth: `${100 / numColumns}%` }}>
              <ArticleCard
                article={item}
                onLike={() => handleLike(item.id)}
                onPress={() => handleArticlePress(item)}
              />
            </View>
          )}
          contentContainerStyle={{
            paddingHorizontal: responsive.horizontalPadding - 8,
            paddingBottom: insets.bottom + 16,
            maxWidth: 960,
            width: '100%',
            alignSelf: 'center',
          }}
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={
            <View style={styles.emptyState}>
              <Ionicons name="document-text-outline" size={48} color={theme.textTertiary} />
              <Text style={styles.emptyTitle}>Aucun article</Text>
              <Text style={styles.emptySubtitle}>Aucun article dans cette catégorie</Text>
            </View>
          }
        />
      </SafeAreaView>
    );
  }

  // Mobile: single column
  return (
    <SafeAreaView edges={['top']} style={styles.container}>
      <View style={styles.header}>
        <Image source={require('../../assets/images/weeco-logo.jpeg')} style={styles.logoImage} contentFit="contain" />
        <Text style={styles.headerTitle}>Articles</Text>
      </View>

      <View style={styles.filterBar}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.filterScroll}
        >
          {ARTICLE_CATEGORIES.map((cat) => (
            <Pressable
              key={cat}
              style={[styles.filterChip, selectedCategory === cat && styles.filterChipActive]}
              onPress={() => setSelectedCategory(cat)}
            >
              <Text style={[styles.filterChipText, selectedCategory === cat && styles.filterChipTextActive]}>
                {cat}
              </Text>
            </Pressable>
          ))}
        </ScrollView>
      </View>

      <FlatList
        data={filteredArticles}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <ArticleCard
            article={item}
            onLike={() => handleLike(item.id)}
            onPress={() => handleArticlePress(item)}
          />
        )}
        contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: insets.bottom + 16 }}
        showsVerticalScrollIndicator={false}
        ItemSeparatorComponent={() => <View style={{ height: 16 }} />}
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <Ionicons name="document-text-outline" size={48} color={theme.textTertiary} />
            <Text style={styles.emptyTitle}>Aucun article</Text>
            <Text style={styles.emptySubtitle}>Aucun article dans cette catégorie</Text>
          </View>
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.backgroundSecondary,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 8,
    paddingBottom: 4,
    gap: 10,
  },
  headerCount: {
    marginLeft: 'auto',
    fontSize: 14,
    color: theme.textTertiary,
    fontWeight: '500',
  },
  logoImage: {
    width: 36,
    height: 36,
    borderRadius: 8,
  },
  headerTitle: {
    fontSize: 26,
    fontWeight: '800',
    color: theme.textPrimary,
  },
  filterBar: {
    height: 48,
    marginBottom: 4,
  },
  filterScroll: {
    paddingHorizontal: 16,
    gap: 8,
    alignItems: 'center',
  },
  filterChip: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: theme.surface,
    borderWidth: 1,
    borderColor: theme.border,
  },
  filterChipActive: {
    backgroundColor: theme.primary,
    borderColor: theme.primary,
  },
  filterChipText: {
    fontSize: 13,
    fontWeight: '600',
    color: theme.textSecondary,
  },
  filterChipTextActive: {
    color: '#FFFFFF',
  },
  articleCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    overflow: 'hidden',
    ...theme.shadows.card,
  },
  articleCover: {
    width: '100%',
    height: 180,
  },
  articleContent: {
    padding: 16,
  },
  // Wide card for tablet/desktop horizontal layout
  articleCardWide: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    overflow: 'hidden',
    flexDirection: 'row',
    ...theme.shadows.card,
  },
  articleCoverWide: {
    width: 200,
    height: '100%',
    minHeight: 200,
  },
  articleContentWide: {
    flex: 1,
    padding: 16,
    justifyContent: 'space-between',
  },
  articleMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  categoryBadge: {
    backgroundColor: theme.primaryLime + '25',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
  },
  categoryBadgeText: {
    fontSize: 11,
    fontWeight: '700',
    color: theme.primaryDark,
  },
  readTime: {
    fontSize: 12,
    color: theme.textTertiary,
    fontWeight: '500',
  },
  articleTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: theme.textPrimary,
    lineHeight: 24,
    marginBottom: 6,
  },
  articleExcerpt: {
    fontSize: 14,
    color: theme.textSecondary,
    lineHeight: 20,
    marginBottom: 14,
  },
  articleFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  authorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    flex: 1,
  },
  authorAvatar: {
    width: 32,
    height: 32,
    borderRadius: 16,
  },
  authorName: {
    fontSize: 13,
    fontWeight: '600',
    color: theme.textPrimary,
  },
  publishedAt: {
    fontSize: 11,
    color: theme.textTertiary,
  },
  engagementRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  engagementButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  engagementCount: {
    fontSize: 13,
    fontWeight: '600',
    color: theme.textTertiary,
  },
  lockedContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 40,
  },
  lockedIcon: {
    width: 88,
    height: 88,
    borderRadius: 44,
    backgroundColor: theme.tierGoldBg,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20,
  },
  lockedTitle: {
    fontSize: 22,
    fontWeight: '700',
    color: theme.textPrimary,
    marginBottom: 8,
  },
  lockedSubtitle: {
    fontSize: 15,
    color: theme.textSecondary,
    textAlign: 'center',
    lineHeight: 22,
    marginBottom: 24,
  },
  upgradeButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: theme.tierGold,
    borderRadius: 14,
    paddingVertical: 14,
    paddingHorizontal: 24,
    gap: 8,
  },
  upgradeButtonText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  emptyState: {
    alignItems: 'center',
    paddingTop: 80,
    gap: 10,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: theme.textPrimary,
  },
  emptySubtitle: {
    fontSize: 14,
    color: theme.textSecondary,
  },
});
