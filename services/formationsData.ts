import { trainers, Trainer } from './mockData';

export interface Formation {
  id: string;
  title: string;
  category: string;
  description: string;
  duration: string;
  level: 'Debutant' | 'Intermediaire' | 'Avance' | 'Expert';
  objectives: string[];
  trainers: Trainer[];
  icon: string;
  color: string;
  popular?: boolean;
  price: { min: number; max: number; currency: string };
}

export const FORMATION_CATEGORIES = [
  { id: 'all', label: 'Toutes', icon: 'apps' },
  { id: 'conflict', label: 'Gestion des conflits', icon: 'flash' },
  { id: 'leadership', label: 'Leadership', icon: 'people' },
  { id: 'management', label: 'Management', icon: 'business' },
  { id: 'sales', label: 'Vente', icon: 'cart' },
  { id: 'marketing', label: 'Marketing', icon: 'megaphone' },
  { id: 'softskills', label: 'Soft Skills', icon: 'heart' },
  { id: 'top', label: 'Top Formations', icon: 'trophy' },
];

function getTrainersByIds(ids: string[]): Trainer[] {
  return trainers.filter(t => ids.includes(t.id));
}

export const formations: Formation[] = [
  // CONFLICT RESOLUTION
  {
    id: 'f1',
    title: 'Gestion des Conflits en Entreprise',
    category: 'conflict',
    description: 'Maitrisez les techniques de resolution de conflits, mediation et negociation pour transformer les tensions en opportunites de croissance.',
    duration: '3 jours',
    level: 'Intermediaire',
    objectives: ['Identifier les sources de conflits', 'Techniques de mediation', 'Communication non violente', 'Transformer les conflits en levier'],
    trainers: getTrainersByIds(['2', '7', '14', '16']),
    icon: 'flash',
    color: '#EF4444',
    popular: true,
    price: { min: 6000, max: 8000, currency: 'DH' },
  },
  {
    id: 'f2',
    title: 'Mediation et Communication Non Violente',
    category: 'conflict',
    description: 'Apprenez la CNV de Marshall Rosenberg appliquee au contexte professionnel. Gerez les situations difficiles avec empathie et assertivite.',
    duration: '2 jours',
    level: 'Debutant',
    objectives: ['Fondamentaux de la CNV', 'Ecoute active', 'Expression assertive', 'Gestion des emotions'],
    trainers: getTrainersByIds(['2', '14', '18']),
    icon: 'chatbubbles',
    color: '#EC4899',
    price: { min: 5000, max: 7500, currency: 'DH' },
  },
  {
    id: 'f3',
    title: 'Negociation Avancee et Gestion de Crise',
    category: 'conflict',
    description: 'Strategies avancees de negociation pour desamorcer les crises et obtenir des accords gagnant-gagnant dans les situations complexes.',
    duration: '2 jours',
    level: 'Avance',
    objectives: ['Negociation win-win', 'Desamorcage de crise', 'Psychologie de l\'influence', 'Cas pratiques complexes'],
    trainers: getTrainersByIds(['8', '16', '1']),
    icon: 'shield-checkmark',
    color: '#F59E0B',
    price: { min: 7500, max: 11000, currency: 'DH' },
  },

  // LEADERSHIP
  {
    id: 'f4',
    title: 'Leadership Transformationnel',
    category: 'leadership',
    description: 'Developpez votre style de leadership pour inspirer, mobiliser et conduire le changement dans votre organisation.',
    duration: '3 jours',
    level: 'Intermediaire',
    objectives: ['Vision strategique', 'Delegation efficace', 'Feedback constructif', 'Intelligence emotionnelle'],
    trainers: getTrainersByIds(['1', '11', '16', '15']),
    icon: 'flag',
    color: '#2E9D3E',
    popular: true,
    price: { min: 8000, max: 15000, currency: 'DH' },
  },
  {
    id: 'f5',
    title: 'Leadership Feminin en Entreprise',
    category: 'leadership',
    description: 'Renforcez votre posture de leader, affirmez votre presence et naviguez les defis specifiques du leadership feminin.',
    duration: '2 jours',
    level: 'Intermediaire',
    objectives: ['Affirmation de soi', 'Reseau strategique', 'Gestion des biais', 'Presence executive'],
    trainers: getTrainersByIds(['16', '14', '8']),
    icon: 'star',
    color: '#C026D3',
    price: { min: 7000, max: 8000, currency: 'DH' },
  },
  {
    id: 'f6',
    title: 'Coaching Executif pour Dirigeants',
    category: 'leadership',
    description: 'Programme haut de gamme pour dirigeants et cadres superieurs. Developpez votre vision strategique et votre impact.',
    duration: '5 jours',
    level: 'Expert',
    objectives: ['Vision 360', 'Prise de decision strategique', 'Presence charismatique', 'Conduite du changement'],
    trainers: getTrainersByIds(['11', '1', '15']),
    icon: 'diamond',
    color: '#7C3AED',
    popular: true,
    price: { min: 11000, max: 15000, currency: 'DH' },
  },

  // MANAGEMENT
  {
    id: 'f7',
    title: 'Management d\'Equipe Performant',
    category: 'management',
    description: 'Maitrisez les fondamentaux du management: animation d\'equipe, pilotage de la performance et gestion des talents.',
    duration: '3 jours',
    level: 'Debutant',
    objectives: ['Styles de management', 'Entretiens individuels', 'Gestion de la performance', 'Motivation d\'equipe'],
    trainers: getTrainersByIds(['1', '3', '5', '11']),
    icon: 'people',
    color: '#3B82F6',
    popular: true,
    price: { min: 7000, max: 9000, currency: 'DH' },
  },
  {
    id: 'f8',
    title: 'Management Agile & Scrum',
    category: 'management',
    description: 'Adoptez les methodes agiles: Scrum, Kanban et SAFe pour une gestion de projet moderne et collaborative.',
    duration: '2 jours',
    level: 'Intermediaire',
    objectives: ['Framework Scrum', 'Ceremonies agiles', 'Kanban board', 'Sprint planning'],
    trainers: getTrainersByIds(['5', '9', '10']),
    icon: 'sync',
    color: '#06B6D4',
    price: { min: 7000, max: 10000, currency: 'DH' },
  },
  {
    id: 'f9',
    title: 'Lean Management & Excellence Operationnelle',
    category: 'management',
    description: 'Optimisez vos processus, eliminez les gaspillages et instaurez une culture d\'amelioration continue.',
    duration: '3 jours',
    level: 'Avance',
    objectives: ['Lean Six Sigma', 'Kaizen', 'Cartographie des processus', 'KPI et tableaux de bord'],
    trainers: getTrainersByIds(['13', '3', '5']),
    icon: 'trending-up',
    color: '#059669',
    price: { min: 8500, max: 9500, currency: 'DH' },
  },

  // SALES
  {
    id: 'f10',
    title: 'Techniques de Vente B2B Avancees',
    category: 'sales',
    description: 'Maitrisez les techniques de vente consultative, negociation et closing pour les cycles de vente complexes B2B.',
    duration: '3 jours',
    level: 'Intermediaire',
    objectives: ['SPIN Selling', 'Vente consultative', 'Gestion des objections', 'Techniques de closing'],
    trainers: getTrainersByIds(['8', '4', '16']),
    icon: 'trending-up',
    color: '#D97706',
    popular: true,
    price: { min: 7000, max: 8000, currency: 'DH' },
  },
  {
    id: 'f11',
    title: 'Negociation Commerciale Strategique',
    category: 'sales',
    description: 'Maitrisez l\'art de la negociation commerciale pour maximiser vos marges tout en construisant des relations durables.',
    duration: '2 jours',
    level: 'Avance',
    objectives: ['Preparation strategique', 'Ancrage et concessions', 'Gestion des impasses', 'Accord gagnant-gagnant'],
    trainers: getTrainersByIds(['8', '1', '16']),
    icon: 'handshake',
    color: '#EA580C',
    price: { min: 7500, max: 8500, currency: 'DH' },
  },
  {
    id: 'f12',
    title: 'Prospection et Developpement Commercial',
    category: 'sales',
    description: 'Developpez votre pipeline commercial avec des techniques modernes de prospection multicanale et social selling.',
    duration: '2 jours',
    level: 'Debutant',
    objectives: ['Social selling LinkedIn', 'Cold emailing efficace', 'Pitch commercial', 'CRM et pipeline'],
    trainers: getTrainersByIds(['4', '8']),
    icon: 'rocket',
    color: '#0284C7',
    price: { min: 6500, max: 7500, currency: 'DH' },
  },

  // MARKETING
  {
    id: 'f13',
    title: 'Marketing Digital & Growth Hacking',
    category: 'marketing',
    description: 'Strategies de marketing digital : SEO, SEA, Social Ads, Content Marketing et Growth Hacking pour accelerer votre croissance.',
    duration: '3 jours',
    level: 'Intermediaire',
    objectives: ['SEO & SEA', 'Facebook & Google Ads', 'Content strategy', 'Growth hacking'],
    trainers: getTrainersByIds(['4', '9', '20']),
    icon: 'megaphone',
    color: '#EC4899',
    popular: true,
    price: { min: 7000, max: 10000, currency: 'DH' },
  },
  {
    id: 'f14',
    title: 'Strategie Social Media & Community Management',
    category: 'marketing',
    description: 'Construisez et animez une communaute engagee sur les reseaux sociaux. Creation de contenu, planning editorial et analytics.',
    duration: '2 jours',
    level: 'Debutant',
    objectives: ['Strategie social media', 'Creation de contenu', 'Planning editorial', 'Analytics et ROI'],
    trainers: getTrainersByIds(['4', '20']),
    icon: 'share-social',
    color: '#8B5CF6',
    price: { min: 6000, max: 7000, currency: 'DH' },
  },
  {
    id: 'f15',
    title: 'Data Marketing & Analytics',
    category: 'marketing',
    description: 'Exploitez la data pour prendre des decisions marketing eclairees. Google Analytics, tableaux de bord et attribution.',
    duration: '2 jours',
    level: 'Avance',
    objectives: ['Google Analytics 4', 'Attribution multi-canal', 'Dashboards marketing', 'A/B testing'],
    trainers: getTrainersByIds(['20', '9']),
    icon: 'analytics',
    color: '#0D9488',
    price: { min: 8000, max: 9000, currency: 'DH' },
  },

  // SOFT SKILLS
  {
    id: 'f16',
    title: 'Intelligence Emotionnelle au Travail',
    category: 'softskills',
    description: 'Developpez votre intelligence emotionnelle pour ameliorer vos relations, gerer le stress et renforcer votre influence.',
    duration: '2 jours',
    level: 'Debutant',
    objectives: ['Auto-connaissance', 'Gestion des emotions', 'Empathie', 'Relations interpersonnelles'],
    trainers: getTrainersByIds(['14', '7', '18']),
    icon: 'heart',
    color: '#EF4444',
    popular: true,
    price: { min: 6000, max: 7000, currency: 'DH' },
  },
  {
    id: 'f17',
    title: 'Prise de Parole en Public',
    category: 'softskills',
    description: 'Devenez un orateur convaincant: techniques de storytelling, gestion du trac, presence scenique et impact.',
    duration: '2 jours',
    level: 'Intermediaire',
    objectives: ['Structuration du discours', 'Storytelling', 'Gestion du trac', 'Presence scenique'],
    trainers: getTrainersByIds(['16', '2', '14']),
    icon: 'mic',
    color: '#D97706',
    price: { min: 6500, max: 8000, currency: 'DH' },
  },
  {
    id: 'f18',
    title: 'Gestion du Stress et Bien-etre Professionnel',
    category: 'softskills',
    description: 'Techniques concretes de gestion du stress, prevention du burnout et equilibre vie pro-perso.',
    duration: '2 jours',
    level: 'Debutant',
    objectives: ['Identifier le stress', 'Techniques de relaxation', 'Resilience', 'Equilibre vie pro/perso'],
    trainers: getTrainersByIds(['18', '7', '14']),
    icon: 'leaf',
    color: '#10B981',
    price: { min: 5500, max: 6500, currency: 'DH' },
  },
  {
    id: 'f19',
    title: 'Creativite et Innovation en Equipe',
    category: 'softskills',
    description: 'Stimulez la creativite de vos equipes avec le Design Thinking, brainstorming avance et methodes d\'innovation.',
    duration: '2 jours',
    level: 'Intermediaire',
    objectives: ['Design Thinking', 'Brainstorming avance', 'Prototypage rapide', 'Culture d\'innovation'],
    trainers: getTrainersByIds(['15', '9', '5']),
    icon: 'bulb',
    color: '#F59E0B',
    price: { min: 8000, max: 11000, currency: 'DH' },
  },

  // TOP RECOMMENDED
  {
    id: 'f20',
    title: 'Programme Manager 360',
    category: 'top',
    description: 'Le programme phare de WEECO LAB. Formation complete couvrant leadership, management, communication et strategie pour les managers ambitieux.',
    duration: '5 jours',
    level: 'Avance',
    objectives: ['Leadership strategique', 'Management agile', 'Communication d\'influence', 'Gestion du changement', 'Business strategy'],
    trainers: getTrainersByIds(['1', '11', '16', '3', '15']),
    icon: 'ribbon',
    color: '#7C3AED',
    popular: true,
    price: { min: 12000, max: 15000, currency: 'DH' },
  },
  {
    id: 'f21',
    title: 'Transformation Digitale & IA pour Decideurs',
    category: 'top',
    description: 'Comprenez les enjeux de la transformation digitale et de l\'IA pour piloter la modernisation de votre entreprise.',
    duration: '3 jours',
    level: 'Intermediaire',
    objectives: ['Enjeux du digital', 'IA generative', 'Conduite du changement digital', 'Roadmap de transformation'],
    trainers: getTrainersByIds(['9', '20', '15']),
    icon: 'sparkles',
    color: '#0284C7',
    popular: true,
    price: { min: 9000, max: 10000, currency: 'DH' },
  },
  {
    id: 'f22',
    title: 'Finance pour Managers Non-Financiers',
    category: 'top',
    description: 'Comprenez les mecanismes financiers, lisez un bilan et un compte de resultat, et prenez de meilleures decisions business.',
    duration: '2 jours',
    level: 'Debutant',
    objectives: ['Lecture de bilan', 'Compte de resultat', 'Budget et previsions', 'ROI et rentabilite'],
    trainers: getTrainersByIds(['6', '3']),
    icon: 'wallet',
    color: '#059669',
    price: { min: 7000, max: 8000, currency: 'DH' },
  },
];

export function getFormationsByCategory(category: string): Formation[] {
  if (category === 'all') return formations;
  return formations.filter(f => f.category === category);
}

export function getPopularFormations(): Formation[] {
  return formations.filter(f => f.popular);
}
