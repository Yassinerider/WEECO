export interface Article {
  id: string;
  trainerId: string;
  trainerName: string;
  trainerPhoto: string;
  trainerSpecialty: string;
  title: string;
  excerpt: string;
  content: string;
  coverImage: string;
  category: string;
  readTime: number;
  likes: number;
  comments: number;
  publishedAt: string;
  isLiked: boolean;
}

export interface Review {
  id: string;
  trainerId: string;
  companyName: string;
  companyAvatar: string;
  rating: number;
  comment: string;
  trainingTitle: string;
  date: string;
  helpful: number;
}

export const articles: Article[] = [
  {
    id: 'a1',
    trainerId: '1',
    trainerName: 'Karim Bennani',
    trainerPhoto: 'https://images.unsplash.com/photo-1560250097-0b93528c311a?w=200&h=200&fit=crop',
    trainerSpecialty: 'Leadership & Management',
    title: '5 Stratégies de Leadership pour 2026',
    excerpt: 'Découvrez les nouvelles approches du leadership transformationnel qui redéfinissent le management en entreprise au Maroc.',
    content: 'Le leadership en 2026 exige une approche radicalement différente. Les managers doivent maintenant conjuguer vision stratégique, intelligence émotionnelle et agilité digitale pour inspirer leurs équipes...',
    coverImage: 'https://images.unsplash.com/photo-1552664730-d307ca884978?w=800&h=500&fit=crop',
    category: 'Leadership',
    readTime: 7,
    likes: 124,
    comments: 18,
    publishedAt: 'Il y a 2h',
    isLiked: false,
  },
  {
    id: 'a2',
    trainerId: '2',
    trainerName: 'Salma El Fassi',
    trainerPhoto: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=200&h=200&fit=crop',
    trainerSpecialty: 'Communication & CNV',
    title: 'La Communication Non Violente en Milieu Professionnel',
    excerpt: 'Comment la CNV transforme les relations professionnelles et réduit les conflits de 60% en entreprise.',
    content: 'La Communication Non Violente (CNV) est bien plus qu une simple technique de communication. C est une philosophie relationnelle qui transforme profondément les dynamiques d equipe...',
    coverImage: 'https://images.unsplash.com/photo-1515187029135-18ee286d815b?w=800&h=500&fit=crop',
    category: 'Communication',
    readTime: 5,
    likes: 89,
    comments: 12,
    publishedAt: 'Il y a 5h',
    isLiked: true,
  },
  {
    id: 'a3',
    trainerId: '4',
    trainerName: 'Nadia Chraibi',
    trainerPhoto: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?w=200&h=200&fit=crop',
    trainerSpecialty: 'Marketing Digital',
    title: 'IA et Marketing Digital: Le Guide Complet 2026',
    excerpt: 'L intelligence artificielle révolutionne le marketing digital. Voici comment en tirer profit pour votre entreprise.',
    content: 'L intelligence artificielle n est plus un concept futuriste pour le marketing digital. En 2026, les entreprises marocaines qui l adoptent voient leur ROI augmenter de 300%...',
    coverImage: 'https://images.unsplash.com/photo-1460925895917-afdab827c52f?w=800&h=500&fit=crop',
    category: 'Marketing digital',
    readTime: 10,
    likes: 203,
    comments: 34,
    publishedAt: 'Il y a 1j',
    isLiked: false,
  },
  {
    id: 'a4',
    trainerId: '3',
    trainerName: 'Youssef Amrani',
    trainerPhoto: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=200&h=200&fit=crop',
    trainerSpecialty: 'RH & Transformation',
    title: 'Transformation RH: Les 3 Piliers du Succès',
    excerpt: 'La transformation RH ne se limite pas aux outils digitaux. Découvrez les 3 piliers essentiels pour une transition réussie.',
    content: 'La transformation RH est un voyage, pas une destination. Mes 10 ans d accompagnement des entreprises marocaines m ont permis d identifier 3 piliers incontournables...',
    coverImage: 'https://images.unsplash.com/photo-1521791136064-7986c2920216?w=800&h=500&fit=crop',
    category: 'RH stratégique',
    readTime: 8,
    likes: 156,
    comments: 22,
    publishedAt: 'Il y a 2j',
    isLiked: false,
  },
  {
    id: 'a5',
    trainerId: '5',
    trainerName: 'Omar Tazi',
    trainerPhoto: 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=200&h=200&fit=crop',
    trainerSpecialty: 'Agile & Gestion de Projet',
    title: 'Scrum vs Kanban: Quel Framework Choisir?',
    excerpt: 'Une analyse comparative pratique pour choisir le bon framework agile selon le contexte de votre entreprise.',
    content: 'Le choix entre Scrum et Kanban dépend de nombreux facteurs. Après avoir accompagné +50 équipes dans leur transformation agile, voici mon guide décisionnel...',
    coverImage: 'https://images.unsplash.com/photo-1531403009284-440f080d1e12?w=800&h=500&fit=crop',
    category: 'Agilité',
    readTime: 6,
    likes: 98,
    comments: 15,
    publishedAt: 'Il y a 3j',
    isLiked: false,
  },
  {
    id: 'a6',
    trainerId: '14',
    trainerName: 'Imane Belhaj',
    trainerPhoto: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=200&h=200&fit=crop',
    trainerSpecialty: 'Intelligence Émotionnelle',
    title: 'Prévenir le Burnout: Signaux et Solutions',
    excerpt: 'Un guide pratique pour identifier les signaux d alerte du burnout et mettre en place des mesures préventives efficaces.',
    content: 'Le burnout touche 30% des cadres marocains. En tant que psychologue organisationnelle, je partage les signaux d alerte souvent ignorés et les stratégies de prévention...',
    coverImage: 'https://images.unsplash.com/photo-1499209974431-9dddcece7f88?w=800&h=500&fit=crop',
    category: 'Développement personnel',
    readTime: 9,
    likes: 178,
    comments: 28,
    publishedAt: 'Il y a 4j',
    isLiked: true,
  },
  {
    id: 'a7',
    trainerId: '9',
    trainerName: 'Amine Kettani',
    trainerPhoto: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=200&h=200&fit=crop',
    trainerSpecialty: 'Transformation Digitale',
    title: 'Cloud Computing au Maroc: État des Lieux',
    excerpt: 'Analyse du marché cloud marocain et recommandations stratégiques pour les entreprises en transition.',
    content: 'Le marché cloud marocain connaît une croissance exponentielle. En 2026, les investissements cloud des entreprises marocaines ont doublé par rapport à 2024...',
    coverImage: 'https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=800&h=500&fit=crop',
    category: 'Transformation digitale',
    readTime: 12,
    likes: 67,
    comments: 9,
    publishedAt: 'Il y a 5j',
    isLiked: false,
  },
  {
    id: 'a8',
    trainerId: '6',
    trainerName: 'Fatima Zahra Alaoui',
    trainerPhoto: 'https://images.unsplash.com/photo-1594744803329-e58b31de8bf5?w=200&h=200&fit=crop',
    trainerSpecialty: 'Finance d Entreprise',
    title: 'Budget Prévisionnel: Erreurs à Éviter en PME',
    excerpt: 'Les 7 erreurs les plus fréquentes dans l élaboration du budget prévisionnel des PME marocaines.',
    content: 'L élaboration du budget prévisionnel est un exercice crucial mais souvent mal maîtrisé par les PME. Voici les 7 erreurs les plus courantes que je rencontre...',
    coverImage: 'https://images.unsplash.com/photo-1554224155-6726b3ff858f?w=800&h=500&fit=crop',
    category: 'Finance',
    readTime: 7,
    likes: 134,
    comments: 19,
    publishedAt: 'Il y a 1 sem.',
    isLiked: false,
  },
];

