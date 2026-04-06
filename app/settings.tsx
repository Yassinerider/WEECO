import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  Switch,
  Platform,
  Modal,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons, MaterialIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import * as Haptics from 'expo-haptics';
import { theme } from '../constants/theme';
import { useAlert } from '../template';
import { WeecoLabBanner } from '../components/ui/WeecoLabBanner';
import { GradientBackground } from '../components/layout/GradientBackground';
import { useTheme } from '../contexts/ThemeContext';
import { useLanguage, Language } from '../contexts/LanguageContext';

export default function SettingsScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { showAlert } = useAlert();
  const { isDark, toggleTheme, colors } = useTheme();
  const { t, language, setLanguage, allLanguages, languageLabel } = useLanguage();

  const [langModalVisible, setLangModalVisible] = useState(false);

  const handleToggleDark = () => {
    if (Platform.OS !== 'web') Haptics.selectionAsync();
    toggleTheme();
  };

  const handleSelectLanguage = (lang: Language) => {
    if (Platform.OS !== 'web') Haptics.selectionAsync();
    setLanguage(lang);
    setLangModalVisible(false);
  };

  return (
    <GradientBackground>
    <SafeAreaView edges={['top']} style={styles.container}>
      <WeecoLabBanner />
      <View style={[styles.header, { backgroundColor: colors.surface, borderBottomColor: colors.border }]}>
        <Pressable style={styles.backButton} onPress={() => router.back()}>
          <Ionicons name="chevron-back" size={24} color={colors.textPrimary} />
        </Pressable>
        <Text style={[styles.headerTitle, { color: colors.textPrimary }]}>{t('settings.title')}</Text>
        <View style={{ width: 40 }} />
      </View>

      <ScrollView style={{ flex: 1 }} contentContainerStyle={{ paddingBottom: insets.bottom + 24 }} showsVerticalScrollIndicator={false}>
        {/* Account Section */}
        <Text style={[styles.sectionTitle, { color: colors.textTertiary }]}>{t('settings.account')}</Text>
        <View style={[styles.section, { backgroundColor: colors.surface, ...shadows }]}>
          <Pressable style={[styles.settingItem, { borderBottomColor: colors.borderLight }]} onPress={() => showAlert(t('settings.email'), 'Coming soon.')}>
            <View style={[styles.iconBg, { backgroundColor: colors.backgroundTertiary }]}>
              <Ionicons name="mail" size={20} color={theme.primary} />
            </View>
            <View style={styles.settingInfo}>
              <Text style={[styles.settingLabel, { color: colors.textPrimary }]}>{t('settings.email')}</Text>
              <Text style={[styles.settingValue, { color: colors.textTertiary }]}>{t('settings.emailSub')}</Text>
            </View>
            <Ionicons name="chevron-forward" size={18} color={colors.textTertiary} />
          </Pressable>
          <Pressable style={[styles.settingItem, { borderBottomColor: colors.borderLight }]} onPress={() => showAlert(t('settings.password'), 'Coming soon.')}>
            <View style={[styles.iconBg, { backgroundColor: isDark ? '#2A1F00' : '#FFF7ED' }]}>
              <Ionicons name="lock-closed" size={20} color={theme.accent} />
            </View>
            <View style={styles.settingInfo}>
              <Text style={[styles.settingLabel, { color: colors.textPrimary }]}>{t('settings.password')}</Text>
              <Text style={[styles.settingValue, { color: colors.textTertiary }]}>{t('settings.passwordSub')}</Text>
            </View>
            <Ionicons name="chevron-forward" size={18} color={colors.textTertiary} />
          </Pressable>
        </View>

        {/* Appearance Section */}
        <Text style={[styles.sectionTitle, { color: colors.textTertiary }]}>{t('settings.appearance')}</Text>
        <View style={[styles.section, { backgroundColor: colors.surface, ...shadows }]}>
          <View style={[styles.settingItem, { borderBottomColor: colors.borderLight }]}>
            <View style={[styles.iconBg, { backgroundColor: isDark ? '#1A1030' : '#F5F3FF' }]}>
              <Ionicons name="moon" size={20} color="#7C3AED" />
            </View>
            <View style={styles.settingInfo}>
              <Text style={[styles.settingLabel, { color: colors.textPrimary }]}>{t('settings.darkMode')}</Text>
              <Text style={[styles.settingValue, { color: colors.textTertiary }]}>{t('settings.darkModeSub')}</Text>
            </View>
            <Switch
              value={isDark}
              onValueChange={handleToggleDark}
              trackColor={{ false: colors.border, true: theme.primary }}
              thumbColor="#FFFFFF"
              ios_backgroundColor={colors.border}
            />
          </View>
          <Pressable style={[styles.settingItem, { borderBottomColor: colors.borderLight }]} onPress={() => setLangModalVisible(true)}>
            <View style={[styles.iconBg, { backgroundColor: isDark ? '#0A1A2A' : '#EFF6FF' }]}>
              <Ionicons name="language" size={20} color={theme.secondary} />
            </View>
            <View style={styles.settingInfo}>
              <Text style={[styles.settingLabel, { color: colors.textPrimary }]}>{t('settings.language')}</Text>
              <Text style={[styles.settingValue, { color: colors.textTertiary }]}>{languageLabel}</Text>
            </View>
            <Ionicons name="chevron-forward" size={18} color={colors.textTertiary} />
          </Pressable>
        </View>

        {/* About Section */}
        <Text style={[styles.sectionTitle, { color: colors.textTertiary }]}>{t('settings.about')}</Text>
        <View style={[styles.section, { backgroundColor: colors.surface, ...shadows }]}>
          <View style={[styles.settingItem, { borderBottomColor: colors.borderLight }]}>
            <View style={[styles.iconBg, { backgroundColor: colors.backgroundTertiary }]}>
              <Ionicons name="information-circle" size={20} color={theme.primary} />
            </View>
            <View style={styles.settingInfo}>
              <Text style={[styles.settingLabel, { color: colors.textPrimary }]}>{t('settings.appVersion')}</Text>
              <Text style={[styles.settingValue, { color: colors.textTertiary }]}>WEECO LAB v1.0.0</Text>
            </View>
          </View>
          <Pressable style={[styles.settingItem, { borderBottomColor: colors.borderLight }]} onPress={() => showAlert(t('settings.licenses'), 'Coming soon.')}>
            <View style={[styles.iconBg, { backgroundColor: isDark ? '#2A2200' : '#FFFBEB' }]}>
              <Ionicons name="document-text" size={20} color={theme.gold} />
            </View>
            <View style={styles.settingInfo}>
              <Text style={[styles.settingLabel, { color: colors.textPrimary }]}>{t('settings.licenses')}</Text>
              <Text style={[styles.settingValue, { color: colors.textTertiary }]}>{t('settings.licensesSub')}</Text>
            </View>
            <Ionicons name="chevron-forward" size={18} color={colors.textTertiary} />
          </Pressable>
        </View>
      </ScrollView>

      {/* Language Selection Modal */}
      <Modal visible={langModalVisible} animationType="slide" transparent>
        <View style={modalStyles.overlay}>
          <View style={[modalStyles.container, { backgroundColor: colors.surface }]}>
            <View style={[modalStyles.header, { borderBottomColor: colors.borderLight }]}>
              <Text style={[modalStyles.title, { color: colors.textPrimary }]}>{t('settings.selectLanguage')}</Text>
              <Pressable onPress={() => setLangModalVisible(false)} style={[modalStyles.closeBtn, { backgroundColor: colors.backgroundTertiary }]}>
                <Ionicons name="close" size={24} color={colors.textPrimary} />
              </Pressable>
            </View>
            <View style={{ padding: 20, gap: 10 }}>
              {allLanguages.map((lang) => (
                <Pressable
                  key={lang.code}
                  style={[
                    modalStyles.langOption,
                    { backgroundColor: colors.backgroundTertiary, borderColor: language === lang.code ? theme.primary : colors.border },
                    language === lang.code && { borderWidth: 2 },
                  ]}
                  onPress={() => handleSelectLanguage(lang.code)}
                >
                  <Text style={[modalStyles.langText, { color: colors.textPrimary }]}>{lang.label}</Text>
                  {language === lang.code ? (
                    <Ionicons name="checkmark-circle" size={22} color={theme.primary} />
                  ) : null}
                </Pressable>
              ))}
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
    </GradientBackground>
  );
}

