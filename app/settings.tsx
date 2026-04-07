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
import { GradientBackground } from '../components/layout/GradientBackground';
import { NeuCard } from '../components/ui/NeuCard';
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
    <SafeAreaView edges={['top']} style={s.container}>
      {/* Header */}
      <View style={s.header}>
        <Pressable style={s.backButton} onPress={() => router.back()}>
          <Ionicons name="chevron-back" size={24} color={colors.textPrimary} />
        </Pressable>
        <Text style={[s.headerTitle, { color: colors.textPrimary }]}>{t('settings.title')}</Text>
        <View style={{ width: 44 }} />
      </View>

      <ScrollView style={{ flex: 1 }} contentContainerStyle={{ paddingBottom: insets.bottom + 28, paddingHorizontal: 18 }} showsVerticalScrollIndicator={false}>
        {/* Account Section */}
        <Text style={[s.sectionTitle, { color: isDark ? '#5A6270' : '#7A8898' }]}>{t('settings.account')}</Text>
        <NeuCard style={s.section}>
          <Pressable style={[s.settingItem, { borderBottomColor: isDark ? colors.borderLight : 'rgba(180,190,204,0.2)' }]} onPress={() => showAlert(t('settings.email'), 'Coming soon.')}>
            <View style={[s.iconBg, { backgroundColor: isDark ? '#122212' : '#DCF3DD' }]}>
              <Ionicons name="mail" size={20} color="#4CAF50" />
            </View>
            <View style={s.settingInfo}>
              <Text style={[s.settingLabel, { color: colors.textPrimary }]}>{t('settings.email')}</Text>
              <Text style={[s.settingValue, { color: colors.textTertiary }]}>{t('settings.emailSub')}</Text>
            </View>
            <Ionicons name="chevron-forward" size={18} color={colors.textTertiary} />
          </Pressable>
          <Pressable style={[s.settingItem, { borderBottomWidth: 0 }]} onPress={() => showAlert(t('settings.password'), 'Coming soon.')}>
            <View style={[s.iconBg, { backgroundColor: isDark ? '#2A1A00' : '#FFE9C0' }]}>
              <Ionicons name="lock-closed" size={20} color="#F5A623" />
            </View>
            <View style={s.settingInfo}>
              <Text style={[s.settingLabel, { color: colors.textPrimary }]}>{t('settings.password')}</Text>
              <Text style={[s.settingValue, { color: colors.textTertiary }]}>{t('settings.passwordSub')}</Text>
            </View>
            <Ionicons name="chevron-forward" size={18} color={colors.textTertiary} />
          </Pressable>
        </NeuCard>

        {/* Appearance Section */}
        <Text style={[s.sectionTitle, { color: isDark ? '#5A6270' : '#7A8898' }]}>{t('settings.appearance')}</Text>
        <NeuCard style={s.section}>
          <View style={[s.settingItem, { borderBottomColor: isDark ? colors.borderLight : 'rgba(180,190,204,0.2)' }]}>
            <View style={[s.iconBg, { backgroundColor: isDark ? '#18102C' : '#E4DCF6' }]}>
              <Ionicons name="moon" size={20} color="#7C3AED" />
            </View>
            <View style={s.settingInfo}>
              <Text style={[s.settingLabel, { color: colors.textPrimary }]}>{t('settings.darkMode')}</Text>
              <Text style={[s.settingValue, { color: colors.textTertiary }]}>{t('settings.darkModeSub')}</Text>
            </View>
            <Switch
              value={isDark}
              onValueChange={handleToggleDark}
              trackColor={{ false: '#B8C2CC', true: '#4CAF50' }}
              thumbColor="#FFFFFF"
              ios_backgroundColor="#B8C2CC"
            />
          </View>
          <Pressable style={[s.settingItem, { borderBottomWidth: 0 }]} onPress={() => setLangModalVisible(true)}>
            <View style={[s.iconBg, { backgroundColor: isDark ? '#0C1828' : '#D6E6FA' }]}>
              <Ionicons name="language" size={20} color={theme.secondary} />
            </View>
            <View style={s.settingInfo}>
              <Text style={[s.settingLabel, { color: colors.textPrimary }]}>{t('settings.language')}</Text>
              <Text style={[s.settingValue, { color: colors.textTertiary }]}>{languageLabel}</Text>
            </View>
            <Ionicons name="chevron-forward" size={18} color={colors.textTertiary} />
          </Pressable>
        </NeuCard>

        {/* About Section */}
        <Text style={[s.sectionTitle, { color: isDark ? '#5A6270' : '#7A8898' }]}>{t('settings.about')}</Text>
        <NeuCard style={s.section}>
          <View style={[s.settingItem, { borderBottomColor: isDark ? colors.borderLight : 'rgba(180,190,204,0.2)' }]}>
            <View style={[s.iconBg, { backgroundColor: isDark ? '#122212' : '#DCF3DD' }]}>
              <Ionicons name="information-circle" size={20} color="#4CAF50" />
            </View>
            <View style={s.settingInfo}>
              <Text style={[s.settingLabel, { color: colors.textPrimary }]}>{t('settings.appVersion')}</Text>
              <Text style={[s.settingValue, { color: colors.textTertiary }]}>WEECO LAB v1.0.0</Text>
            </View>
          </View>
          <Pressable style={[s.settingItem, { borderBottomWidth: 0 }]} onPress={() => showAlert(t('settings.licenses'), 'Coming soon.')}>
            <View style={[s.iconBg, { backgroundColor: isDark ? '#2A1A00' : '#FFE9C0' }]}>
              <Ionicons name="document-text" size={20} color="#F5A623" />
            </View>
            <View style={s.settingInfo}>
              <Text style={[s.settingLabel, { color: colors.textPrimary }]}>{t('settings.licenses')}</Text>
              <Text style={[s.settingValue, { color: colors.textTertiary }]}>{t('settings.licensesSub')}</Text>
            </View>
            <Ionicons name="chevron-forward" size={18} color={colors.textTertiary} />
          </Pressable>
        </NeuCard>
      </ScrollView>

      {/* Language Selection Modal */}
      <Modal visible={langModalVisible} animationType="slide" transparent>
        <View style={m.overlay}>
          <NeuCard style={[m.container, { borderRadius: 0, borderTopLeftRadius: 28, borderTopRightRadius: 28 }]} elevated>
            <View style={[m.header, { borderBottomColor: isDark ? colors.borderLight : 'rgba(180,190,204,0.2)' }]}>
              <Text style={[m.title, { color: colors.textPrimary }]}>{t('settings.selectLanguage')}</Text>
              <Pressable onPress={() => setLangModalVisible(false)} style={[m.closeBtn, { backgroundColor: colors.surfaceTinted }]}>
                <Ionicons name="close" size={24} color={colors.textPrimary} />
              </Pressable>
            </View>
            <View style={{ padding: 20, gap: 12 }}>
              {allLanguages.map((lang) => (
                <Pressable
                  key={lang.code}
                  style={[
                    m.langOption,
                    {
                      backgroundColor: isDark ? '#1A1F26' : '#E0E5EC',
                      borderColor: language === lang.code ? '#4CAF50' : isDark ? colors.border : 'rgba(200,210,222,0.3)',
                      borderTopColor: language === lang.code ? '#4CAF50' : isDark ? colors.border : 'rgba(255,255,255,0.5)',
                      borderLeftColor: language === lang.code ? '#4CAF50' : isDark ? colors.border : 'rgba(255,255,255,0.4)',
                    },
                    language === lang.code && { borderWidth: 2 },
                  ]}
                  onPress={() => handleSelectLanguage(lang.code)}
                >
                  <Text style={[m.langText, { color: colors.textPrimary }]}>{lang.label}</Text>
                  {language === lang.code ? (
                    <Ionicons name="checkmark-circle" size={24} color="#4CAF50" />
                  ) : null}
                </Pressable>
              ))}
            </View>
          </NeuCard>
        </View>
      </Modal>
    </SafeAreaView>
    </GradientBackground>
  );
}