export const reviews: Review[] = [
  {
    id: 'r1',
    trainerId: '1',
    companyName: 'OCP Group',
    companyAvatar: 'OC',
    rating: 5,
    comment: 'Formation exceptionnelle en leadership. Karim a su adapter le contenu à notre contexte industriel. Nos managers sont transformés.',
    trainingTitle: 'Leadership Transformationnel',
    date: 'Jan 2026',
    helpful: 24,
  },
  {
    id: 'r2',
    trainerId: '1',
    companyName: 'Maroc Telecom',
    companyAvatar: 'MT',
    rating: 5,
    comment: 'Deuxième collaboration avec Karim. Toujours aussi impactant. Son approche pratique et interactive est un vrai plus.',
    trainingTitle: 'Management Stratégique',
    date: 'Déc 2025',
    helpful: 18,
  },
  {
    id: 'r3',
    trainerId: '1',
    companyName: 'BMCE Bank',
    companyAvatar: 'BM',
    rating: 4,
    comment: 'Très bon formateur, contenu riche. Un peu dense sur 2 jours, 3 jours auraient été idéaux.',
    trainingTitle: 'Leadership Agile',
    date: 'Nov 2025',
    helpful: 12,
  },
  {
    id: 'r4',
    trainerId: '2',
    companyName: 'Renault Maroc',
    companyAvatar: 'RM',
    rating: 5,
    comment: 'La formation CNV a littéralement transformé la communication au sein de notre équipe. Résultats visibles en 2 semaines.',
    trainingTitle: 'Communication Non Violente',
    date: 'Fév 2026',
    helpful: 31,
  },
  {
    id: 'r5',
    trainerId: '2',
    companyName: 'Attijariwafa Bank',
    companyAvatar: 'AW',
    rating: 4,
    comment: 'Salma est une formatrice passionnée. Le contenu est excellent mais on aurait aimé plus de mises en situation.',
    trainingTitle: 'Gestion des Conflits',
    date: 'Jan 2026',
    helpful: 15,
  },
  {
    id: 'r6',
    trainerId: '4',
    companyName: 'Inwi',
    companyAvatar: 'IN',
    rating: 5,
    comment: 'ROI immédiat sur nos campagnes après la formation de Nadia. Équipe marketing complètement transformée.',
    trainingTitle: 'Marketing Digital Avancé',
    date: 'Mar 2026',
    helpful: 27,
  },
  {
    id: 'r7',
    trainerId: '5',
    companyName: 'Capgemini Maroc',
    companyAvatar: 'CG',
    rating: 5,
    comment: 'Omar maîtrise parfaitement Scrum et SAFe. Formation très interactive avec des simulations réalistes.',
    trainingTitle: 'Certification Scrum Master',
    date: 'Fév 2026',
    helpful: 22,
  },
  {
    id: 'r8',
    trainerId: '6',
    companyName: 'Managem',
    companyAvatar: 'MG',
    rating: 4,
    comment: 'Formation finance claire et accessible même pour les non-financiers. Fatima Zahra vulgarise avec talent.',
    trainingTitle: 'Finance pour Managers',
    date: 'Jan 2026',
    helpful: 19,
  },
];

export const getArticlesForTrainer = (trainerId: string): Article[] => {
  return articles.filter(a => a.trainerId === trainerId);
};

export const getReviewsForTrainer = (trainerId: string): Review[] => {
  return reviews.filter(r => r.trainerId === trainerId);
};
