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
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import * as Haptics from 'expo-haptics';
import { theme } from '../constants/theme';
import { useAlert } from '../template';
import { GradientBackground } from '../components/layout/GradientBackground';
import { NeuCard } from '../components/ui/NeuCard';
import { useTheme, AccentColor, ACCENT_PALETTES } from '../contexts/ThemeContext';
import { useLanguage, Language } from '../contexts/LanguageContext';

export default function SettingsScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { showAlert } = useAlert();
  const { isDark, toggleTheme, colors, isGlass, isDarkGlass, toggleVisualStyle, accentColor, accent, setAccentColor } = useTheme();
  const { t, language, setLanguage, allLanguages, languageLabel } = useLanguage();

  const [langModalVisible, setLangModalVisible] = useState(false);

  const cardR = isGlass ? 30 : 22;
  const iconR = isGlass ? 16 : 14;

  const glassBorder = isDarkGlass ? 'rgba(255,255,255,0.06)' : isGlass ? 'rgba(190,200,215,0.15)' : isDark ? 'rgba(255,255,255,0.03)' : 'rgba(180,190,206,0.25)';
  const glassPressBg = isDarkGlass ? 'rgba(255,255,255,0.05)' : isDark ? '#252928' : isGlass ? 'rgba(200,210,225,0.20)' : 'rgba(210,218,228,0.5)';

  const handleToggleDark = () => {
    if (Platform.OS !== 'web') Haptics.selectionAsync();
    toggleTheme();
  };
  const handleToggleStyle = () => {
    if (Platform.OS !== 'web') Haptics.selectionAsync();
    toggleVisualStyle();
  };
  const handleSelectLanguage = (lang: Language) => {
    if (Platform.OS !== 'web') Haptics.selectionAsync();
    setLanguage(lang);
    setLangModalVisible(false);
  };

  // Colored icon background helper
  const iconBg = (lightBg: string, darkBg: string) =>
    isDarkGlass ? darkBg : isDark ? darkBg : isGlass ? lightBg : lightBg;

  return (
    <GradientBackground>
    <SafeAreaView edges={['top']} style={s.container}>
      <View style={s.header}>
        <Pressable style={s.backBtn} onPress={() => router.back()}>
          <Ionicons name="chevron-back" size={24} color={colors.textPrimary} />
        </Pressable>
        <Text style={[s.headerTitle, { color: colors.textPrimary }]}>{t('settings.title')}</Text>
        <View style={{ width: 44 }} />
      </View>

      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{ paddingBottom: insets.bottom + 28, paddingHorizontal: 20 }}
        showsVerticalScrollIndicator={false}
      >
        {/* Account */}
        <Text style={[s.sectionTitle, { color: isDarkGlass ? 'rgba(255,255,255,0.30)' : isDark ? '#585F6A' : '#7A8494' }]}>{t('settings.account')}</Text>
        <NeuCard style={{ borderRadius: cardR }}>
          <Pressable
            style={({ pressed }) => [s.row, { borderBottomColor: glassBorder }, pressed && { backgroundColor: glassPressBg }]}
            onPress={() => showAlert(t('settings.email'), 'Coming soon.')}
          >
            <View style={[s.iconBg, { backgroundColor: iconBg('rgba(76,175,80,0.12)', '#122212'), borderRadius: iconR }]}>
              <Ionicons name="mail" size={18} color="#4CAF50" />
            </View>
            <View style={s.rowInfo}>
              <Text style={[s.rowLabel, { color: colors.textPrimary }]}>{t('settings.email')}</Text>
              <Text style={[s.rowValue, { color: colors.textTertiary }]}>{t('settings.emailSub')}</Text>
            </View>
            <Ionicons name="chevron-forward" size={16} color={colors.textTertiary} />
          </Pressable>
          <Pressable
            style={({ pressed }) => [s.row, { borderBottomWidth: 0 }, pressed && { backgroundColor: glassPressBg }]}
            onPress={() => showAlert(t('settings.password'), 'Coming soon.')}
          >
            <View style={[s.iconBg, { backgroundColor: iconBg('rgba(245,166,35,0.12)', '#2A1A00'), borderRadius: iconR }]}>
              <Ionicons name="lock-closed" size={18} color="#F5A623" />
            </View>
            <View style={s.rowInfo}>
              <Text style={[s.rowLabel, { color: colors.textPrimary }]}>{t('settings.password')}</Text>
              <Text style={[s.rowValue, { color: colors.textTertiary }]}>{t('settings.passwordSub')}</Text>
            </View>
            <Ionicons name="chevron-forward" size={16} color={colors.textTertiary} />
          </Pressable>
        </NeuCard>

        {/* Appearance */}
        <Text style={[s.sectionTitle, { color: isDarkGlass ? 'rgba(255,255,255,0.30)' : isDark ? '#585F6A' : '#7A8494' }]}>{t('settings.appearance')}</Text>
        <NeuCard style={{ borderRadius: cardR }}>
          <View style={[s.row, { borderBottomColor: glassBorder }]}>
            <View style={[s.iconBg, { backgroundColor: iconBg('rgba(124,58,237,0.10)', '#18102C'), borderRadius: iconR }]}>
              <Ionicons name="moon" size={18} color="#7C3AED" />
            </View>
            <View style={s.rowInfo}>
              <Text style={[s.rowLabel, { color: colors.textPrimary }]}>{t('settings.darkMode')}</Text>
              <Text style={[s.rowValue, { color: colors.textTertiary }]}>{t('settings.darkModeSub')}</Text>
            </View>
            <Switch
              value={isDark}
              onValueChange={handleToggleDark}
              trackColor={{ false: isDark ? '#2A2E2C' : '#B8C2CE', true: accent.primary }}
              thumbColor="#FFF"
              ios_backgroundColor={isDark ? '#2A2E2C' : '#B8C2CE'}
            />
          </View>

          <Pressable
            style={({ pressed }) => [s.row, { borderBottomColor: glassBorder }, pressed && { backgroundColor: glassPressBg }]}
            onPress={() => setLangModalVisible(true)}
          >
            <View style={[s.iconBg, { backgroundColor: iconBg('rgba(59,130,246,0.10)', '#0C1828'), borderRadius: iconR }]}>
              <Ionicons name="language" size={18} color={theme.secondary} />
            </View>
            <View style={s.rowInfo}>
              <Text style={[s.rowLabel, { color: colors.textPrimary }]}>{t('settings.language')}</Text>
              <Text style={[s.rowValue, { color: colors.textTertiary }]}>{languageLabel}</Text>
            </View>
            <Ionicons name="chevron-forward" size={16} color={colors.textTertiary} />
          </Pressable>

          {/* Accent Color Picker */}
          <View style={[s.row, { borderBottomWidth: 0 }]}>
            <View style={[s.iconBg, { backgroundColor: iconBg(accent.glow, accent.glow), borderRadius: iconR }]}>
              <Ionicons name="color-palette" size={18} color={accent.primary} />
            </View>
            <View style={s.rowInfo}>
              <Text style={[s.rowLabel, { color: colors.textPrimary }]}>{t('settings.accentColor') || 'Accent Color'}</Text>
              <Text style={[s.rowValue, { color: colors.textTertiary }]}>{accentColor.charAt(0).toUpperCase() + accentColor.slice(1)}</Text>
            </View>
            <View style={s.accentPicker}>
              {(['green', 'blue', 'purple'] as AccentColor[]).map((c) => (
                <Pressable
                  key={c}
                  onPress={() => {
                    if (Platform.OS !== 'web') Haptics.selectionAsync();
                    setAccentColor(c);
                  }}
                  style={[s.accentDot, {
                    backgroundColor: ACCENT_PALETTES[c].primary,
                    borderColor: accentColor === c ? (isDark ? '#FFF' : '#1A2332') : 'transparent',
                    transform: [{ scale: accentColor === c ? 1.2 : 1 }],
                  }]}
                />
              ))}
            </View>
          </View>
        </NeuCard>

        {/* About */}
        <Text style={[s.sectionTitle, { color: isDarkGlass ? 'rgba(255,255,255,0.30)' : isDark ? '#585F6A' : '#7A8494' }]}>{t('settings.about')}</Text>
        <NeuCard style={{ borderRadius: cardR }}>
          <View style={[s.row, { borderBottomColor: glassBorder }]}>
            <View style={[s.iconBg, { backgroundColor: iconBg('rgba(76,175,80,0.12)', '#122212'), borderRadius: iconR }]}>
              <Ionicons name="information-circle" size={18} color="#4CAF50" />
            </View>
            <View style={s.rowInfo}>
              <Text style={[s.rowLabel, { color: colors.textPrimary }]}>{t('settings.appVersion')}</Text>
              <Text style={[s.rowValue, { color: colors.textTertiary }]}>WEECO LAB v1.0.0</Text>
            </View>
          </View>
          <Pressable
            style={({ pressed }) => [s.row, { borderBottomWidth: 0 }, pressed && { backgroundColor: glassPressBg }]}
            onPress={() => showAlert(t('settings.licenses'), 'Coming soon.')}
          >
            <View style={[s.iconBg, { backgroundColor: iconBg('rgba(245,166,35,0.12)', '#2A1A00'), borderRadius: iconR }]}>
              <Ionicons name="document-text" size={18} color="#F5A623" />
            </View>
            <View style={s.rowInfo}>
              <Text style={[s.rowLabel, { color: colors.textPrimary }]}>{t('settings.licenses')}</Text>
              <Text style={[s.rowValue, { color: colors.textTertiary }]}>{t('settings.licensesSub')}</Text>
            </View>
            <Ionicons name="chevron-forward" size={16} color={colors.textTertiary} />
          </Pressable>
        </NeuCard>
      </ScrollView>

      {/* Language Modal */}
      <Modal visible={langModalVisible} animationType="slide" transparent>
        <View style={m.overlay}>
          <NeuCard style={{ borderRadius: 0, borderTopLeftRadius: isGlass ? 30 : 22, borderTopRightRadius: isGlass ? 30 : 22 }} elevated>
            <View style={[m.header, { borderBottomColor: glassBorder }]}>
              <Text style={[m.title, { color: colors.textPrimary }]}>{t('settings.selectLanguage')}</Text>
              <Pressable
                onPress={() => setLangModalVisible(false)}
                style={[m.closeBtn, {
                  backgroundColor: isDarkGlass ? 'rgba(255,255,255,0.08)' : isDark ? colors.surfaceTinted : isGlass ? 'rgba(220,228,238,0.5)' : '#CCD4DE',
                }]}
              >
                <Ionicons name="close" size={20} color={colors.textPrimary} />
              </Pressable>
            </View>
            <View style={{ padding: 20, gap: 10 }}>
              {allLanguages.map((lang) => (
                <Pressable
                  key={lang.code}
                  style={[
                    m.langOption,
                    {
                      backgroundColor: isDarkGlass ? 'rgba(255,255,255,0.06)' : isDark ? '#1E2220' : isGlass ? 'rgba(255,255,255,0.45)' : '#D8DEE6',
                      borderColor: language === lang.code ? '#4CAF50' : isDarkGlass ? 'rgba(255,255,255,0.08)' : isDark ? colors.border : isGlass ? 'rgba(255,255,255,0.50)' : '#B8C2CE',
                      borderRadius: isGlass ? 20 : 14,
                    },
                    language === lang.code && { borderWidth: 2 },
                  ]}
                  onPress={() => handleSelectLanguage(lang.code)}
                >
                  <Text style={[m.langText, { color: colors.textPrimary }]}>{lang.label}</Text>
                  {language === lang.code ? <Ionicons name="checkmark-circle" size={22} color="#4CAF50" /> : null}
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
  header: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 8, paddingVertical: 12 },
  backBtn: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  headerTitle: { flex: 1, fontSize: 20, fontWeight: '700', textAlign: 'center' },
  sectionTitle: {
    fontSize: 12, fontWeight: '700', letterSpacing: 1.2, textTransform: 'uppercase',
    paddingHorizontal: 4, marginTop: 24, marginBottom: 10,
  },
  row: {
    flexDirection: 'row', alignItems: 'center',
    paddingVertical: 14, paddingHorizontal: 16,
    borderBottomWidth: 1, borderBottomColor: 'transparent', gap: 12,
  },
  iconBg: { width: 40, height: 40, alignItems: 'center', justifyContent: 'center' },
  rowInfo: { flex: 1 },
  rowLabel: { fontSize: 14, fontWeight: '600' },
  rowValue: { fontSize: 11, marginTop: 1 },
  accentPicker: { flexDirection: 'row', gap: 10, alignItems: 'center' },
  accentDot: { width: 26, height: 26, borderRadius: 13, borderWidth: 2.5 },
});

const m = StyleSheet.create({
  overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.45)', justifyContent: 'flex-end' },
  header: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: 20, paddingTop: 20, paddingBottom: 14, borderBottomWidth: 1,
  },
  title: { fontSize: 18, fontWeight: '700' },
  closeBtn: { width: 34, height: 34, borderRadius: 17, alignItems: 'center', justifyContent: 'center' },
  langOption: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingVertical: 15, paddingHorizontal: 20, borderWidth: 1.5,
  },
  langText: { fontSize: 16, fontWeight: '600' },
});