const s = StyleSheet.create({
  container: { flex: 1 },
  header: {
    flexDirection: 'row', alignItems: 'center',
    paddingHorizontal: 8, paddingVertical: 12,
  },
  backButton: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  headerTitle: { flex: 1, fontSize: 22, fontWeight: '700', textAlign: 'center' },
  sectionTitle: {
    fontSize: 12, fontWeight: '700', letterSpacing: 1.3, textTransform: 'uppercase',
    paddingHorizontal: 4, marginTop: 26, marginBottom: 12,
  },
  section: { borderRadius: 26 },
  settingItem: {
    flexDirection: 'row', alignItems: 'center',
    paddingVertical: 17, paddingHorizontal: 18, borderBottomWidth: 1,
    borderBottomColor: 'transparent', gap: 14,
  },
  iconBg: { width: 44, height: 44, borderRadius: 15, alignItems: 'center', justifyContent: 'center' },
  settingInfo: { flex: 1 },
  settingLabel: { fontSize: 16, fontWeight: '600' },
  settingValue: { fontSize: 12, marginTop: 2 },
});

const m = StyleSheet.create({
  overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' },
  container: {},
  header: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: 20, paddingTop: 22, paddingBottom: 14, borderBottomWidth: 1,
  },
  title: { fontSize: 19, fontWeight: '700' },
  closeBtn: { width: 38, height: 38, borderRadius: 19, alignItems: 'center', justifyContent: 'center' },
  langOption: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingVertical: 18, paddingHorizontal: 22, borderRadius: 18, borderWidth: 1.5,
  },
  langText: { fontSize: 17, fontWeight: '600' },
});
