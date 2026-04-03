export interface Article {
  id: string;
  trainerId: string;
  trainerName: string;
  trainerAvatarColor: string;
  trainerInitial: string;
  trainerPhotoUrl: string;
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
    trainerName: 'Karim',
    trainerAvatarColor: '#2E9D3E',
    trainerInitial: 'K',
    trainerPhotoUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&h=400&fit=crop&crop=face',
    trainerSpecialty: 'Leadership & Management',
    title: '5 Strategies de Leadership pour 2026',
    excerpt: 'Decouvrez les nouvelles approches du leadership transformationnel qui redefinissent le management en entreprise au Maroc.',
    content: 'Le leadership en 2026 exige une approche radicalement differente...',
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
    trainerName: 'Salma',
    trainerAvatarColor: '#3B82F6',
    trainerInitial: 'S',
    trainerPhotoUrl: 'https://images.unsplash.com/photo-1580489944761-15a19d654956?w=400&h=400&fit=crop&crop=face',
    trainerSpecialty: 'Communication & CNV',
    title: 'La Communication Non Violente en Milieu Professionnel',
    excerpt: 'Comment la CNV transforme les relations professionnelles et reduit les conflits de 60% en entreprise.',
    content: 'La Communication Non Violente est bien plus qu une simple technique...',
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
    trainerName: 'Nadia',
    trainerAvatarColor: '#EC4899',
    trainerInitial: 'N',
    trainerPhotoUrl: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=400&h=400&fit=crop&crop=face',
    trainerSpecialty: 'Marketing Digital',
    title: 'IA et Marketing Digital: Le Guide Complet 2026',
    excerpt: 'L intelligence artificielle revolutionne le marketing digital. Voici comment en tirer profit.',
    content: 'L intelligence artificielle n est plus un concept futuriste...',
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
    trainerName: 'Youssef',
    trainerAvatarColor: '#8B5CF6',
    trainerInitial: 'Y',
    trainerPhotoUrl: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=400&h=400&fit=crop&crop=face',
    trainerSpecialty: 'RH & Transformation',
    title: 'Transformation RH: Les 3 Piliers du Succes',
    excerpt: 'La transformation RH ne se limite pas aux outils digitaux. Decouvrez les 3 piliers essentiels.',
    content: 'La transformation RH est un voyage, pas une destination...',
    coverImage: 'https://images.unsplash.com/photo-1521791136064-7986c2920216?w=800&h=500&fit=crop',
    category: 'RH strategique',
    readTime: 8,
    likes: 156,
    comments: 22,
    publishedAt: 'Il y a 2j',
    isLiked: false,
  },
  {
    id: 'a5',
    trainerId: '5',
    trainerName: 'Omar',
    trainerAvatarColor: '#F59E0B',
    trainerInitial: 'O',
    trainerPhotoUrl: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=400&h=400&fit=crop&crop=face',
    trainerSpecialty: 'Agile & Gestion de Projet',
    title: 'Scrum vs Kanban: Quel Framework Choisir?',
    excerpt: 'Une analyse comparative pratique pour choisir le bon framework agile.',
    content: 'Le choix entre Scrum et Kanban depend de nombreux facteurs...',
    coverImage: 'https://images.unsplash.com/photo-1531403009284-440f080d1e12?w=800&h=500&fit=crop',
    category: 'Agilite',
    readTime: 6,
    likes: 98,
    comments: 15,
    publishedAt: 'Il y a 3j',
    isLiked: false,
  },
  {
    id: 'a6',
    trainerId: '14',
    trainerName: 'Imane',
    trainerAvatarColor: '#EF4444',
    trainerInitial: 'I',
    trainerPhotoUrl: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=400&h=400&fit=crop&crop=face',
    trainerSpecialty: 'Intelligence Emotionnelle',
    title: 'Prevenir le Burnout: Signaux et Solutions',
    excerpt: 'Un guide pratique pour identifier les signaux d alerte du burnout.',
    content: 'Le burnout touche 30% des cadres marocains...',
    coverImage: 'https://images.unsplash.com/photo-1499209974431-9dddcece7f88?w=800&h=500&fit=crop',
    category: 'Developpement personnel',
    readTime: 9,
    likes: 178,
    comments: 28,
    publishedAt: 'Il y a 4j',
    isLiked: true,
  },
  {
    id: 'a7',
    trainerId: '9',
    trainerName: 'Amine',
    trainerAvatarColor: '#D97706',
    trainerInitial: 'A',
    trainerPhotoUrl: 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=400&h=400&fit=crop&crop=face',
    trainerSpecialty: 'Transformation Digitale',
    title: 'Cloud Computing au Maroc: Etat des Lieux',
    excerpt: 'Analyse du marche cloud marocain et recommandations strategiques.',
    content: 'Le marche cloud marocain connait une croissance exponentielle...',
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
    trainerName: 'Fatima',
    trainerAvatarColor: '#EF4444',
    trainerInitial: 'F',
    trainerPhotoUrl: 'https://images.unsplash.com/photo-1594744803329-e58b31de8bf5?w=400&h=400&fit=crop&crop=face',
    trainerSpecialty: 'Finance d Entreprise',
    title: 'Budget Previsionnel: Erreurs a Eviter en PME',
    excerpt: 'Les 7 erreurs les plus frequentes dans le budget previsionnel des PME.',
    content: 'L elaboration du budget previsionnel est un exercice crucial...',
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
  { id: 'r1', trainerId: '1', companyName: 'OCP Group', companyAvatar: 'OC', rating: 5, comment: 'Formation exceptionnelle en leadership. Karim a su adapter le contenu a notre contexte industriel.', trainingTitle: 'Leadership Transformationnel', date: 'Jan 2026', helpful: 24 },
  { id: 'r2', trainerId: '1', companyName: 'Maroc Telecom', companyAvatar: 'MT', rating: 5, comment: 'Deuxieme collaboration avec Karim. Toujours aussi impactant.', trainingTitle: 'Management Strategique', date: 'Dec 2025', helpful: 18 },
  { id: 'r3', trainerId: '1', companyName: 'BMCE Bank', companyAvatar: 'BM', rating: 4, comment: 'Tres bon formateur, contenu riche. Un peu dense sur 2 jours.', trainingTitle: 'Leadership Agile', date: 'Nov 2025', helpful: 12 },
  { id: 'r4', trainerId: '2', companyName: 'Renault Maroc', companyAvatar: 'RM', rating: 5, comment: 'La formation CNV a transforme la communication de notre equipe.', trainingTitle: 'Communication Non Violente', date: 'Fev 2026', helpful: 31 },
  { id: 'r5', trainerId: '2', companyName: 'Attijariwafa Bank', companyAvatar: 'AW', rating: 4, comment: 'Salma est une formatrice passionnee. Excellent contenu.', trainingTitle: 'Gestion des Conflits', date: 'Jan 2026', helpful: 15 },
  { id: 'r6', trainerId: '4', companyName: 'Inwi', companyAvatar: 'IN', rating: 5, comment: 'ROI immediat sur nos campagnes apres la formation de Nadia.', trainingTitle: 'Marketing Digital Avance', date: 'Mar 2026', helpful: 27 },
  { id: 'r7', trainerId: '5', companyName: 'Capgemini Maroc', companyAvatar: 'CG', rating: 5, comment: 'Omar maitrise parfaitement Scrum et SAFe.', trainingTitle: 'Certification Scrum Master', date: 'Fev 2026', helpful: 22 },
  { id: 'r8', trainerId: '6', companyName: 'Managem', companyAvatar: 'MG', rating: 4, comment: 'Formation finance claire et accessible meme pour les non-financiers.', trainingTitle: 'Finance pour Managers', date: 'Jan 2026', helpful: 19 },
];

export const getArticlesForTrainer = (trainerId: string): Article[] => {
  return articles.filter(a => a.trainerId === trainerId);
};

export const getReviewsForTrainer = (trainerId: string): Review[] => {
  return reviews.filter(r => r.trainerId === trainerId);
};