const shadows = Platform.select({
  ios: { shadowColor: '#1A3320', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.08, shadowRadius: 8 },
  android: { elevation: 3 },
  default: {},
}) || {};

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 8, paddingVertical: 10, borderBottomWidth: 1 },
  backButton: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  headerTitle: { flex: 1, fontSize: 17, fontWeight: '600', textAlign: 'center' },
  sectionTitle: { fontSize: 12, fontWeight: '700', letterSpacing: 1, paddingHorizontal: 20, marginTop: 24, marginBottom: 8 },
  section: { marginHorizontal: 16, borderRadius: 16, overflow: 'hidden' },
  settingItem: { flexDirection: 'row', alignItems: 'center', paddingVertical: 14, paddingHorizontal: 16, borderBottomWidth: 1, gap: 12 },
  iconBg: { width: 40, height: 40, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  settingInfo: { flex: 1 },
  settingLabel: { fontSize: 15, fontWeight: '600' },
  settingValue: { fontSize: 12, marginTop: 1 },
});

const modalStyles = StyleSheet.create({
  overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' },
  container: { borderTopLeftRadius: 24, borderTopRightRadius: 24 },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 20, paddingTop: 20, paddingBottom: 12, borderBottomWidth: 1 },
  title: { fontSize: 18, fontWeight: '700' },
  closeBtn: { width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
  langOption: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: 16, paddingHorizontal: 20, borderRadius: 14, borderWidth: 1.5 },
  langText: { fontSize: 16, fontWeight: '600' },
});
