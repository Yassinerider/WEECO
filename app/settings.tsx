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
import { theme, Radius } from '../constants/theme';
import { useAlert } from '../template';
import { GradientBackground } from '../components/layout/GradientBackground';
import { NeuCard } from '../components/ui/NeuCard';
import { useTheme } from '../contexts/ThemeContext';
import { useLanguage, Language } from '../contexts/LanguageContext';

export default function SettingsScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { showAlert } = useAlert();
  const { isDark, toggleTheme, colors, isGlass, isDarkGlass, toggleVisualStyle } = useTheme();
  const { t, language, setLanguage, allLanguages, languageLabel } = useLanguage();
  const [langModalVisible, setLangModalVisible] = useState(false);

  const glassBorder = isDarkGlass ? 'rgba(255,255,255,0.06)' : isDark ? colors.border : 'rgba(180,184,190,0.20)';
  const pressBg = isDarkGlass ? 'rgba(255,255,255,0.05)' : isDark ? '#232528' : 'rgba(0,0,0,0.04)';
  const iconBg = (c: string) => isDark ? c + '18' : c + '12';

  const handleToggleDark = () => { if (Platform.OS !== 'web') Haptics.selectionAsync(); toggleTheme(); };
  const handleToggleStyle = () => { if (Platform.OS !== 'web') Haptics.selectionAsync(); toggleVisualStyle(); };
  const handleSelectLanguage = (lang: Language) => { if (Platform.OS !== 'web') Haptics.selectionAsync(); setLanguage(lang); setLangModalVisible(false); };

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

        <ScrollView style={{ flex: 1 }} contentContainerStyle={{ paddingBottom: insets.bottom + 28, paddingHorizontal: 20 }} showsVerticalScrollIndicator={false}>
          {/* Account */}
          <Text style={[s.sectionTitle, { color: colors.textTertiary }]}>{t('settings.account')}</Text>
          <NeuCard>
            <Pressable style={({ pressed }) => [s.row, { borderBottomColor: glassBorder }, pressed && { backgroundColor: pressBg }]} onPress={() => showAlert(t('settings.email'), 'Coming soon.')}>
              <View style={[s.iconBg, { backgroundColor: iconBg('#86C540') }]}><Ionicons name="mail" size={18} color="#86C540" /></View>
              <View style={s.rowInfo}>
                <Text style={[s.rowLabel, { color: colors.textPrimary }]}>{t('settings.email')}</Text>
                <Text style={[s.rowValue, { color: colors.textTertiary }]}>{t('settings.emailSub')}</Text>
              </View>
              <Ionicons name="chevron-forward" size={16} color={colors.textTertiary} />
            </Pressable>
            <Pressable style={({ pressed }) => [s.row, { borderBottomWidth: 0 }, pressed && { backgroundColor: pressBg }]} onPress={() => showAlert(t('settings.password'), 'Coming soon.')}>
              <View style={[s.iconBg, { backgroundColor: iconBg('#F5A623') }]}><Ionicons name="lock-closed" size={18} color="#F5A623" /></View>
              <View style={s.rowInfo}>
                <Text style={[s.rowLabel, { color: colors.textPrimary }]}>{t('settings.password')}</Text>
                <Text style={[s.rowValue, { color: colors.textTertiary }]}>{t('settings.passwordSub')}</Text>
              </View>
              <Ionicons name="chevron-forward" size={16} color={colors.textTertiary} />
            </Pressable>
          </NeuCard>

          {/* Appearance */}
          <Text style={[s.sectionTitle, { color: colors.textTertiary }]}>{t('settings.appearance')}</Text>
          <NeuCard>
            <View style={[s.row, { borderBottomColor: glassBorder }]}>
              <View style={[s.iconBg, { backgroundColor: iconBg('#7C3AED') }]}><Ionicons name="moon" size={18} color="#7C3AED" /></View>
              <View style={s.rowInfo}>
                <Text style={[s.rowLabel, { color: colors.textPrimary }]}>{t('settings.darkMode')}</Text>
                <Text style={[s.rowValue, { color: colors.textTertiary }]}>{t('settings.darkModeSub')}</Text>
              </View>
              <Switch value={isDark} onValueChange={handleToggleDark} trackColor={{ false: '#B8BCC1', true: '#86C540' }} thumbColor="#FFF" ios_backgroundColor="#B8BCC1" />
            </View>
            <View style={[s.row, { borderBottomColor: glassBorder }]}>
              <View style={[s.iconBg, { backgroundColor: iconBg('#3B82F6') }]}><MaterialCommunityIcons name="blur" size={18} color="#3B82F6" /></View>
              <View style={s.rowInfo}>
                <Text style={[s.rowLabel, { color: colors.textPrimary }]}>{t('settings.visualStyle')}</Text>
                <Text style={[s.rowValue, { color: colors.textTertiary }]}>{isGlass ? t('settings.glass') : t('settings.neumorphic')}</Text>
              </View>
              <Switch value={isGlass} onValueChange={handleToggleStyle} trackColor={{ false: '#B8BCC1', true: '#3B82F6' }} thumbColor="#FFF" ios_backgroundColor="#B8BCC1" />
            </View>
            <Pressable style={({ pressed }) => [s.row, { borderBottomWidth: 0 }, pressed && { backgroundColor: pressBg }]} onPress={() => setLangModalVisible(true)}>
              <View style={[s.iconBg, { backgroundColor: iconBg('#3B82F6') }]}><Ionicons name="language" size={18} color={theme.secondary} /></View>
              <View style={s.rowInfo}>
                <Text style={[s.rowLabel, { color: colors.textPrimary }]}>{t('settings.language')}</Text>
                <Text style={[s.rowValue, { color: colors.textTertiary }]}>{languageLabel}</Text>
              </View>
              <Ionicons name="chevron-forward" size={16} color={colors.textTertiary} />
            </Pressable>
          </NeuCard>

          {/* About */}
          <Text style={[s.sectionTitle, { color: colors.textTertiary }]}>{t('settings.about')}</Text>
          <NeuCard>
            <View style={[s.row, { borderBottomColor: glassBorder }]}>
              <View style={[s.iconBg, { backgroundColor: iconBg('#86C540') }]}><Ionicons name="information-circle" size={18} color="#86C540" /></View>
              <View style={s.rowInfo}>
                <Text style={[s.rowLabel, { color: colors.textPrimary }]}>{t('settings.appVersion')}</Text>
                <Text style={[s.rowValue, { color: colors.textTertiary }]}>WEECO LAB v2.0.0</Text>
              </View>
            </View>
            <Pressable style={({ pressed }) => [s.row, { borderBottomWidth: 0 }, pressed && { backgroundColor: pressBg }]} onPress={() => showAlert(t('settings.licenses'), 'Coming soon.')}>
              <View style={[s.iconBg, { backgroundColor: iconBg('#F5A623') }]}><Ionicons name="document-text" size={18} color="#F5A623" /></View>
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
            <NeuCard style={{ borderRadius: 0, borderTopLeftRadius: Radius.card, borderTopRightRadius: Radius.card }} elevated>
              <View style={[m.header, { borderBottomColor: glassBorder }]}>
                <Text style={[m.title, { color: colors.textPrimary }]}>{t('settings.selectLanguage')}</Text>
                <Pressable onPress={() => setLangModalVisible(false)} style={[m.closeBtn, { backgroundColor: isDark ? colors.surfaceTinted : '#DDE0E3' }]}>
                  <Ionicons name="close" size={20} color={colors.textPrimary} />
                </Pressable>
              </View>
              <View style={{ padding: 20, gap: 10 }}>
                {allLanguages.map((lang) => (
                  <Pressable
                    key={lang.code}
                    style={[m.langOption, {
                      backgroundColor: isDark ? '#232528' : '#E4E6E9',
                      borderColor: language === lang.code ? '#86C540' : isDark ? colors.border : 'rgba(200,204,209,0.35)',
                    }, language === lang.code && { borderWidth: 2 }]}
                    onPress={() => handleSelectLanguage(lang.code)}
                  >
                    <Text style={[m.langText, { color: colors.textPrimary }]}>{lang.label}</Text>
                    {language === lang.code ? <Ionicons name="checkmark-circle" size={22} color="#86C540" /> : null}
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
  sectionTitle: { fontSize: 11, fontWeight: '500', letterSpacing: 1.8, textTransform: 'uppercase', paddingHorizontal: 4, marginTop: 24, marginBottom: 10 },
  row: { flexDirection: 'row', alignItems: 'center', paddingVertical: 14, paddingHorizontal: 16, borderBottomWidth: 1, borderBottomColor: 'transparent', gap: 12 },
  iconBg: { width: 40, height: 40, borderRadius: Radius.input, alignItems: 'center', justifyContent: 'center' },
  rowInfo: { flex: 1 },
  rowLabel: { fontSize: 14, fontWeight: '600' },
  rowValue: { fontSize: 11, marginTop: 1 },
});

const m = StyleSheet.create({
  overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.45)', justifyContent: 'flex-end' },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 20, paddingTop: 20, paddingBottom: 14, borderBottomWidth: 1 },
  title: { fontSize: 18, fontWeight: '700' },
  closeBtn: { width: 34, height: 34, borderRadius: 17, alignItems: 'center', justifyContent: 'center' },
  langOption: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: 15, paddingHorizontal: 20, borderWidth: 1.5, borderRadius: Radius.tile },
  langText: { fontSize: 16, fontWeight: '600' },
});
