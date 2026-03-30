import React, { useState, useCallback, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  TextInput,
  FlatList,
  Dimensions,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { Image } from 'expo-image';
import { Ionicons, FontAwesome, MaterialIcons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import * as Haptics from 'expo-haptics';
import { theme } from '../../constants/theme';
import { useApp } from '../../contexts/AppContext';
import { trainers } from '../../services/mockData';
import { getArticlesForTrainer } from '../../services/mockArticles';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const TABS = ['Profil', 'Articles', 'Avis'];

function StarRating({ rating, size = 16, interactive = false, onRate }: {
  rating: number;
  size?: number;
  interactive?: boolean;
  onRate?: (rating: number) => void;
}) {
  return (
    <View style={{ flexDirection: 'row', gap: 4 }}>
      {[1, 2, 3, 4, 5].map((star) => (
        <Pressable
          key={star}
          onPress={() => {
            if (interactive && onRate) {
              Haptics.selectionAsync();
              onRate(star);
            }
          }}
          hitSlop={interactive ? 8 : 0}
        >
          <FontAwesome
            name={star <= rating ? 'star' : star - 0.5 <= rating ? 'star-half-o' : 'star-o'}
            size={size}
            color={theme.gold}
          />
        </Pressable>
      ))}
    </View>
  );
}

export default function TrainerDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { subscriptionTier, toggleArticleLike, articles, addReview, getTrainerReviews } = useApp();

  const trainer = trainers.find(t => t.id === id);
  const trainerArticles = useMemo(() => id ? getArticlesForTrainer(id) : [], [id]);
  const trainerReviews = useMemo(() => id ? getTrainerReviews(id) : [], [id, getTrainerReviews]);

  const [activeTab, setActiveTab] = useState(0);
  const [newRating, setNewRating] = useState(0);
  const [newComment, setNewComment] = useState('');
  const [showReviewForm, setShowReviewForm] = useState(false);

  const canSeeFullProfile = subscriptionTier === 'gold' || subscriptionTier === 'diamond';
  const canComment = canSeeFullProfile;
  const canSeeExclusive = subscriptionTier === 'diamond';

  const handleSubmitReview = useCallback(() => {
    if (!id || newRating === 0 || !newComment.trim()) return;
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    addReview(id, newRating, newComment.trim());
    setNewRating(0);
    setNewComment('');
    setShowReviewForm(false);
  }, [id, newRating, newComment, addReview]);

  if (!trainer) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.notFound}>
          <Text style={styles.notFoundText}>Formateur introuvable</Text>
          <Pressable onPress={() => router.back()}>
            <Text style={{ color: theme.primary, fontWeight: '600' }}>Retour</Text>
          </Pressable>
        </View>
      </SafeAreaView>
    );
  }

  const avgRating = trainerReviews.length > 0
    ? (trainerReviews.reduce((sum, r) => sum + r.rating, 0) / trainerReviews.length).toFixed(1)
    : trainer.rating.toString();

  return (
    <SafeAreaView edges={['top']} style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <Pressable style={styles.backButton} onPress={() => router.back()}>
          <Ionicons name="chevron-back" size={24} color={theme.textPrimary} />
        </Pressable>
        <Text style={styles.headerTitle} numberOfLines={1}>Profil Formateur</Text>
        <Pressable style={styles.shareButton}>
          <Ionicons name="share-outline" size={22} color={theme.textPrimary} />
        </Pressable>
      </View>

      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{ paddingBottom: insets.bottom + 24 }}
        showsVerticalScrollIndicator={false}
      >
        {/* Hero */}
        <View style={styles.heroSection}>
          <Image source={{ uri: trainer.photoUrl }} style={styles.heroImage} contentFit="cover" transition={300} />
          <View style={styles.heroOverlay} />
          <View style={styles.heroContent}>
            <View style={styles.heroTags}>
              {trainer.categories.slice(0, 3).map((cat, i) => (
                <View key={i} style={styles.heroTag}>
                  <Text style={styles.heroTagText}>{cat}</Text>
                </View>
              ))}
            </View>
          </View>
        </View>

        {/* Info Card */}
        <View style={styles.infoCard}>
          <View style={styles.infoHeader}>
            <View style={{ flex: 1 }}>
              <Text style={styles.trainerName}>{trainer.name}</Text>
              <Text style={styles.trainerSpecialty}>{trainer.specialty}</Text>
            </View>
            <View style={styles.ratingBox}>
              <FontAwesome name="star" size={16} color={theme.gold} />
              <Text style={styles.ratingValue}>{avgRating}</Text>
              <Text style={styles.ratingCount}>({trainerReviews.length + trainer.reviewCount})</Text>
            </View>
          </View>

          <View style={styles.detailsRow}>
            <View style={styles.detailChip}>
              <Ionicons name="location-outline" size={14} color={theme.primary} />
              <Text style={styles.detailChipText}>{trainer.location}</Text>
            </View>
            <View style={styles.detailChip}>
              <Ionicons name="briefcase-outline" size={14} color={theme.primary} />
              <Text style={styles.detailChipText}>{trainer.experience} ans</Text>
            </View>
            <View style={styles.detailChip}>
              <Ionicons name="language-outline" size={14} color={theme.primary} />
              <Text style={styles.detailChipText}>{trainer.languages.slice(0, 2).join(', ')}</Text>
            </View>
          </View>

          {canSeeFullProfile ? (
            <View style={styles.priceRow}>
              <Text style={styles.priceLabel}>Tarif journalier</Text>
              <Text style={styles.priceValue}>{trainer.dailyRate.toLocaleString('fr-FR')} {trainer.currency} /jour</Text>
            </View>
          ) : (
            <Pressable style={styles.lockedRow} onPress={() => router.push('/subscription')}>
              <Ionicons name="lock-closed" size={14} color={theme.tierGold} />
              <Text style={styles.lockedRowText}>Tarif visible avec Gold ou Diamond</Text>
              <Ionicons name="chevron-forward" size={14} color={theme.tierGold} />
            </Pressable>
          )}
        </View>

        {/* Tabs */}
        <View style={styles.tabBar}>
          {TABS.map((tab, i) => (
            <Pressable
              key={tab}
              style={[styles.tabItem, activeTab === i && styles.tabItemActive]}
              onPress={() => setActiveTab(i)}
            >
              <Text style={[styles.tabText, activeTab === i && styles.tabTextActive]}>{tab}</Text>
            </Pressable>
          ))}
        </View>

        {/* Tab Content */}
        {activeTab === 0 && (
          <View style={styles.tabContent}>
            {/* Bio */}
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>À propos</Text>
              <Text style={styles.bioText}>{trainer.bio}</Text>
            </View>

            {/* Certifications */}
            {canSeeFullProfile ? (
              <View style={styles.section}>
                <Text style={styles.sectionTitle}>Certifications</Text>
                <View style={styles.certList}>
                  {trainer.certifications.map((cert, i) => (
                    <View key={i} style={styles.certItem}>
                      <Ionicons name="ribbon" size={16} color={theme.primary} />
                      <Text style={styles.certText}>{cert}</Text>
                    </View>
                  ))}
                </View>
              </View>
            ) : (
              <Pressable style={styles.lockedSection} onPress={() => router.push('/subscription')}>
                <Ionicons name="lock-closed" size={20} color={theme.tierGold} />
                <Text style={styles.lockedSectionText}>Certifications visibles avec Gold+</Text>
              </Pressable>
            )}

            {/* Languages */}
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Langues</Text>
              <View style={styles.langRow}>
                {trainer.languages.map((lang, i) => (
                  <View key={i} style={styles.langChip}>
                    <Text style={styles.langChipText}>{lang}</Text>
                  </View>
                ))}
              </View>
            </View>
          </View>
        )}

        {activeTab === 1 && (
          <View style={styles.tabContent}>
            {!canSeeFullProfile ? (
              <Pressable style={styles.lockedSection} onPress={() => router.push('/subscription')}>
                <Ionicons name="lock-closed" size={20} color={theme.tierGold} />
                <Text style={styles.lockedSectionText}>Articles visibles avec Gold+</Text>
              </Pressable>
            ) : trainerArticles.length === 0 ? (
              <View style={styles.emptyTab}>
                <Ionicons name="document-text-outline" size={40} color={theme.textTertiary} />
                <Text style={styles.emptyTabText}>Aucun article publié</Text>
              </View>
            ) : (
              trainerArticles.map((article) => (
                <View key={article.id} style={styles.articleItem}>
                  <Image source={{ uri: article.coverImage }} style={styles.articleThumb} contentFit="cover" />
                  <View style={styles.articleInfo}>
                    <Text style={styles.articleTitle} numberOfLines={2}>{article.title}</Text>
                    <Text style={styles.articleMeta}>{article.readTime} min  {article.publishedAt}</Text>
                    <View style={styles.articleStats}>
                      <Pressable
                        style={styles.articleStatItem}
                        onPress={() => { Haptics.selectionAsync(); toggleArticleLike(article.id); }}
                      >
                        <Ionicons
                          name={article.isLiked ? 'heart' : 'heart-outline'}
                          size={14}
                          color={article.isLiked ? theme.heartRed : theme.textTertiary}
                        />
                        <Text style={styles.articleStatText}>{article.likes}</Text>
                      </Pressable>
                      <View style={styles.articleStatItem}>
                        <Ionicons name="chatbubble-outline" size={13} color={theme.textTertiary} />
                        <Text style={styles.articleStatText}>{article.comments}</Text>
                      </View>
                    </View>
                  </View>
                </View>
              ))
            )}
          </View>
        )}

        {activeTab === 2 && (
          <View style={styles.tabContent}>
            {/* Score summary */}
            <View style={styles.scoreSummary}>
              <View style={styles.scoreMain}>
                <Text style={styles.scoreValue}>{avgRating}</Text>
                <StarRating rating={parseFloat(avgRating)} size={18} />
                <Text style={styles.scoreCount}>{trainerReviews.length + trainer.reviewCount} avis</Text>
              </View>
              <View style={styles.scoreBreakdown}>
                {[5, 4, 3, 2, 1].map((star) => {
                  const count = trainerReviews.filter(r => r.rating === star).length;
                  const total = trainerReviews.length || 1;
                  return (
                    <View key={star} style={styles.scoreBar}>
                      <Text style={styles.scoreBarLabel}>{star}</Text>
                      <FontAwesome name="star" size={10} color={theme.gold} />
                      <View style={styles.scoreBarTrack}>
                        <View style={[styles.scoreBarFill, { width: `${(count / total) * 100}%` }]} />
                      </View>
                    </View>
                  );
                })}
              </View>
            </View>

            {/* Add Review */}
            {canComment ? (
              !showReviewForm ? (
                <Pressable style={styles.addReviewButton} onPress={() => setShowReviewForm(true)}>
                  <MaterialIcons name="rate-review" size={20} color={theme.primary} />
                  <Text style={styles.addReviewText}>Donner une note et un commentaire</Text>
                </Pressable>
              ) : (
                <View style={styles.reviewForm}>
                  <Text style={styles.reviewFormTitle}>Votre évaluation</Text>
                  <View style={styles.reviewFormRating}>
                    <StarRating rating={newRating} size={28} interactive onRate={setNewRating} />
                    <Text style={styles.reviewFormRatingLabel}>
                      {newRating === 0 ? 'Touchez pour noter' : `${newRating}/5`}
                    </Text>
                  </View>
                  <TextInput
                    style={styles.reviewInput}
                    placeholder="Partagez votre expérience avec ce formateur..."
                    placeholderTextColor={theme.textTertiary}
                    value={newComment}
                    onChangeText={setNewComment}
                    multiline
                    maxLength={500}
                    textAlignVertical="top"
                  />
                  <View style={styles.reviewFormActions}>
                    <Pressable style={styles.cancelButton} onPress={() => { setShowReviewForm(false); setNewRating(0); setNewComment(''); }}>
                      <Text style={styles.cancelButtonText}>Annuler</Text>
                    </Pressable>
                    <Pressable
                      style={[styles.submitButton, (newRating === 0 || !newComment.trim()) && styles.submitButtonDisabled]}
                      onPress={handleSubmitReview}
                    >
                      <Text style={styles.submitButtonText}>Publier</Text>
                    </Pressable>
                  </View>
                </View>
              )
            ) : (
              <Pressable style={styles.lockedSection} onPress={() => router.push('/subscription')}>
                <Ionicons name="lock-closed" size={20} color={theme.tierGold} />
                <Text style={styles.lockedSectionText}>Commentaires et scoring avec Gold+</Text>
              </Pressable>
            )}

            {/* Reviews List */}
            {trainerReviews.map((review) => (
              <View key={review.id} style={styles.reviewCard}>
                <View style={styles.reviewHeader}>
                  <View style={styles.reviewAvatar}>
                    <Text style={styles.reviewAvatarText}>{review.companyAvatar}</Text>
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.reviewCompany}>{review.companyName}</Text>
                    <Text style={styles.reviewTraining}>{review.trainingTitle}</Text>
                  </View>
                  <Text style={styles.reviewDate}>{review.date}</Text>
                </View>
                <StarRating rating={review.rating} size={14} />
                <Text style={styles.reviewComment}>{review.comment}</Text>
                <View style={styles.reviewFooter}>
                  <Pressable style={styles.helpfulButton}>
                    <Ionicons name="thumbs-up-outline" size={14} color={theme.textTertiary} />
                    <Text style={styles.helpfulText}>Utile ({review.helpful})</Text>
                  </Pressable>
                </View>
              </View>
            ))}

            {trainerReviews.length === 0 && (
              <View style={styles.emptyTab}>
                <Ionicons name="chatbubble-ellipses-outline" size={40} color={theme.textTertiary} />
                <Text style={styles.emptyTabText}>Aucun avis pour le moment</Text>
              </View>
            )}
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.backgroundSecondary,
  },
  notFound: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
  },
  notFoundText: {
    fontSize: 16,
    color: theme.textSecondary,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 8,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: theme.border,
  },
  backButton: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    flex: 1,
    fontSize: 17,
    fontWeight: '600',
    color: theme.textPrimary,
    textAlign: 'center',
  },
  shareButton: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  heroSection: {
    width: '100%',
    height: 280,
    position: 'relative',
  },
  heroImage: {
    width: '100%',
    height: '100%',
  },
  heroOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.25)',
  },
  heroContent: {
    position: 'absolute',
    bottom: 16,
    left: 16,
    right: 16,
  },
  heroTags: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
  },
  heroTag: {
    backgroundColor: 'rgba(255,255,255,0.9)',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
  },
  heroTagText: {
    fontSize: 11,
    fontWeight: '700',
    color: theme.textPrimary,
  },
  infoCard: {
    backgroundColor: '#FFFFFF',
    marginHorizontal: 16,
    marginTop: -32,
    borderRadius: 20,
    padding: 20,
    ...theme.shadows.cardElevated,
  },
  infoHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 12,
  },
  trainerName: {
    fontSize: 22,
    fontWeight: '700',
    color: theme.textPrimary,
  },
  trainerSpecialty: {
    fontSize: 14,
    color: theme.primary,
    fontWeight: '600',
    marginTop: 2,
  },
  ratingBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: theme.backgroundTertiary,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 10,
    gap: 4,
  },
  ratingValue: {
    fontSize: 16,
    fontWeight: '700',
    color: theme.textPrimary,
  },
  ratingCount: {
    fontSize: 12,
    color: theme.textSecondary,
  },
  detailsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 14,
  },
  detailChip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: theme.backgroundSecondary,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
    gap: 4,
  },
  detailChipText: {
    fontSize: 12,
    fontWeight: '600',
    color: theme.textSecondary,
  },
  priceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: theme.backgroundTertiary,
    padding: 14,
    borderRadius: 12,
  },
  priceLabel: {
    fontSize: 13,
    fontWeight: '500',
    color: theme.textSecondary,
  },
  priceValue: {
    fontSize: 17,
    fontWeight: '700',
    color: theme.primaryDark,
  },
  lockedRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: theme.tierGoldBg,
    padding: 14,
    borderRadius: 12,
    gap: 8,
  },
  lockedRowText: {
    flex: 1,
    fontSize: 13,
    fontWeight: '600',
    color: theme.tierGold,
  },
  tabBar: {
    flexDirection: 'row',
    marginHorizontal: 16,
    marginTop: 20,
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 4,
    ...theme.shadows.card,
  },
  tabItem: {
    flex: 1,
    paddingVertical: 10,
    alignItems: 'center',
    borderRadius: 10,
  },
  tabItemActive: {
    backgroundColor: theme.primary,
  },
  tabText: {
    fontSize: 14,
    fontWeight: '600',
    color: theme.textSecondary,
  },
  tabTextActive: {
    color: '#FFFFFF',
  },
  tabContent: {
    paddingHorizontal: 16,
    paddingTop: 16,
  },
  section: {
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: theme.textPrimary,
    marginBottom: 10,
  },
  bioText: {
    fontSize: 15,
    lineHeight: 24,
    color: theme.textSecondary,
  },
  certList: {
    gap: 8,
  },
  certItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: '#FFFFFF',
    padding: 12,
    borderRadius: 12,
    ...theme.shadows.card,
  },
  certText: {
    fontSize: 14,
    fontWeight: '600',
    color: theme.textPrimary,
  },
  langRow: {
    flexDirection: 'row',
    gap: 8,
  },
  langChip: {
    backgroundColor: theme.primary + '15',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 10,
  },
  langChipText: {
    fontSize: 13,
    fontWeight: '600',
    color: theme.primaryDark,
  },
  lockedSection: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: theme.tierGoldBg,
    padding: 20,
    borderRadius: 14,
    gap: 10,
    marginBottom: 16,
  },
  lockedSectionText: {
    fontSize: 14,
    fontWeight: '600',
    color: theme.tierGold,
  },
  articleItem: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    overflow: 'hidden',
    marginBottom: 12,
    ...theme.shadows.card,
  },
  articleThumb: {
    width: 100,
    height: 100,
  },
  articleInfo: {
    flex: 1,
    padding: 12,
    justifyContent: 'space-between',
  },
  articleTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: theme.textPrimary,
    lineHeight: 19,
  },
  articleMeta: {
    fontSize: 11,
    color: theme.textTertiary,
    marginTop: 4,
  },
  articleStats: {
    flexDirection: 'row',
    gap: 14,
    marginTop: 4,
  },
  articleStatItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  articleStatText: {
    fontSize: 12,
    color: theme.textTertiary,
    fontWeight: '600',
  },
  scoreSummary: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 20,
    marginBottom: 16,
    ...theme.shadows.card,
  },
  scoreMain: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingRight: 20,
    borderRightWidth: 1,
    borderRightColor: theme.borderLight,
    minWidth: 100,
  },
  scoreValue: {
    fontSize: 40,
    fontWeight: '800',
    color: theme.textPrimary,
  },
  scoreCount: {
    fontSize: 12,
    color: theme.textSecondary,
    marginTop: 4,
  },
  scoreBreakdown: {
    flex: 1,
    paddingLeft: 16,
    justifyContent: 'center',
    gap: 4,
  },
  scoreBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  scoreBarLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: theme.textSecondary,
    width: 12,
    textAlign: 'center',
  },
  scoreBarTrack: {
    flex: 1,
    height: 6,
    backgroundColor: theme.borderLight,
    borderRadius: 3,
    overflow: 'hidden',
  },
  scoreBarFill: {
    height: '100%',
    backgroundColor: theme.gold,
    borderRadius: 3,
  },
  addReviewButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFFFFF',
    padding: 16,
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: theme.primary,
    borderStyle: 'dashed',
    gap: 8,
    marginBottom: 16,
  },
  addReviewText: {
    fontSize: 15,
    fontWeight: '600',
    color: theme.primary,
  },
  reviewForm: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 20,
    marginBottom: 16,
    ...theme.shadows.card,
  },
  reviewFormTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: theme.textPrimary,
    marginBottom: 14,
  },
  reviewFormRating: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 14,
  },
  reviewFormRatingLabel: {
    fontSize: 14,
    color: theme.textSecondary,
    fontWeight: '500',
  },
  reviewInput: {
    backgroundColor: theme.backgroundSecondary,
    borderRadius: 12,
    padding: 14,
    fontSize: 15,
    color: theme.textPrimary,
    minHeight: 100,
    maxHeight: 200,
    marginBottom: 14,
  },
  reviewFormActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 10,
  },
  cancelButton: {
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 10,
  },
  cancelButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: theme.textSecondary,
  },
  submitButton: {
    backgroundColor: theme.primary,
    paddingHorizontal: 24,
    paddingVertical: 10,
    borderRadius: 10,
  },
  submitButtonDisabled: {
    opacity: 0.4,
  },
  submitButtonText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  reviewCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 16,
    marginBottom: 12,
    ...theme.shadows.card,
  },
  reviewHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
    gap: 10,
  },
  reviewAvatar: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: theme.primary + '15',
    alignItems: 'center',
    justifyContent: 'center',
  },
  reviewAvatarText: {
    fontSize: 14,
    fontWeight: '700',
    color: theme.primary,
  },
  reviewCompany: {
    fontSize: 14,
    fontWeight: '600',
    color: theme.textPrimary,
  },
  reviewTraining: {
    fontSize: 12,
    color: theme.textSecondary,
  },
  reviewDate: {
    fontSize: 12,
    color: theme.textTertiary,
  },
  reviewComment: {
    fontSize: 14,
    lineHeight: 21,
    color: theme.textSecondary,
    marginTop: 8,
  },
  reviewFooter: {
    flexDirection: 'row',
    marginTop: 10,
  },
  helpfulButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  helpfulText: {
    fontSize: 12,
    color: theme.textTertiary,
    fontWeight: '500',
  },
  emptyTab: {
    alignItems: 'center',
    paddingTop: 40,
    paddingBottom: 40,
    gap: 10,
  },
  emptyTabText: {
    fontSize: 15,
    color: theme.textSecondary,
  },
});
