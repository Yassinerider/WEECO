import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  Linking,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { theme } from '../constants/theme';
import { WeecoLabBanner } from '../components/ui/WeecoLabBanner';
import { GradientBackground } from '../components/layout/GradientBackground';

const FAQ_ITEMS = [
  { q: 'Comment fonctionne le matching ?', a: 'WEECO LAB utilise un algorithme intelligent qui analyse vos besoins en formation et les competences des formateurs pour vous proposer les profils les plus pertinents. Swipez a droite pour un match, a gauche pour passer.' },
  { q: 'Comment fonctionne le systeme de points ?', a: 'Gagnez des points en jouant aux jeux, publiant des posts, recevant des likes et partageant WEECO LAB. Utilisez vos points pour payer une partie de votre abonnement. Les points sont accumulables jusqu\'a 6 mois.' },
  { q: 'Puis-je changer mon abonnement ?', a: 'Oui, vous pouvez changer d\'abonnement a tout moment depuis la page Abonnements dans votre profil. Le changement prend effet au prochain cycle de facturation.' },
  { q: 'Pourquoi ne puis-je pas partager mes coordonnees ?', a: 'Pour proteger tous les utilisateurs, le partage de numeros de telephone et emails est interdit dans les messages. Utilisez la messagerie WEECO LAB pour communiquer en toute securite.' },
  { q: 'Comment contacter le support ?', a: 'Envoyez un email a contact@weeco-lab.com ou utilisez le formulaire ci-dessous. Notre equipe repond sous 24h.' },
];

export default function HelpScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const [expandedIndex, setExpandedIndex] = useState<number | null>(null);

  return (
    <GradientBackground>
    <SafeAreaView edges={['top']} style={styles.container}>
      <WeecoLabBanner />
      <View style={styles.header}>
        <Pressable style={styles.backButton} onPress={() => router.back()}>
          <Ionicons name="chevron-back" size={24} color={theme.textPrimary} />
        </Pressable>
        <Text style={styles.headerTitle}>Aide & Support</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView style={{ flex: 1 }} contentContainerStyle={{ paddingBottom: insets.bottom + 24 }} showsVerticalScrollIndicator={false}>
        {/* Hero */}
        <View style={styles.heroSection}>
          <View style={styles.heroIconBg}>
            <Ionicons name="help-buoy" size={36} color={theme.primary} />
          </View>
          <Text style={styles.heroTitle}>Comment pouvons-nous aider ?</Text>
          <Text style={styles.heroSubtitle}>Trouvez des reponses a vos questions ci-dessous</Text>
        </View>

        {/* FAQ */}
        <Text style={styles.sectionTitle}>QUESTIONS FREQUENTES</Text>
        <View style={styles.faqSection}>
          {FAQ_ITEMS.map((item, index) => (
            <Pressable
              key={index}
              style={styles.faqItem}
              onPress={() => setExpandedIndex(expandedIndex === index ? null : index)}
            >
              <View style={styles.faqHeader}>
                <Text style={styles.faqQuestion}>{item.q}</Text>
                <Ionicons name={expandedIndex === index ? 'chevron-up' : 'chevron-down'} size={18} color={theme.textTertiary} />
              </View>
              {expandedIndex === index ? (
                <Text style={styles.faqAnswer}>{item.a}</Text>
              ) : null}
            </Pressable>
          ))}
        </View>

        {/* Contact Section */}
        <Text style={styles.sectionTitle}>NOUS CONTACTER</Text>
        <View style={styles.contactSection}>
          <Pressable style={styles.contactItem} onPress={() => Linking.openURL('mailto:contact@weeco-lab.com')}>
            <View style={[styles.contactIconBg, { backgroundColor: theme.backgroundTertiary }]}>
              <Ionicons name="mail" size={22} color={theme.primary} />
            </View>
            <View style={styles.contactInfo}>
              <Text style={styles.contactLabel}>Email</Text>
              <Text style={styles.contactValue}>contact@weeco-lab.com</Text>
            </View>
            <Ionicons name="open-outline" size={18} color={theme.textTertiary} />
          </Pressable>
          <Pressable style={styles.contactItem} onPress={() => Linking.openURL('https://weeco-lab.com')}>
            <View style={[styles.contactIconBg, { backgroundColor: '#EFF6FF' }]}>
              <Ionicons name="globe" size={22} color={theme.secondary} />
            </View>
            <View style={styles.contactInfo}>
              <Text style={styles.contactLabel}>Site web</Text>
              <Text style={styles.contactValue}>weeco-lab.com</Text>
            </View>
            <Ionicons name="open-outline" size={18} color={theme.textTertiary} />
          </Pressable>
        </View>
      </ScrollView>
    </SafeAreaView>
    </GradientBackground>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 8, paddingVertical: 10, backgroundColor: theme.surface, borderBottomWidth: 1, borderBottomColor: theme.border },
  backButton: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  headerTitle: { flex: 1, fontSize: 17, fontWeight: '600', color: theme.textPrimary, textAlign: 'center' },
  heroSection: { alignItems: 'center', paddingVertical: 32 },
  heroIconBg: { width: 72, height: 72, borderRadius: 36, backgroundColor: theme.surfaceTinted, alignItems: 'center', justifyContent: 'center', marginBottom: 14 },
  heroTitle: { fontSize: 22, fontWeight: '700', color: theme.textPrimary },
  heroSubtitle: { fontSize: 14, color: theme.textSecondary, marginTop: 4 },
  sectionTitle: { fontSize: 12, fontWeight: '700', color: theme.textTertiary, letterSpacing: 1, paddingHorizontal: 20, marginTop: 8, marginBottom: 8 },
  faqSection: { marginHorizontal: 16, backgroundColor: theme.surface, borderRadius: 16, overflow: 'hidden', ...theme.shadows.card },
  faqItem: { paddingHorizontal: 16, paddingVertical: 16, borderBottomWidth: 1, borderBottomColor: theme.borderLight },
  faqHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12 },
  faqQuestion: { fontSize: 15, fontWeight: '600', color: theme.textPrimary, flex: 1 },
  faqAnswer: { fontSize: 14, lineHeight: 22, color: theme.textSecondary, marginTop: 10 },
  contactSection: { marginHorizontal: 16, backgroundColor: theme.surface, borderRadius: 16, overflow: 'hidden', ...theme.shadows.card },
  contactItem: { flexDirection: 'row', alignItems: 'center', paddingVertical: 14, paddingHorizontal: 16, borderBottomWidth: 1, borderBottomColor: theme.borderLight, gap: 12 },
  contactIconBg: { width: 44, height: 44, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  contactInfo: { flex: 1 },
  contactLabel: { fontSize: 15, fontWeight: '600', color: theme.textPrimary },
  contactValue: { fontSize: 13, color: theme.primary, fontWeight: '500', marginTop: 1 },
});
