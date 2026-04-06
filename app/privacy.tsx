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
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import * as Haptics from 'expo-haptics';
import { theme } from '../constants/theme';
import { useAlert } from '../template';
import { WeecoLabBanner } from '../components/ui/WeecoLabBanner';
import { GradientBackground } from '../components/layout/GradientBackground';

export default function PrivacyScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { showAlert } = useAlert();
  const [profileVisible, setProfileVisible] = useState(true);
  const [activityStatus, setActivityStatus] = useState(true);
  const [dataSharing, setDataSharing] = useState(false);

  const toggleSwitch = (setter: (v: boolean) => void, current: boolean) => {
    if (Platform.OS !== 'web') Haptics.selectionAsync();
    setter(!current);
  };

  return (
    <GradientBackground>
    <SafeAreaView edges={['top']} style={styles.container}>
      <WeecoLabBanner />
      <View style={styles.header}>
        <Pressable style={styles.backButton} onPress={() => router.back()}>
          <Ionicons name="chevron-back" size={24} color={theme.textPrimary} />
        </Pressable>
        <Text style={styles.headerTitle}>Confidentialite</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView style={{ flex: 1 }} contentContainerStyle={{ paddingBottom: insets.bottom + 24 }} showsVerticalScrollIndicator={false}>
        <Text style={styles.sectionTitle}>VISIBILITE</Text>
        <View style={styles.section}>
          <View style={styles.settingItem}>
            <View style={[styles.iconBg, { backgroundColor: theme.backgroundTertiary }]}>
              <Ionicons name="eye" size={20} color={theme.primary} />
            </View>
            <View style={styles.settingInfo}>
              <Text style={styles.settingLabel}>Profil visible</Text>
              <Text style={styles.settingValue}>Les formateurs/entreprises peuvent vous trouver</Text>
            </View>
            <Switch value={profileVisible} onValueChange={() => toggleSwitch(setProfileVisible, profileVisible)} trackColor={{ false: theme.border, true: theme.primaryLight }} thumbColor="#FFFFFF" />
          </View>
          <View style={styles.settingItem}>
            <View style={[styles.iconBg, { backgroundColor: '#EFF6FF' }]}>
              <Ionicons name="pulse" size={20} color={theme.secondary} />
            </View>
            <View style={styles.settingInfo}>
              <Text style={styles.settingLabel}>Statut en ligne</Text>
              <Text style={styles.settingValue}>Montrer quand vous etes actif</Text>
            </View>
            <Switch value={activityStatus} onValueChange={() => toggleSwitch(setActivityStatus, activityStatus)} trackColor={{ false: theme.border, true: theme.primaryLight }} thumbColor="#FFFFFF" />
          </View>
        </View>

        <Text style={styles.sectionTitle}>DONNEES</Text>
        <View style={styles.section}>
          <View style={styles.settingItem}>
            <View style={[styles.iconBg, { backgroundColor: '#FFFBEB' }]}>
              <Ionicons name="analytics" size={20} color={theme.gold} />
            </View>
            <View style={styles.settingInfo}>
              <Text style={styles.settingLabel}>Partage de donnees</Text>
              <Text style={styles.settingValue}>Donnees anonymes pour ameliorer le service</Text>
            </View>
            <Switch value={dataSharing} onValueChange={() => toggleSwitch(setDataSharing, dataSharing)} trackColor={{ false: theme.border, true: theme.primaryLight }} thumbColor="#FFFFFF" />
          </View>
          <Pressable style={styles.settingItem} onPress={() => showAlert('Donnees', 'Vous pouvez telecharger une copie de vos donnees. Cette fonctionnalite sera disponible prochainement.')}>
            <View style={[styles.iconBg, { backgroundColor: '#FFF7ED' }]}>
              <Ionicons name="download" size={20} color={theme.accent} />
            </View>
            <View style={styles.settingInfo}>
              <Text style={styles.settingLabel}>Telecharger mes donnees</Text>
              <Text style={styles.settingValue}>Obtenez une copie de vos donnees</Text>
            </View>
            <Ionicons name="chevron-forward" size={18} color={theme.textTertiary} />
          </Pressable>
          <Pressable style={styles.settingItem} onPress={() => showAlert('Suppression', 'La suppression de compte est irreversible. Contactez-nous a contact@weeco-lab.com pour proceder.', [{ text: 'Compris', style: 'cancel' }])}>
            <View style={[styles.iconBg, { backgroundColor: '#FEF2F2' }]}>
              <Ionicons name="trash" size={20} color={theme.error} />
            </View>
            <View style={styles.settingInfo}>
              <Text style={[styles.settingLabel, { color: theme.error }]}>Supprimer mon compte</Text>
              <Text style={styles.settingValue}>Suppression definitive de vos donnees</Text>
            </View>
            <Ionicons name="chevron-forward" size={18} color={theme.textTertiary} />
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
  sectionTitle: { fontSize: 12, fontWeight: '700', color: theme.textTertiary, letterSpacing: 1, paddingHorizontal: 20, marginTop: 24, marginBottom: 8 },
  section: { backgroundColor: theme.surface, marginHorizontal: 16, borderRadius: 16, overflow: 'hidden', ...theme.shadows.card },
  settingItem: { flexDirection: 'row', alignItems: 'center', paddingVertical: 14, paddingHorizontal: 16, borderBottomWidth: 1, borderBottomColor: theme.borderLight, gap: 12 },
  iconBg: { width: 40, height: 40, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  settingInfo: { flex: 1 },
  settingLabel: { fontSize: 15, fontWeight: '600', color: theme.textPrimary },
  settingValue: { fontSize: 12, color: theme.textTertiary, marginTop: 1 },
});
