import React, { createContext, useContext, useState, useCallback, ReactNode, useRef } from 'react';
import { trainers as allTrainers, matches as initialMatches, Trainer, Match } from '../services/mockData';
import { articles as allArticles, Article, Review, reviews as allReviews } from '../services/mockArticles';
import { UserProfileProvider } from './UserProfileContext';
import { NotificationContext } from './NotificationContext';

export type SubscriptionTier = 'essential' | 'premium' | 'elite';

interface AppState {
  trainers: Trainer[];
  currentIndex: number;
  matches: Match[];
  passedIds: string[];
  shortlistedIds: string[];
  showMatch: boolean;
  lastMatchedTrainer: Trainer | null;
  selectedCategory: string;
  subscriptionTier: SubscriptionTier;
  articles: Article[];
  trainerRatings: Record<string, number>;
  points: number;
  monthlyPointsUsed: number;
}

interface AppContextType extends AppState {
  swipeRight: (trainer: Trainer) => void;
  swipeLeft: (trainerId: string) => void;
  superLike: (trainer: Trainer) => void;
  dismissMatch: () => void;
  setSelectedCategory: (category: string) => void;
  filteredTrainers: Trainer[];
  addMessage: (matchId: string, text: string) => void;
  setSubscriptionTier: (tier: SubscriptionTier) => void;
  toggleArticleLike: (articleId: string) => void;
  addReview: (trainerId: string, rating: number, comment: string) => void;
  getTrainerReviews: (trainerId: string) => Review[];
  addPoints: (amount: number) => void;
  usePoints: (amount: number) => boolean;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

// Subscription tier sorting priority: diamond first, platinum next, gold last
const TIER_ORDER: Record<string, number> = { diamond: 0, platinum: 1, gold: 2 };

export function AppProvider({ children }: { children: ReactNode }) {
  const notificationCtx = useContext(NotificationContext);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [matches, setMatches] = useState<Match[]>(initialMatches);
  const [passedIds, setPassedIds] = useState<string[]>([]);
  const [shortlistedIds, setShortlistedIds] = useState<string[]>([]);
  const [showMatch, setShowMatch] = useState(false);
  const [lastMatchedTrainer, setLastMatchedTrainer] = useState<Trainer | null>(null);
  const [selectedCategory, setSelectedCategory] = useState('Tous');
  const [swipedIds, setSwipedIds] = useState<string[]>(initialMatches.map(m => m.trainerId));
  const [subscriptionTier, setSubscriptionTier] = useState<SubscriptionTier>('premium');
  const [articles, setArticles] = useState<Article[]>(allArticles);
  const [trainerRatings, setTrainerRatings] = useState<Record<string, number>>({});
  const [customReviews, setCustomReviews] = useState<Review[]>([]);
  const [points, setPoints] = useState(350);
  const [monthlyPointsUsed, setMonthlyPointsUsed] = useState(0);

  const filteredTrainers = allTrainers
    .filter(t => {
      if (swipedIds.includes(t.id) || passedIds.includes(t.id)) return false;
      if (selectedCategory === 'Tous') return true;
      return t.categories.includes(selectedCategory);
    })
    .sort((a, b) => (TIER_ORDER[a.subscriptionTier] ?? 2) - (TIER_ORDER[b.subscriptionTier] ?? 2));

  const swipeRight = useCallback((trainer: Trainer) => {
    const isMatch = Math.random() > 0.3;
    setSwipedIds(prev => [...prev, trainer.id]);

    if (isMatch) {
      const newMatch: Match = {
        id: `m${Date.now()}`,
        trainerId: trainer.id,
        trainerName: trainer.name,
        trainerAvatarColor: trainer.avatarColor,
        trainerInitial: trainer.avatarInitial,
        trainerPhotoUrl: trainer.photoUrl,
        trainerLocalAvatar: trainer.localAvatar,
        trainerSpecialty: trainer.specialty,
        matchedAt: new Date().toISOString().split('T')[0],
        lastMessage: 'Nouveau match ! Commencez la conversation.',
        lastMessageAt: 'Maintenant',
        unreadCount: 0,
      };
      setMatches(prev => [newMatch, ...prev]);
      setLastMatchedTrainer(trainer);
      setShowMatch(true);
      // Push notification for new match
      notificationCtx?.notifyMatch(trainer.name);
    }
    setCurrentIndex(prev => prev + 1);
  }, [notificationCtx]);

  const swipeLeft = useCallback((trainerId: string) => {
    setPassedIds(prev => [...prev, trainerId]);
    setSwipedIds(prev => [...prev, trainerId]);
    setCurrentIndex(prev => prev + 1);
  }, [notificationCtx]);

  const superLike = useCallback((trainer: Trainer) => {
    setShortlistedIds(prev => [...prev, trainer.id]);
    setSwipedIds(prev => [...prev, trainer.id]);
    const newMatch: Match = {
      id: `m${Date.now()}`,
      trainerId: trainer.id,
      trainerName: trainer.name,
      trainerAvatarColor: trainer.avatarColor,
      trainerInitial: trainer.avatarInitial,
      trainerPhotoUrl: trainer.photoUrl,
      trainerLocalAvatar: trainer.localAvatar,
      trainerSpecialty: trainer.specialty,
      matchedAt: new Date().toISOString().split('T')[0],
      lastMessage: 'Super Like ! Ce formateur a ete shortliste.',
      lastMessageAt: 'Maintenant',
      unreadCount: 0,
    };
    setMatches(prev => [newMatch, ...prev]);
    setLastMatchedTrainer(trainer);
    setShowMatch(true);
    // Push notification for super like match
    notificationCtx?.notifyMatch(trainer.name);
    setCurrentIndex(prev => prev + 1);
  }, [notificationCtx]);

  const dismissMatch = useCallback(() => {
    setShowMatch(false);
    setLastMatchedTrainer(null);
  }, []);

  const addMessage = useCallback((matchId: string, text: string) => {
    setMatches(prev => prev.map(m =>
      m.id === matchId ? { ...m, lastMessage: text, lastMessageAt: 'Maintenant', unreadCount: 0 } : m
    ));
  }, []);

  const toggleArticleLike = useCallback((articleId: string) => {
    setArticles(prev => prev.map(a =>
      a.id === articleId
        ? { ...a, isLiked: !a.isLiked, likes: a.isLiked ? a.likes - 1 : a.likes + 1 }
        : a
    ));
  }, []);

  const addReview = useCallback((trainerId: string, rating: number, comment: string) => {
    const newReview: Review = {
      id: `review_${Date.now()}`,
      trainerId,
      companyName: 'Mon Entreprise',
      companyAvatar: 'ME',
      rating,
      comment,
      trainingTitle: 'Formation recente',
      date: 'Mar 2026',
      helpful: 0,
    };
    setCustomReviews(prev => [newReview, ...prev]);
    setTrainerRatings(prev => ({ ...prev, [trainerId]: rating }));
  }, []);

  const getTrainerReviews = useCallback((trainerId: string): Review[] => {
    const mockReviews = allReviews.filter(r => r.trainerId === trainerId);
    const custom = customReviews.filter(r => r.trainerId === trainerId);
    return [...custom, ...mockReviews];
  }, [customReviews]);

  const addPoints = useCallback((amount: number) => {
    setPoints(prev => prev + amount);
    setMonthlyPointsUsed(prev => prev + amount);
    notificationCtx?.notifyPoints(amount, 'Activite recompensee');
  }, [notificationCtx]);

  const usePoints = useCallback((amount: number): boolean => {
    if (points < amount) return false;
    setPoints(prev => prev - amount);
    return true;
  }, [points]);

  return (
    <UserProfileProvider>
      <AppContext.Provider value={{
        trainers: allTrainers,
        currentIndex,
        matches,
        passedIds,
        shortlistedIds,
        showMatch,
        lastMatchedTrainer,
        selectedCategory,
        subscriptionTier,
        articles,
        trainerRatings,
        points,
        monthlyPointsUsed,
        swipeRight,
        swipeLeft,
        superLike,
        dismissMatch,
        setSelectedCategory,
        filteredTrainers,
        addMessage,
        setSubscriptionTier,
        toggleArticleLike,
        addReview,
        getTrainerReviews,
        addPoints,
        usePoints,
      }}>
        {children}
      </AppContext.Provider>
    </UserProfileProvider>
  );
}

export function useApp() {
  const context = useContext(AppContext);
  if (!context) throw new Error('useApp must be used within AppProvider');
  return context;
}
