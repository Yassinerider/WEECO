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
import { WeecoLabBanner } from '../components/ui/WeecoLabBanner';
import { GradientBackground } from '../components/layout/GradientBackground';

export default function NotificationsSettingsScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const [newMatch, setNewMatch] = useState(true);
  const [newMessage, setNewMessage] = useState(true);
  const [points, setPoints] = useState(true);
  const [articles, setArticles] = useState(false);
  const [marketing, setMarketing] = useState(false);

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
        <Text style={styles.headerTitle}>Notifications</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView style={{ flex: 1 }} contentContainerStyle={{ paddingBottom: insets.bottom + 24 }} showsVerticalScrollIndicator={false}>
        <Text style={styles.sectionTitle}>ACTIVITE</Text>
        <View style={styles.section}>
          <View style={styles.settingItem}>
            <View style={[styles.iconBg, { backgroundColor: theme.backgroundTertiary }]}>
              <Ionicons name="heart" size={20} color={theme.primary} />
            </View>
            <View style={styles.settingInfo}>
              <Text style={styles.settingLabel}>Nouveaux matches</Text>
              <Text style={styles.settingValue}>Recevez une alerte a chaque nouveau match</Text>
            </View>
            <Switch value={newMatch} onValueChange={() => toggleSwitch(setNewMatch, newMatch)} trackColor={{ false: theme.border, true: theme.primaryLight }} thumbColor="#FFFFFF" />
          </View>
          <View style={styles.settingItem}>
            <View style={[styles.iconBg, { backgroundColor: '#EFF6FF' }]}>
              <Ionicons name="chatbubble" size={20} color={theme.secondary} />
            </View>
            <View style={styles.settingInfo}>
              <Text style={styles.settingLabel}>Messages</Text>
              <Text style={styles.settingValue}>Nouveaux messages de vos matches</Text>
            </View>
            <Switch value={newMessage} onValueChange={() => toggleSwitch(setNewMessage, newMessage)} trackColor={{ false: theme.border, true: theme.primaryLight }} thumbColor="#FFFFFF" />
          </View>
          <View style={styles.settingItem}>
            <View style={[styles.iconBg, { backgroundColor: '#FFFBEB' }]}>
              <Ionicons name="star" size={20} color={theme.gold} />
            </View>
            <View style={styles.settingInfo}>
              <Text style={styles.settingLabel}>Points gagnes</Text>
              <Text style={styles.settingValue}>Notification quand vous gagnez des points</Text>
            </View>
            <Switch value={points} onValueChange={() => toggleSwitch(setPoints, points)} trackColor={{ false: theme.border, true: theme.primaryLight }} thumbColor="#FFFFFF" />
          </View>
        </View>

        <Text style={styles.sectionTitle}>CONTENU</Text>
        <View style={styles.section}>
          <View style={styles.settingItem}>
            <View style={[styles.iconBg, { backgroundColor: '#FFF7ED' }]}>
              <Ionicons name="document-text" size={20} color={theme.accent} />
            </View>
            <View style={styles.settingInfo}>
              <Text style={styles.settingLabel}>Nouveaux articles</Text>
              <Text style={styles.settingValue}>Articles publies par vos formateurs</Text>
            </View>
            <Switch value={articles} onValueChange={() => toggleSwitch(setArticles, articles)} trackColor={{ false: theme.border, true: theme.primaryLight }} thumbColor="#FFFFFF" />
          </View>
          <View style={styles.settingItem}>
            <View style={[styles.iconBg, { backgroundColor: '#F5F3FF' }]}>
              <Ionicons name="megaphone" size={20} color="#7C3AED" />
            </View>
            <View style={styles.settingInfo}>
              <Text style={styles.settingLabel}>Offres et promotions</Text>
              <Text style={styles.settingValue}>Actualites et offres WEECO LAB</Text>
            </View>
            <Switch value={marketing} onValueChange={() => toggleSwitch(setMarketing, marketing)} trackColor={{ false: theme.border, true: theme.primaryLight }} thumbColor="#FFFFFF" />
          </View>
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
