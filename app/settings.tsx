import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  Switch,
  Platform,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons, MaterialIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import * as Haptics from 'expo-haptics';
import { theme } from '../constants/theme';
import { useAlert } from '../template';
import { WeecoLabBanner } from '../components/ui/WeecoLabBanner';

export default function SettingsScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { showAlert } = useAlert();
  const [darkMode, setDarkMode] = useState(false);
  const [language, setLanguage] = useState('Francais');

  const handleToggleDark = () => {
    if (Platform.OS !== 'web') Haptics.selectionAsync();
    setDarkMode(!darkMode);
    showAlert('Mode sombre', 'Le mode sombre sera disponible dans une prochaine mise a jour.');
  };

  const handleLanguage = () => {
    showAlert('Langue', 'Francais est actuellement la seule langue supportee. D\'autres langues arrivent bientot.');
  };

  return (
    <SafeAreaView edges={['top']} style={styles.container}>
      <WeecoLabBanner />
      <View style={styles.header}>
        <Pressable style={styles.backButton} onPress={() => router.back()}>
          <Ionicons name="chevron-back" size={24} color={theme.textPrimary} />
        </Pressable>
        <Text style={styles.headerTitle}>Parametres</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView style={{ flex: 1 }} contentContainerStyle={{ paddingBottom: insets.bottom + 24 }} showsVerticalScrollIndicator={false}>
        {/* Account Section */}
        <Text style={styles.sectionTitle}>COMPTE</Text>
        <View style={styles.section}>
          <Pressable style={styles.settingItem} onPress={() => showAlert('Modification', 'La modification de l\'email sera disponible prochainement.')}>
            <View style={[styles.iconBg, { backgroundColor: theme.backgroundTertiary }]}>
              <Ionicons name="mail" size={20} color={theme.primary} />
            </View>
            <View style={styles.settingInfo}>
              <Text style={styles.settingLabel}>Email</Text>
              <Text style={styles.settingValue}>Modifier votre email</Text>
            </View>
            <Ionicons name="chevron-forward" size={18} color={theme.textTertiary} />
          </Pressable>
          <Pressable style={styles.settingItem} onPress={() => showAlert('Mot de passe', 'La modification du mot de passe sera disponible prochainement.')}>
            <View style={[styles.iconBg, { backgroundColor: '#FFF7ED' }]}>
              <Ionicons name="lock-closed" size={20} color={theme.accent} />
            </View>
            <View style={styles.settingInfo}>
              <Text style={styles.settingLabel}>Mot de passe</Text>
              <Text style={styles.settingValue}>Changer votre mot de passe</Text>
            </View>
            <Ionicons name="chevron-forward" size={18} color={theme.textTertiary} />
          </Pressable>
        </View>

        {/* Appearance Section */}
        <Text style={styles.sectionTitle}>APPARENCE</Text>
        <View style={styles.section}>
          <View style={styles.settingItem}>
            <View style={[styles.iconBg, { backgroundColor: '#F5F3FF' }]}>
              <Ionicons name="moon" size={20} color="#7C3AED" />
            </View>
            <View style={styles.settingInfo}>
              <Text style={styles.settingLabel}>Mode sombre</Text>
              <Text style={styles.settingValue}>Bientot disponible</Text>
            </View>
            <Switch value={darkMode} onValueChange={handleToggleDark} trackColor={{ false: theme.border, true: theme.primaryLight }} thumbColor="#FFFFFF" />
          </View>
          <Pressable style={styles.settingItem} onPress={handleLanguage}>
            <View style={[styles.iconBg, { backgroundColor: '#EFF6FF' }]}>
              <Ionicons name="language" size={20} color={theme.secondary} />
            </View>
            <View style={styles.settingInfo}>
              <Text style={styles.settingLabel}>Langue</Text>
              <Text style={styles.settingValue}>{language}</Text>
            </View>
            <Ionicons name="chevron-forward" size={18} color={theme.textTertiary} />
          </Pressable>
        </View>

        {/* About Section */}
        <Text style={styles.sectionTitle}>A PROPOS</Text>
        <View style={styles.section}>
          <View style={styles.settingItem}>
            <View style={[styles.iconBg, { backgroundColor: theme.backgroundTertiary }]}>
              <Ionicons name="information-circle" size={20} color={theme.primary} />
            </View>
            <View style={styles.settingInfo}>
              <Text style={styles.settingLabel}>Version</Text>
              <Text style={styles.settingValue}>WEECO LAB v1.0.0</Text>
            </View>
          </View>
          <Pressable style={styles.settingItem} onPress={() => showAlert('Licences', 'Les licences open source seront affichees ici.')}>
            <View style={[styles.iconBg, { backgroundColor: '#FFFBEB' }]}>
              <Ionicons name="document-text" size={20} color={theme.gold} />
            </View>
            <View style={styles.settingInfo}>
              <Text style={styles.settingLabel}>Licences</Text>
              <Text style={styles.settingValue}>Licences open source</Text>
            </View>
            <Ionicons name="chevron-forward" size={18} color={theme.textTertiary} />
          </Pressable>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: theme.background },
  header: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 8, paddingVertical: 10, backgroundColor: theme.surface, borderBottomWidth: 1, borderBottomColor: theme.border },
  backButton: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  headerTitle: { flex: 1, fontSize: 17, fontWeight: '600', color: theme.textPrimary, textAlign: 'center' },
  sectionTitle: { fontSize: 12, fontWeight: '700', color: theme.textTertiary, letterSpacing: 1, paddingHorizontal: 20, marginTop: 24, marginBottom: 8 },
  section: { backgroundColor: theme.surface, marginHorizontal: 16, borderRadius: 16, overflow: 'hidden', ...theme.shadows.card },
  settingItem: { flexDirection: 'row', alignItems: 'center', paddingVertical: 14, paddingHorizontal: 16, borderBottomWidth: 1, borderBottomColor: theme.borderLight, gap: 12 },
  iconBg: { width: 40, height: 40, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  settingInfo: { flex: 1 },
  settingLabel: { fontSize: 15, fontWeight: '600', color: theme.textPrimary },
  settingValue: { fontSize: 12, color: theme.textTertiary, marginTop: 1 },
});
