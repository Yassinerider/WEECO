import React, { createContext, useContext, useState, useCallback, ReactNode, useMemo } from 'react';
import { I18nManager } from 'react-native';

export type Language = 'fr' | 'en' | 'ar';

const translations: Record<Language, Record<string, string>> = {
  fr: {
    // Tabs
    'tab.profile': 'Profil',
    'tab.discover': 'Decouvrir',
    'tab.matches': 'Matches',
    'tab.formations': 'Formations',
    'tab.news': 'News',
    'tab.posts': 'Posts',
    'tab.brainGym': 'Brain Gym',

    // Profile
    'profile.editProfile': 'Modifier le profil',
    'profile.points': 'points',
    'profile.usableForSubscription': 'Utilisables pour votre abonnement',
    'profile.details': 'Details',
    'profile.matches': 'Matches',
    'profile.formations': 'Formations',
    'profile.company': 'Entreprise',
    'profile.trainer': 'Formateur',
    'profile.plan': 'Plan',
    'profile.logout': 'Se deconnecter',
    'profile.logoutConfirm': 'Etes-vous sur de vouloir vous deconnecter ?',
    'profile.cancel': 'Annuler',
    'profile.disconnect': 'Deconnexion',
    'profile.adminPanel': 'Panneau Admin',
    'profile.version': 'WEECO LAB v1.0.0',

    // Menu items
    'menu.bookings': 'Reservations',
    'menu.bookingsSub': 'Trouver et reserver un lieu',
    'menu.settings': 'Parametres',
    'menu.settingsSub': 'Compte, langue, theme',
    'menu.notifications': 'Notifications',
    'menu.notificationsSub': 'Gerer les alertes',
    'menu.privacy': 'Confidentialite',
    'menu.privacySub': 'Donnees et securite',
    'menu.help': 'Aide & Support',
    'menu.helpSub': 'FAQ, contact',

    // Discover
    'discover.like': 'LIKE',
    'discover.pass': 'PASSER',
    'discover.viewProfile': 'Voir profil',
    'discover.noMoreProfiles': 'Plus de profils',
    'discover.changeFilters': 'Changez vos filtres ou revenez plus tard',
    'discover.yearsExp': "ans d'experience",
    'discover.perDay': '/jour',
    'discover.all': 'Tous',

    // Matches
    'matches.connections': 'connexions',
    'matches.newMatches': 'NOUVEAUX MATCHS',
    'matches.conversations': 'CONVERSATIONS',
    'matches.noMatches': 'Pas encore de matches',
    'matches.exploreLike': 'Explorez les profils et likez les formateurs',

    // Settings
    'settings.title': 'Parametres',
    'settings.account': 'COMPTE',
    'settings.email': 'Email',
    'settings.emailSub': 'Modifier votre email',
    'settings.password': 'Mot de passe',
    'settings.passwordSub': 'Changer votre mot de passe',
    'settings.appearance': 'APPARENCE',
    'settings.darkMode': 'Mode sombre',
    'settings.darkModeSub': 'Changer le theme',
    'settings.language': 'Langue',
    'settings.languageSub': 'Choisir votre langue',
    'settings.about': 'A PROPOS',
    'settings.appVersion': 'Version',
    'settings.licenses': 'Licences',
    'settings.licensesSub': 'Licences open source',
    'settings.selectLanguage': 'Choisir la langue',

    // Games
    'games.title': 'Brain Gymnastics',
    'games.subtitle': 'Jouez, gagnez des points et amusez-vous !',
    'games.pointsAccumulated': 'points accumules',
    'games.play': 'Jouer',
    'games.locked': 'Abonnement superieur requis',
    'games.howToEarn': 'Comment gagner des points ?',
    'games.winGame': 'Gagner un jeu: +1 point',
    'games.publishPost': 'Publier un post: +1 point',
    'games.receiveLike': 'Recevoir un like: +5 points',
    'games.shareApp': 'Partager WEECO LAB a 5 contacts: +100 points',

    // News
    'news.title': 'Actualites',
    'news.recentTrainings': 'Formations recentes',
    'news.latestNews': 'Dernieres actualites',
    'news.activeConversations': 'conversations actives',
    'news.checkMatches': 'Consultez vos matches et echangez',

    // Posts
    'posts.noPost': 'Aucun post',

    // Booking
    'booking.title': 'Reservations',
    'booking.findAndBook': 'Trouvez et reservez un lieu de formation',
    'booking.explore': 'Explorer',
    'booking.myBookings': 'Mes reservations',
    'booking.filterByCity': 'Filtrer par ville',
    'booking.filterByService': 'Filtrer par service',
    'booking.all': 'Toutes',
    'booking.allServices': 'Tous',
    'booking.available': 'disponible',
    'booking.availablePlural': 'disponibles',
    'booking.location': 'lieu',
    'booking.locations': 'lieux',
    'booking.noLocation': 'Aucun lieu disponible',
    'booking.noLocationSub': 'Aucun lieu ne correspond a vos criteres',
    'booking.book': 'Reserver',
    'booking.noBooking': 'Aucune reservation',
    'booking.noBookingSub': 'Explorez les lieux et faites votre premiere reservation',
    'booking.confirm': 'Confirmer',
    'booking.participants': 'Nombre de participants',
    'booking.maxCapacity': 'Capacite max:',
    'booking.places': 'places',
    'booking.notes': 'Notes (optionnel)',
    'booking.confirmed': 'Reservation confirmee',

    // Edit Profile
    'editProfile.title': 'Modifier le profil',
    'editProfile.personalInfo': 'INFORMATIONS PERSONNELLES',
    'editProfile.fullName': 'Nom complet',
    'editProfile.fullNamePlaceholder': 'Votre nom complet',
    'editProfile.companyName': 'Entreprise',
    'editProfile.companyNamePlaceholder': 'Nom de votre entreprise',
    'editProfile.phone': 'Telephone',
    'editProfile.phonePlaceholder': '+212 6XX XXX XXX',
    'editProfile.save': 'Enregistrer les modifications',
    'editProfile.success': 'Profil mis a jour',
    'editProfile.successSub': 'Vos modifications ont ete enregistrees.',
    'editProfile.noChanges': 'Aucune modification',
    'editProfile.noChangesSub': 'Aucun champ na ete modifie.',

    // Common
    'common.error': 'Erreur',
    'common.cancel': 'Annuler',
    'common.save': 'Enregistrer',
    'common.delete': 'Supprimer',
    'common.back': 'Retour',
    'common.places': 'places',
    'common.perDay': '/jour',
    'common.onQuote': 'Sur devis',
    'common.pending': 'En attente',
    'common.confirmed': 'Confirme',
    'common.cancelled': 'Annule',
    'common.completed': 'Termine',
    'common.participant': 'participant',
    'common.participants': 'participants',

    // Availability
    'availability.available': 'Disponible',
    'availability.busy': 'Occupe',
    'availability.unavailable': 'Indisponible',
  },

  en: {
    // Tabs
    'tab.profile': 'Profile',
    'tab.discover': 'Discover',
    'tab.matches': 'Matches',
    'tab.formations': 'Trainings',
    'tab.news': 'News',
    'tab.posts': 'Posts',
    'tab.brainGym': 'Brain Gym',

    // Profile
    'profile.editProfile': 'Edit profile',
    'profile.points': 'points',
    'profile.usableForSubscription': 'Usable for your subscription',
    'profile.details': 'Details',
    'profile.matches': 'Matches',
    'profile.formations': 'Trainings',
    'profile.company': 'Company',
    'profile.trainer': 'Trainer',
    'profile.plan': 'Plan',
    'profile.logout': 'Log out',
    'profile.logoutConfirm': 'Are you sure you want to log out?',
    'profile.cancel': 'Cancel',
    'profile.disconnect': 'Log out',
    'profile.adminPanel': 'Admin Panel',
    'profile.version': 'WEECO LAB v1.0.0',

    // Menu items
    'menu.bookings': 'Bookings',
    'menu.bookingsSub': 'Find and book a venue',
    'menu.settings': 'Settings',
    'menu.settingsSub': 'Account, language, theme',
    'menu.notifications': 'Notifications',
    'menu.notificationsSub': 'Manage alerts',
    'menu.privacy': 'Privacy',
    'menu.privacySub': 'Data and security',
    'menu.help': 'Help & Support',
    'menu.helpSub': 'FAQ, contact',

    // Discover
    'discover.like': 'LIKE',
    'discover.pass': 'PASS',
    'discover.viewProfile': 'View profile',
    'discover.noMoreProfiles': 'No more profiles',
    'discover.changeFilters': 'Change your filters or come back later',
    'discover.yearsExp': 'years experience',
    'discover.perDay': '/day',
    'discover.all': 'All',

    // Matches
    'matches.connections': 'connections',
    'matches.newMatches': 'NEW MATCHES',
    'matches.conversations': 'CONVERSATIONS',
    'matches.noMatches': 'No matches yet',
    'matches.exploreLike': 'Explore profiles and like trainers',

    // Settings
    'settings.title': 'Settings',
    'settings.account': 'ACCOUNT',
    'settings.email': 'Email',
    'settings.emailSub': 'Change your email',
    'settings.password': 'Password',
    'settings.passwordSub': 'Change your password',
    'settings.appearance': 'APPEARANCE',
    'settings.darkMode': 'Dark mode',
    'settings.darkModeSub': 'Change the theme',
    'settings.language': 'Language',
    'settings.languageSub': 'Choose your language',
    'settings.about': 'ABOUT',
    'settings.appVersion': 'Version',
    'settings.licenses': 'Licenses',
    'settings.licensesSub': 'Open source licenses',
    'settings.selectLanguage': 'Select language',

    // Games
    'games.title': 'Brain Gymnastics',
    'games.subtitle': 'Play, earn points and have fun!',
    'games.pointsAccumulated': 'points accumulated',
    'games.play': 'Play',
    'games.locked': 'Higher subscription required',
    'games.howToEarn': 'How to earn points?',
    'games.winGame': 'Win a game: +1 point',
    'games.publishPost': 'Publish a post: +1 point',
    'games.receiveLike': 'Receive a like: +5 points',
    'games.shareApp': 'Share WEECO LAB with 5 contacts: +100 points',

    // News
    'news.title': 'News',
    'news.recentTrainings': 'Recent trainings',
    'news.latestNews': 'Latest news',
    'news.activeConversations': 'active conversations',
    'news.checkMatches': 'Check your matches and exchange',

    // Posts
    'posts.noPost': 'No posts',

    // Booking
    'booking.title': 'Bookings',
    'booking.findAndBook': 'Find and book a training venue',
    'booking.explore': 'Browse',
    'booking.myBookings': 'My bookings',
    'booking.filterByCity': 'Filter by city',
    'booking.filterByService': 'Filter by service',
    'booking.all': 'All',
    'booking.allServices': 'All',
    'booking.available': 'available',
    'booking.availablePlural': 'available',
    'booking.location': 'venue',
    'booking.locations': 'venues',
    'booking.noLocation': 'No venue available',
    'booking.noLocationSub': 'No venue matches your criteria',
    'booking.book': 'Book',
    'booking.noBooking': 'No bookings',
    'booking.noBookingSub': 'Browse venues and make your first booking',
    'booking.confirm': 'Confirm',
    'booking.participants': 'Number of participants',
    'booking.maxCapacity': 'Max capacity:',
    'booking.places': 'seats',
    'booking.notes': 'Notes (optional)',
    'booking.confirmed': 'Booking confirmed',

    // Edit Profile
    'editProfile.title': 'Edit profile',
    'editProfile.personalInfo': 'PERSONAL INFORMATION',
    'editProfile.fullName': 'Full name',
    'editProfile.fullNamePlaceholder': 'Your full name',
    'editProfile.companyName': 'Company',
    'editProfile.companyNamePlaceholder': 'Your company name',
    'editProfile.phone': 'Phone',
    'editProfile.phonePlaceholder': '+212 6XX XXX XXX',
    'editProfile.save': 'Save changes',
    'editProfile.success': 'Profile updated',
    'editProfile.successSub': 'Your changes have been saved.',
    'editProfile.noChanges': 'No changes',
    'editProfile.noChangesSub': 'No fields were modified.',

    // Common
    'common.error': 'Error',
    'common.cancel': 'Cancel',
    'common.save': 'Save',
    'common.delete': 'Delete',
    'common.back': 'Back',
    'common.places': 'seats',
    'common.perDay': '/day',
    'common.onQuote': 'On quote',
    'common.pending': 'Pending',
    'common.confirmed': 'Confirmed',
    'common.cancelled': 'Cancelled',
    'common.completed': 'Completed',
    'common.participant': 'participant',
    'common.participants': 'participants',

    // Availability
    'availability.available': 'Available',
    'availability.busy': 'Busy',
    'availability.unavailable': 'Unavailable',
  },

  ar: {
    // Tabs
    'tab.profile': 'الملف الشخصي',
    'tab.discover': 'اكتشف',
    'tab.matches': 'التطابقات',
    'tab.formations': 'التكوينات',
    'tab.news': 'الأخبار',
    'tab.posts': 'المنشورات',
    'tab.brainGym': 'تمارين ذهنية',

    // Profile
    'profile.editProfile': 'تعديل الملف الشخصي',
    'profile.points': 'نقاط',
    'profile.usableForSubscription': 'قابلة للاستخدام في اشتراكك',
    'profile.details': 'التفاصيل',
    'profile.matches': 'التطابقات',
    'profile.formations': 'التكوينات',
    'profile.company': 'شركة',
    'profile.trainer': 'مكوّن',
    'profile.plan': 'خطة',
    'profile.logout': 'تسجيل الخروج',
    'profile.logoutConfirm': 'هل أنت متأكد من تسجيل الخروج؟',
    'profile.cancel': 'إلغاء',
    'profile.disconnect': 'خروج',
    'profile.adminPanel': 'لوحة الإدارة',
    'profile.version': 'WEECO LAB v1.0.0',

    // Menu items
    'menu.bookings': 'الحجوزات',
    'menu.bookingsSub': 'ابحث واحجز مكاناً',
    'menu.settings': 'الإعدادات',
    'menu.settingsSub': 'الحساب، اللغة، المظهر',
    'menu.notifications': 'الإشعارات',
    'menu.notificationsSub': 'إدارة التنبيهات',
    'menu.privacy': 'الخصوصية',
    'menu.privacySub': 'البيانات والأمان',
    'menu.help': 'المساعدة والدعم',
    'menu.helpSub': 'الأسئلة الشائعة',

    // Discover
    'discover.like': 'إعجاب',
    'discover.pass': 'تجاوز',
    'discover.viewProfile': 'عرض الملف',
    'discover.noMoreProfiles': 'لا مزيد من الملفات',
    'discover.changeFilters': 'غيّر الفلاتر أو عد لاحقاً',
    'discover.yearsExp': 'سنوات خبرة',
    'discover.perDay': '/يوم',
    'discover.all': 'الكل',

    // Matches
    'matches.connections': 'اتصالات',
    'matches.newMatches': 'تطابقات جديدة',
    'matches.conversations': 'المحادثات',
    'matches.noMatches': 'لا توجد تطابقات بعد',
    'matches.exploreLike': 'استكشف الملفات وأعجب بالمكوّنين',

    // Settings
    'settings.title': 'الإعدادات',
    'settings.account': 'الحساب',
    'settings.email': 'البريد الإلكتروني',
    'settings.emailSub': 'تغيير بريدك الإلكتروني',
    'settings.password': 'كلمة المرور',
    'settings.passwordSub': 'تغيير كلمة المرور',
    'settings.appearance': 'المظهر',
    'settings.darkMode': 'الوضع الداكن',
    'settings.darkModeSub': 'تغيير المظهر',
    'settings.language': 'اللغة',
    'settings.languageSub': 'اختر لغتك',
    'settings.about': 'حول',
    'settings.appVersion': 'الإصدار',
    'settings.licenses': 'التراخيص',
    'settings.licensesSub': 'تراخيص مفتوحة المصدر',
    'settings.selectLanguage': 'اختر اللغة',

    // Games
    'games.title': 'تمارين ذهنية',
    'games.subtitle': 'العب واكسب نقاط واستمتع!',
    'games.pointsAccumulated': 'نقاط مجمّعة',
    'games.play': 'العب',
    'games.locked': 'يتطلب اشتراكاً أعلى',
    'games.howToEarn': 'كيف تكسب النقاط؟',
    'games.winGame': 'فوز في لعبة: +1 نقطة',
    'games.publishPost': 'نشر منشور: +1 نقطة',
    'games.receiveLike': 'تلقي إعجاب: +5 نقاط',
    'games.shareApp': 'مشاركة WEECO LAB مع 5 جهات: +100 نقطة',

    // News
    'news.title': 'الأخبار',
    'news.recentTrainings': 'التكوينات الأخيرة',
    'news.latestNews': 'آخر الأخبار',
    'news.activeConversations': 'محادثات نشطة',
    'news.checkMatches': 'تفقد تطابقاتك وتبادل',

    // Posts
    'posts.noPost': 'لا توجد منشورات',

    // Booking
    'booking.title': 'الحجوزات',
    'booking.findAndBook': 'ابحث واحجز مكان تكوين',
    'booking.explore': 'استكشف',
    'booking.myBookings': 'حجوزاتي',
    'booking.filterByCity': 'فلترة حسب المدينة',
    'booking.filterByService': 'فلترة حسب الخدمة',
    'booking.all': 'الكل',
    'booking.allServices': 'الكل',
    'booking.available': 'متاح',
    'booking.availablePlural': 'متاحة',
    'booking.location': 'مكان',
    'booking.locations': 'أماكن',
    'booking.noLocation': 'لا يوجد مكان متاح',
    'booking.noLocationSub': 'لا يتطابق أي مكان مع معاييرك',
    'booking.book': 'احجز',
    'booking.noBooking': 'لا توجد حجوزات',
    'booking.noBookingSub': 'استكشف الأماكن وقم بأول حجز',
    'booking.confirm': 'تأكيد',
    'booking.participants': 'عدد المشاركين',
    'booking.maxCapacity': 'السعة القصوى:',
    'booking.places': 'مقاعد',
    'booking.notes': 'ملاحظات (اختياري)',
    'booking.confirmed': 'تم تأكيد الحجز',

    // Edit Profile
    'editProfile.title': 'تعديل الملف الشخصي',
    'editProfile.personalInfo': 'المعلومات الشخصية',
    'editProfile.fullName': 'الاسم الكامل',
    'editProfile.fullNamePlaceholder': 'اسمك الكامل',
    'editProfile.companyName': 'الشركة',
    'editProfile.companyNamePlaceholder': 'اسم شركتك',
    'editProfile.phone': 'الهاتف',
    'editProfile.phonePlaceholder': '+212 6XX XXX XXX',
    'editProfile.save': 'حفظ التعديلات',
    'editProfile.success': 'تم تحديث الملف',
    'editProfile.successSub': 'تم حفظ تعديلاتك.',
    'editProfile.noChanges': 'لا توجد تعديلات',
    'editProfile.noChangesSub': 'لم يتم تعديل أي حقل.',

    // Common
    'common.error': 'خطأ',
    'common.cancel': 'إلغاء',
    'common.save': 'حفظ',
    'common.delete': 'حذف',
    'common.back': 'رجوع',
    'common.places': 'مقاعد',
    'common.perDay': '/يوم',
    'common.onQuote': 'حسب العرض',
    'common.pending': 'قيد الانتظار',
    'common.confirmed': 'مؤكد',
    'common.cancelled': 'ملغى',
    'common.completed': 'مكتمل',
    'common.participant': 'مشارك',
    'common.participants': 'مشاركين',

    // Availability
    'availability.available': 'متاح',
    'availability.busy': 'مشغول',
    'availability.unavailable': 'غير متاح',
  },
};

