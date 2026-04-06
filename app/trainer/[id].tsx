import React, { useState, useCallback, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  TextInput,
  Platform,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons, FontAwesome, MaterialIcons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import * as Haptics from 'expo-haptics';
import { LinearGradient } from 'expo-linear-gradient';
import { theme } from '../../constants/theme';
import { useApp } from '../../contexts/AppContext';
import { trainers } from '../../services/mockData';
import { getArticlesForTrainer } from '../../services/mockArticles';
import { Avatar } from '../../components/ui/Avatar';
import { WeecoLabBanner } from '../../components/ui/WeecoLabBanner';
import { GradientBackground } from '../../components/layout/GradientBackground';

const TABS = ['Profil', 'Articles', 'Avis'];

function StarRating({ rating, size = 16, interactive = false, onRate }: {
  rating: number; size?: number; interactive?: boolean; onRate?: (rating: number) => void;
}) {
  return (
    <View style={{ flexDirection: 'row', gap: 4 }}>
      {[1, 2, 3, 4, 5].map((star) => (
        <Pressable key={star} onPress={() => { if (interactive && onRate) { if (Platform.OS !== 'web') Haptics.selectionAsync(); onRate(star); } }} hitSlop={interactive ? 8 : 0}>
          <FontAwesome name={star <= rating ? 'star' : star - 0.5 <= rating ? 'star-half-o' : 'star-o'} size={size} color={theme.gold} />
        </Pressable>
      ))}
    </View>
  );
}

export default function TrainerDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { toggleArticleLike, addReview, getTrainerReviews } = useApp();

  const trainer = trainers.find(t => t.id === id);
  const trainerArticles = useMemo(() => id ? getArticlesForTrainer(id) : [], [id]);
  const trainerReviews = useMemo(() => id ? getTrainerReviews(id) : [], [id, getTrainerReviews]);

  const [activeTab, setActiveTab] = useState(0);
  const [newRating, setNewRating] = useState(0);
  const [newComment, setNewComment] = useState('');
  const [showReviewForm, setShowReviewForm] = useState(false);

  const handleSubmitReview = useCallback(() => {
    if (!id || newRating === 0 || !newComment.trim()) return;
    if (Platform.OS !== 'web') Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    addReview(id, newRating, newComment.trim());
    setNewRating(0);
    setNewComment('');
    setShowReviewForm(false);
  }, [id, newRating, newComment, addReview]);

  if (!trainer) {
    return (
      <GradientBackground>
      <SafeAreaView style={styles.container}>
        <View style={styles.notFound}>
          <Text style={styles.notFoundText}>Formateur introuvable</Text>
          <Pressable onPress={() => router.back()}>
            <Text style={{ color: theme.primary, fontWeight: '600' }}>Retour</Text>
          </Pressable>
        </View>
      </SafeAreaView>
      </GradientBackground>
    );
  }

  const avgRating = trainerReviews.length > 0
    ? (trainerReviews.reduce((sum, r) => sum + r.rating, 0) / trainerReviews.length).toFixed(1)
    : trainer.rating.toString();

  return (
    <GradientBackground>
    <SafeAreaView edges={['top']} style={styles.container}>
      <WeecoLabBanner />
      <View style={styles.header}>
        <Pressable style={styles.backButton} onPress={() => router.back()}>
          <Ionicons name="chevron-back" size={24} color={theme.textPrimary} />
        </Pressable>
        <Text style={styles.headerTitle} numberOfLines={1}>Profil Formateur</Text>
        <Pressable style={styles.shareButton}>
          <Ionicons name="share-outline" size={22} color={theme.textPrimary} />
        </Pressable>
      </View>

      <ScrollView style={{ flex: 1 }} contentContainerStyle={{ paddingBottom: insets.bottom + 24 }} showsVerticalScrollIndicator={false}>
        {/* Hero with Avatar */}
        <View style={styles.heroSection}>
          <Avatar initial={trainer.avatarInitial} color={trainer.avatarColor} size={120} fontSize={48} name={trainer.name} photoUrl={trainer.photoUrl} localAvatar={trainer.localAvatar} />
          <View style={styles.heroTags}>
            {trainer.categories.slice(0, 3).map((cat, i) => (
              <View key={i} style={styles.heroTag}><Text style={styles.heroTagText}>{cat}</Text></View>
            ))}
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

          <View style={styles.priceRow}>
            <Text style={styles.priceLabel}>Tarif journalier</Text>
            <Text style={styles.priceValue}>{trainer.dailyRate.toLocaleString('fr-FR')} {trainer.currency} /jour</Text>
          </View>
        </View>

        {/* Tabs */}
        <View style={styles.tabBar}>
          {TABS.map((tab, i) => (
            <Pressable key={tab} style={[styles.tabItem, activeTab === i && styles.tabItemActive]} onPress={() => setActiveTab(i)}>
              <Text style={[styles.tabText, activeTab === i && styles.tabTextActive]}>{tab}</Text>
            </Pressable>
          ))}
        </View>

        {/* Tab Content */}
        {activeTab === 0 && (
          <View style={styles.tabContent}>
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>A propos</Text>
              <Text style={styles.bioText}>{trainer.bio}</Text>
            </View>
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
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Langues</Text>
              <View style={styles.langRow}>
                {trainer.languages.map((lang, i) => (
                  <View key={i} style={styles.langChip}><Text style={styles.langChipText}>{lang}</Text></View>
                ))}
              </View>
            </View>
          </View>
        )}

        {activeTab === 1 && (
          <View style={styles.tabContent}>
            {trainerArticles.length === 0 ? (
              <View style={styles.emptyTab}>
                <Ionicons name="document-text-outline" size={40} color={theme.textTertiary} />
                <Text style={styles.emptyTabText}>Aucun article publie</Text>
              </View>
            ) : (
              trainerArticles.map((article) => (
                <Pressable key={article.id} style={styles.articleItem} onPress={() => { if (Platform.OS !== 'web') Haptics.selectionAsync(); toggleArticleLike(article.id); }}>
                  <View style={styles.articleInfo}>
                    <Text style={styles.articleTitle} numberOfLines={2}>{article.title}</Text>
                    <Text style={styles.articleMeta}>{article.readTime} min  {article.publishedAt}</Text>
                    <View style={styles.articleStats}>
                      <View style={styles.articleStatItem}>
                        <Ionicons name={article.isLiked ? 'heart' : 'heart-outline'} size={14} color={article.isLiked ? theme.heartRed : theme.textTertiary} />
                        <Text style={styles.articleStatText}>{article.likes}</Text>
                      </View>
                      <View style={styles.articleStatItem}>
                        <Ionicons name="chatbubble-outline" size={13} color={theme.textTertiary} />
                        <Text style={styles.articleStatText}>{article.comments}</Text>
                      </View>
                    </View>
                  </View>
                </Pressable>
              ))
            )}
          </View>
        )}

        {activeTab === 2 && (
          <View style={styles.tabContent}>
            <View style={styles.scoreSummary}>
              <View style={styles.scoreMain}>
                <Text style={styles.scoreValue}>{avgRating}</Text>
                <StarRating rating={parseFloat(avgRating)} size={18} />
                <Text style={styles.scoreCount}>{trainerReviews.length + trainer.reviewCount} avis</Text>
              </View>
            </View>

            {!showReviewForm ? (
              <Pressable style={styles.addReviewButton} onPress={() => setShowReviewForm(true)}>
                <MaterialIcons name="rate-review" size={20} color={theme.primary} />
                <Text style={styles.addReviewText}>Donner un avis</Text>
              </Pressable>
            ) : (
              <View style={styles.reviewForm}>
                <Text style={styles.reviewFormTitle}>Votre evaluation</Text>
                <StarRating rating={newRating} size={28} interactive onRate={setNewRating} />
                <TextInput
                  style={styles.reviewInput}
                  placeholder="Partagez votre experience..."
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
                  <Pressable style={[styles.submitButton, (newRating === 0 || !newComment.trim()) && styles.submitButtonDisabled]} onPress={handleSubmitReview}>
                    <Text style={styles.submitButtonText}>Publier</Text>
                  </Pressable>
                </View>
              </View>
            )}

            {trainerReviews.map((review) => (
              <View key={review.id} style={styles.reviewCard}>
                <View style={styles.reviewHeader}>
                  <View style={styles.reviewAvatar}><Text style={styles.reviewAvatarText}>{review.companyAvatar}</Text></View>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.reviewCompany}>{review.companyName}</Text>
                    <Text style={styles.reviewTraining}>{review.trainingTitle}</Text>
                  </View>
                  <Text style={styles.reviewDate}>{review.date}</Text>
                </View>
                <StarRating rating={review.rating} size={14} />
                <Text style={styles.reviewComment}>{review.comment}</Text>
              </View>
            ))}
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
    </GradientBackground>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  notFound: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: 12 },
  notFoundText: { fontSize: 16, color: theme.textSecondary },
  header: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 8, paddingVertical: 8, backgroundColor: theme.surface, borderBottomWidth: 1, borderBottomColor: theme.border },
  backButton: { width: 40, height: 40, alignItems: 'center', justifyContent: 'center' },
  headerTitle: { flex: 1, fontSize: 17, fontWeight: '600', color: theme.textPrimary, textAlign: 'center' },
  shareButton: { width: 40, height: 40, alignItems: 'center', justifyContent: 'center' },
  heroSection: { width: '100%', paddingVertical: 32, alignItems: 'center', justifyContent: 'center', backgroundColor: theme.surfaceTinted },
  heroTags: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 16, paddingHorizontal: 16 },
  heroTag: { backgroundColor: theme.primary + '15', paddingHorizontal: 10, paddingVertical: 5, borderRadius: 8, borderWidth: 1, borderColor: theme.primary + '25' },
  heroTagText: { fontSize: 11, fontWeight: '700', color: theme.primary },
  infoCard: { backgroundColor: theme.surface, marginHorizontal: 16, marginTop: -20, borderRadius: 20, padding: 20, borderWidth: 1, borderColor: theme.border, ...theme.shadows.cardElevated },
  infoHeader: { flexDirection: 'row', alignItems: 'flex-start', marginBottom: 12 },
  trainerName: { fontSize: 22, fontWeight: '700', color: theme.textPrimary },
  trainerSpecialty: { fontSize: 14, color: theme.primary, fontWeight: '600', marginTop: 2 },
  ratingBox: { flexDirection: 'row', alignItems: 'center', backgroundColor: theme.gold + '15', paddingHorizontal: 10, paddingVertical: 6, borderRadius: 10, gap: 4 },
  ratingValue: { fontSize: 16, fontWeight: '700', color: theme.gold },
  ratingCount: { fontSize: 12, color: theme.textSecondary },
  detailsRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 14 },
  detailChip: { flexDirection: 'row', alignItems: 'center', backgroundColor: theme.surfaceTinted, paddingHorizontal: 10, paddingVertical: 6, borderRadius: 8, gap: 4 },
  detailChipText: { fontSize: 12, fontWeight: '600', color: theme.textSecondary },
  priceRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', backgroundColor: theme.surfaceTinted, padding: 14, borderRadius: 12 },
  priceLabel: { fontSize: 13, fontWeight: '500', color: theme.textSecondary },
  priceValue: { fontSize: 17, fontWeight: '700', color: theme.primary },
  tabBar: { flexDirection: 'row', marginHorizontal: 16, marginTop: 20, backgroundColor: theme.surface, borderRadius: 14, padding: 4, borderWidth: 1, borderColor: theme.border },
  tabItem: { flex: 1, paddingVertical: 10, alignItems: 'center', borderRadius: 10 },
  tabItemActive: { backgroundColor: theme.primary },
  tabText: { fontSize: 14, fontWeight: '600', color: theme.textSecondary },
  tabTextActive: { color: '#FFFFFF' },
  tabContent: { paddingHorizontal: 16, paddingTop: 16 },
  section: { marginBottom: 20 },
  sectionTitle: { fontSize: 16, fontWeight: '700', color: theme.textPrimary, marginBottom: 10 },
  bioText: { fontSize: 15, lineHeight: 24, color: theme.textSecondary },
  certList: { gap: 8 },
  certItem: { flexDirection: 'row', alignItems: 'center', gap: 10, backgroundColor: theme.surface, padding: 12, borderRadius: 12, borderWidth: 1, borderColor: theme.border },
  certText: { fontSize: 14, fontWeight: '600', color: theme.textPrimary },
  langRow: { flexDirection: 'row', gap: 8 },
  langChip: { backgroundColor: theme.primary + '12', paddingHorizontal: 14, paddingVertical: 8, borderRadius: 10 },
  langChipText: { fontSize: 13, fontWeight: '600', color: theme.primary },
  articleItem: { backgroundColor: theme.surface, borderRadius: 14, padding: 16, marginBottom: 12, borderWidth: 1, borderColor: theme.border },
  articleInfo: { flex: 1 },
  articleTitle: { fontSize: 14, fontWeight: '700', color: theme.textPrimary, lineHeight: 19 },
  articleMeta: { fontSize: 11, color: theme.textTertiary, marginTop: 6 },
  articleStats: { flexDirection: 'row', gap: 14, marginTop: 6 },
  articleStatItem: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  articleStatText: { fontSize: 12, color: theme.textTertiary, fontWeight: '600' },
  scoreSummary: { backgroundColor: theme.surface, borderRadius: 16, padding: 20, marginBottom: 16, borderWidth: 1, borderColor: theme.border },
  scoreMain: { alignItems: 'center', justifyContent: 'center' },
  scoreValue: { fontSize: 40, fontWeight: '800', color: theme.gold },
  scoreCount: { fontSize: 12, color: theme.textSecondary, marginTop: 4 },
  addReviewButton: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', backgroundColor: theme.surface, padding: 16, borderRadius: 14, borderWidth: 1.5, borderColor: theme.primary, borderStyle: 'dashed', gap: 8, marginBottom: 16 },
  addReviewText: { fontSize: 15, fontWeight: '600', color: theme.primary },
  reviewForm: { backgroundColor: theme.surface, borderRadius: 16, padding: 20, marginBottom: 16, borderWidth: 1, borderColor: theme.border },
  reviewFormTitle: { fontSize: 16, fontWeight: '700', color: theme.textPrimary, marginBottom: 14 },
  reviewInput: { backgroundColor: theme.backgroundTertiary, borderRadius: 12, padding: 14, fontSize: 15, color: theme.textPrimary, minHeight: 100, maxHeight: 200, marginTop: 14, marginBottom: 14, ...(Platform.OS === 'web' ? { outlineStyle: 'none' } as any : {}) },
  reviewFormActions: { flexDirection: 'row', justifyContent: 'flex-end', gap: 10 },
  cancelButton: { paddingHorizontal: 20, paddingVertical: 10, borderRadius: 10 },
  cancelButtonText: { fontSize: 14, fontWeight: '600', color: theme.textSecondary },
  submitButton: { backgroundColor: theme.primary, paddingHorizontal: 24, paddingVertical: 10, borderRadius: 10 },
  submitButtonDisabled: { opacity: 0.4 },
  submitButtonText: { fontSize: 14, fontWeight: '700', color: '#FFFFFF' },
  reviewCard: { backgroundColor: theme.surface, borderRadius: 14, padding: 16, marginBottom: 12, borderWidth: 1, borderColor: theme.border },
  reviewHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 10, gap: 10 },
  reviewAvatar: { width: 40, height: 40, borderRadius: 12, backgroundColor: theme.primary + '12', alignItems: 'center', justifyContent: 'center' },
  reviewAvatarText: { fontSize: 14, fontWeight: '700', color: theme.primary },
  reviewCompany: { fontSize: 14, fontWeight: '600', color: theme.textPrimary },
  reviewTraining: { fontSize: 12, color: theme.textSecondary },
  reviewDate: { fontSize: 12, color: theme.textTertiary },
  reviewComment: { fontSize: 14, lineHeight: 21, color: theme.textSecondary, marginTop: 8 },
  emptyTab: { alignItems: 'center', paddingTop: 40, paddingBottom: 40, gap: 10 },
  emptyTabText: { fontSize: 15, color: theme.textSecondary },
});
