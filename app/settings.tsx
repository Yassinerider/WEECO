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
import { Ionicons } from '@expo/vector-icons';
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
  const { isDark, toggleTheme, colors, shadows } = useTheme();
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
      {/* Header */}
      <View style={styles.header}>
        <Pressable style={styles.backButton} onPress={() => router.back()}>
          <Ionicons name="chevron-back" size={24} color={colors.textPrimary} />
        </Pressable>
        <Text style={[styles.headerTitle, { color: colors.textPrimary }]}>{t('settings.title')}</Text>
        <View style={{ width: 44 }} />
      </View>

      <ScrollView style={{ flex: 1 }} contentContainerStyle={{ paddingBottom: insets.bottom + 24, paddingHorizontal: 16 }} showsVerticalScrollIndicator={false}>
        {/* Account Section */}
        <Text style={[styles.sectionTitle, { color: isDark ? '#5A6270' : '#7A8494' }]}>{t('settings.account')}</Text>
        <View style={[styles.section, { backgroundColor: colors.surface, ...shadows.neumorphic }]}>
          <Pressable style={[styles.settingItem, { borderBottomColor: colors.borderLight }]} onPress={() => showAlert(t('settings.email'), 'Coming soon.')}>
            <View style={[styles.iconBg, { backgroundColor: isDark ? '#122212' : '#E0F2E0' }]}>
              <Ionicons name="mail" size={20} color={theme.primary} />
            </View>
            <View style={styles.settingInfo}>
              <Text style={[styles.settingLabel, { color: colors.textPrimary }]}>{t('settings.email')}</Text>
              <Text style={[styles.settingValue, { color: colors.textTertiary }]}>{t('settings.emailSub')}</Text>
            </View>
            <Ionicons name="chevron-forward" size={18} color={colors.textTertiary} />
          </Pressable>
          <Pressable style={[styles.settingItem, { borderBottomWidth: 0 }]} onPress={() => showAlert(t('settings.password'), 'Coming soon.')}>
            <View style={[styles.iconBg, { backgroundColor: isDark ? '#2A1A00' : '#FFF0D8' }]}>
              <Ionicons name="lock-closed" size={20} color="#F5A623" />
            </View>
            <View style={styles.settingInfo}>
              <Text style={[styles.settingLabel, { color: colors.textPrimary }]}>{t('settings.password')}</Text>
              <Text style={[styles.settingValue, { color: colors.textTertiary }]}>{t('settings.passwordSub')}</Text>
            </View>
            <Ionicons name="chevron-forward" size={18} color={colors.textTertiary} />
          </Pressable>
        </View>

        {/* Appearance Section */}
        <Text style={[styles.sectionTitle, { color: isDark ? '#5A6270' : '#7A8494' }]}>{t('settings.appearance')}</Text>
        <View style={[styles.section, { backgroundColor: colors.surface, ...shadows.neumorphic }]}>
          <View style={[styles.settingItem, { borderBottomColor: colors.borderLight }]}>
            <View style={[styles.iconBg, { backgroundColor: isDark ? '#18102C' : '#EDE8F8' }]}>
              <Ionicons name="moon" size={20} color="#7C3AED" />
            </View>
            <View style={styles.settingInfo}>
              <Text style={[styles.settingLabel, { color: colors.textPrimary }]}>{t('settings.darkMode')}</Text>
              <Text style={[styles.settingValue, { color: colors.textTertiary }]}>{t('settings.darkModeSub')}</Text>
            </View>
            <Switch
              value={isDark}
              onValueChange={handleToggleDark}
              trackColor={{ false: '#C0C8D0', true: theme.primary }}
              thumbColor="#FFFFFF"
              ios_backgroundColor="#C0C8D0"
            />
          </View>
          <Pressable style={[styles.settingItem, { borderBottomWidth: 0 }]} onPress={() => setLangModalVisible(true)}>
            <View style={[styles.iconBg, { backgroundColor: isDark ? '#0C1828' : '#E0ECFA' }]}>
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
        <Text style={[styles.sectionTitle, { color: isDark ? '#5A6270' : '#7A8494' }]}>{t('settings.about')}</Text>
        <View style={[styles.section, { backgroundColor: colors.surface, ...shadows.neumorphic }]}>
          <View style={[styles.settingItem, { borderBottomColor: colors.borderLight }]}>
            <View style={[styles.iconBg, { backgroundColor: isDark ? '#122212' : '#E0F2E0' }]}>
              <Ionicons name="information-circle" size={20} color={theme.primary} />
            </View>
            <View style={styles.settingInfo}>
              <Text style={[styles.settingLabel, { color: colors.textPrimary }]}>{t('settings.appVersion')}</Text>
              <Text style={[styles.settingValue, { color: colors.textTertiary }]}>WEECO LAB v1.0.0</Text>
            </View>
          </View>
          <Pressable style={[styles.settingItem, { borderBottomWidth: 0 }]} onPress={() => showAlert(t('settings.licenses'), 'Coming soon.')}>
            <View style={[styles.iconBg, { backgroundColor: isDark ? '#2A1A00' : '#FFF0D8' }]}>
              <Ionicons name="document-text" size={20} color="#F5A623" />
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
          <View style={[modalStyles.container, { backgroundColor: colors.surface, ...shadows.modal }]}>
            <View style={[modalStyles.header, { borderBottomColor: colors.borderLight }]}>
              <Text style={[modalStyles.title, { color: colors.textPrimary }]}>{t('settings.selectLanguage')}</Text>
              <Pressable onPress={() => setLangModalVisible(false)} style={[modalStyles.closeBtn, { backgroundColor: colors.surfaceTinted }]}>
                <Ionicons name="close" size={24} color={colors.textPrimary} />
              </Pressable>
            </View>
            <View style={{ padding: 20, gap: 10 }}>
              {allLanguages.map((lang) => (
                <Pressable
                  key={lang.code}
                  style={[
                    modalStyles.langOption,
                    { backgroundColor: colors.surfaceTinted, borderColor: language === lang.code ? theme.primary : colors.border },
                    language === lang.code && { borderWidth: 2 },
                  ]}
                  onPress={() => handleSelectLanguage(lang.code)}
                >
                  <Text style={[modalStyles.langText, { color: colors.textPrimary }]}>{lang.label}</Text>
                  {language === lang.code ? (
                    <Ionicons name="checkmark-circle" size={24} color={theme.primary} />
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

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    flexDirection: 'row', alignItems: 'center',
    paddingHorizontal: 8, paddingVertical: 10,
  },
  backButton: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  headerTitle: { flex: 1, fontSize: 20, fontWeight: '700', textAlign: 'center' },
  sectionTitle: {
    fontSize: 12, fontWeight: '700', letterSpacing: 1.2, textTransform: 'uppercase',
    paddingHorizontal: 4, marginTop: 24, marginBottom: 10,
  },
  section: { borderRadius: 22, overflow: 'hidden' },
  settingItem: {
    flexDirection: 'row', alignItems: 'center',
    paddingVertical: 15, paddingHorizontal: 16, borderBottomWidth: 1,
    borderBottomColor: 'transparent', gap: 12,
  },
  iconBg: { width: 42, height: 42, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  settingInfo: { flex: 1 },
  settingLabel: { fontSize: 15, fontWeight: '600' },
  settingValue: { fontSize: 12, marginTop: 2 },
});

const modalStyles = StyleSheet.create({
  overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' },
  container: { borderTopLeftRadius: 28, borderTopRightRadius: 28 },
  header: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: 20, paddingTop: 20, paddingBottom: 12, borderBottomWidth: 1,
  },
  title: { fontSize: 18, fontWeight: '700' },
  closeBtn: { width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
  langOption: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingVertical: 16, paddingHorizontal: 20, borderRadius: 16, borderWidth: 1.5,
  },
  langText: { fontSize: 16, fontWeight: '600' },
});