const LANGUAGE_LABELS: Record<Language, string> = {
  fr: 'Francais',
  en: 'English',
  ar: 'العربية',
};

interface LanguageContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: (key: string) => string;
  isRTL: boolean;
  languageLabel: string;
  allLanguages: { code: Language; label: string }[];
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [language, setLang] = useState<Language>('fr');

  const isRTL = language === 'ar';

  const setLanguage = useCallback((lang: Language) => {
    setLang(lang);
    // Note: Full RTL support requires app restart for I18nManager
    // I18nManager.forceRTL(lang === 'ar');
  }, []);

  const t = useCallback((key: string): string => {
    return translations[language][key] || translations.fr[key] || key;
  }, [language]);

  const languageLabel = LANGUAGE_LABELS[language];

  const allLanguages = useMemo(() => [
    { code: 'fr' as Language, label: 'Francais' },
    { code: 'en' as Language, label: 'English' },
    { code: 'ar' as Language, label: 'العربية' },
  ], []);

  const value = useMemo(() => ({
    language, setLanguage, t, isRTL, languageLabel, allLanguages,
  }), [language, setLanguage, t, isRTL, languageLabel, allLanguages]);

  return (
    <LanguageContext.Provider value={value}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (!context) throw new Error('useLanguage must be used within LanguageProvider');
  return context;
}
