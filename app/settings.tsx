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
import { useTheme } from '../contexts/ThemeContext';
import { useLanguage, Language } from '../contexts/LanguageContext';

export default function SettingsScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { showAlert } = useAlert();
  const { isDark, toggleTheme, colors, isGlass, visualStyle, toggleVisualStyle } = useTheme();
  const { t, language, setLanguage, allLanguages, languageLabel } = useLanguage();

  const [langModalVisible, setLangModalVisible] = useState(false);

  const glR = isGlass ? 35 : 24;
  const glRSm = isGlass ? 18 : 14;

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

      <ScrollView style={{ flex: 1 }} contentContainerStyle={{ paddingBottom: insets.bottom + 28, paddingHorizontal: 16 }} showsVerticalScrollIndicator={false}>
        {/* Account Section */}
        <Text style={[s.sectionTitle, { color: isDark ? '#5A6270' : '#7A8A9C' }]}>{t('settings.account')}</Text>
        <NeuCard style={{ borderRadius: glR }}>
          <Pressable
            style={({ pressed }) => [
              s.settingItem,
              { borderBottomColor: isDark ? colors.borderLight : isGlass ? 'rgba(190,200,215,0.15)' : 'rgba(190,200,215,0.25)' },
              pressed && { backgroundColor: isDark ? '#1A1F26' : isGlass ? 'rgba(200,210,225,0.20)' : 'rgba(210,218,228,0.4)' },
            ]}
            onPress={() => showAlert(t('settings.email'), 'Coming soon.')}
          >
            <View style={[s.iconBg, { backgroundColor: isDark ? '#122212' : isGlass ? 'rgba(76,175,80,0.10)' : '#DCF3DD', borderRadius: glRSm }]}>
              <Ionicons name="mail" size={19} color="#4CAF50" />
            </View>
            <View style={s.settingInfo}>
              <Text style={[s.settingLabel, { color: colors.textPrimary }]}>{t('settings.email')}</Text>
              <Text style={[s.settingValue, { color: colors.textTertiary }]}>{t('settings.emailSub')}</Text>
            </View>
            <Ionicons name="chevron-forward" size={17} color={colors.textTertiary} />
          </Pressable>
          <Pressable
            style={({ pressed }) => [
              s.settingItem,
              { borderBottomWidth: 0 },
              pressed && { backgroundColor: isDark ? '#1A1F26' : isGlass ? 'rgba(200,210,225,0.20)' : 'rgba(210,218,228,0.4)' },
            ]}
            onPress={() => showAlert(t('settings.password'), 'Coming soon.')}
          >
            <View style={[s.iconBg, { backgroundColor: isDark ? '#2A1A00' : isGlass ? 'rgba(245,166,35,0.10)' : '#FFE8BE', borderRadius: glRSm }]}>
              <Ionicons name="lock-closed" size={19} color="#F5A623" />
            </View>
            <View style={s.settingInfo}>
              <Text style={[s.settingLabel, { color: colors.textPrimary }]}>{t('settings.password')}</Text>
              <Text style={[s.settingValue, { color: colors.textTertiary }]}>{t('settings.passwordSub')}</Text>
            </View>
            <Ionicons name="chevron-forward" size={17} color={colors.textTertiary} />
          </Pressable>
        </NeuCard>

        {/* Appearance Section */}
        <Text style={[s.sectionTitle, { color: isDark ? '#5A6270' : '#7A8A9C' }]}>{t('settings.appearance')}</Text>
        <NeuCard style={{ borderRadius: glR }}>
          {/* Dark Mode Toggle */}
          <View style={[s.settingItem, { borderBottomColor: isDark ? colors.borderLight : isGlass ? 'rgba(190,200,215,0.15)' : 'rgba(190,200,215,0.25)' }]}>
            <View style={[s.iconBg, { backgroundColor: isDark ? '#18102C' : isGlass ? 'rgba(124,58,237,0.08)' : '#E4DCF6', borderRadius: glRSm }]}>
              <Ionicons name="moon" size={19} color="#7C3AED" />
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

          {/* Visual Style Toggle */}
          <View style={[s.settingItem, { borderBottomColor: isDark ? colors.borderLight : isGlass ? 'rgba(190,200,215,0.15)' : 'rgba(190,200,215,0.25)' }]}>
            <View style={[s.iconBg, { backgroundColor: isDark ? '#0C1828' : isGlass ? 'rgba(59,130,246,0.08)' : '#D6E6FA', borderRadius: glRSm }]}>
              <MaterialCommunityIcons name="blur" size={19} color="#3B82F6" />
            </View>
            <View style={s.settingInfo}>
              <Text style={[s.settingLabel, { color: colors.textPrimary }]}>{t('settings.visualStyle')}</Text>
              <Text style={[s.settingValue, { color: colors.textTertiary }]}>
                {isGlass ? t('settings.glass') : t('settings.neumorphic')}
              </Text>
            </View>
            <Switch
              value={isGlass}
              onValueChange={handleToggleStyle}
              trackColor={{ false: '#B8C2CC', true: '#3B82F6' }}
              thumbColor="#FFFFFF"
              ios_backgroundColor="#B8C2CC"
              disabled={isDark}
            />
          </View>

          {/* Language */}
          <Pressable
            style={({ pressed }) => [
              s.settingItem,
              { borderBottomWidth: 0 },
              pressed && { backgroundColor: isDark ? '#1A1F26' : isGlass ? 'rgba(200,210,225,0.20)' : 'rgba(210,218,228,0.4)' },
            ]}
            onPress={() => setLangModalVisible(true)}
          >
            <View style={[s.iconBg, { backgroundColor: isDark ? '#0C1828' : isGlass ? 'rgba(59,130,246,0.08)' : '#D6E6FA', borderRadius: glRSm }]}>
              <Ionicons name="language" size={19} color={theme.secondary} />
            </View>
            <View style={s.settingInfo}>
              <Text style={[s.settingLabel, { color: colors.textPrimary }]}>{t('settings.language')}</Text>
              <Text style={[s.settingValue, { color: colors.textTertiary }]}>{languageLabel}</Text>
            </View>
            <Ionicons name="chevron-forward" size={17} color={colors.textTertiary} />
          </Pressable>
        </NeuCard>

        {isDark ? (
          <View style={s.styleNote}>
            <Ionicons name="information-circle-outline" size={15} color={colors.textTertiary} />
            <Text style={[s.styleNoteText, { color: colors.textTertiary }]}>{t('settings.glassDarkNote')}</Text>
          </View>
        ) : null}

        {/* About Section */}
        <Text style={[s.sectionTitle, { color: isDark ? '#5A6270' : '#7A8A9C' }]}>{t('settings.about')}</Text>
        <NeuCard style={{ borderRadius: glR }}>
          <View style={[s.settingItem, { borderBottomColor: isDark ? colors.borderLight : isGlass ? 'rgba(190,200,215,0.15)' : 'rgba(190,200,215,0.25)' }]}>
            <View style={[s.iconBg, { backgroundColor: isDark ? '#122212' : isGlass ? 'rgba(76,175,80,0.10)' : '#DCF3DD', borderRadius: glRSm }]}>
              <Ionicons name="information-circle" size={19} color="#4CAF50" />
            </View>
            <View style={s.settingInfo}>
              <Text style={[s.settingLabel, { color: colors.textPrimary }]}>{t('settings.appVersion')}</Text>
              <Text style={[s.settingValue, { color: colors.textTertiary }]}>WEECO LAB v1.0.0</Text>
            </View>
          </View>
          <Pressable
            style={({ pressed }) => [
              s.settingItem,
              { borderBottomWidth: 0 },
              pressed && { backgroundColor: isDark ? '#1A1F26' : isGlass ? 'rgba(200,210,225,0.20)' : 'rgba(210,218,228,0.4)' },
            ]}
            onPress={() => showAlert(t('settings.licenses'), 'Coming soon.')}
          >
            <View style={[s.iconBg, { backgroundColor: isDark ? '#2A1A00' : isGlass ? 'rgba(245,166,35,0.10)' : '#FFE8BE', borderRadius: glRSm }]}>
              <Ionicons name="document-text" size={19} color="#F5A623" />
            </View>
            <View style={s.settingInfo}>
              <Text style={[s.settingLabel, { color: colors.textPrimary }]}>{t('settings.licenses')}</Text>
              <Text style={[s.settingValue, { color: colors.textTertiary }]}>{t('settings.licensesSub')}</Text>
            </View>
            <Ionicons name="chevron-forward" size={17} color={colors.textTertiary} />
          </Pressable>
        </NeuCard>
      </ScrollView>

      {/* Language Selection Modal */}
      <Modal visible={langModalVisible} animationType="slide" transparent>
        <View style={m.overlay}>
          <NeuCard style={{ borderRadius: 0, borderTopLeftRadius: isGlass ? 35 : 26, borderTopRightRadius: isGlass ? 35 : 26 }} elevated>
            <View style={[m.header, { borderBottomColor: isDark ? colors.borderLight : isGlass ? 'rgba(190,200,215,0.15)' : 'rgba(190,200,215,0.25)' }]}>
              <Text style={[m.title, { color: colors.textPrimary }]}>{t('settings.selectLanguage')}</Text>
              <Pressable onPress={() => setLangModalVisible(false)} style={[m.closeBtn, { backgroundColor: isDark ? colors.surfaceTinted : isGlass ? 'rgba(220,228,238,0.5)' : '#DDE3EB' }]}>
                <Ionicons name="close" size={22} color={colors.textPrimary} />
              </Pressable>
            </View>
            <View style={{ padding: 20, gap: 10 }}>
              {allLanguages.map((lang) => (
                <Pressable
                  key={lang.code}
                  style={[
                    m.langOption,
                    {
                      backgroundColor: isDark ? '#1A1F26' : isGlass ? 'rgba(255,255,255,0.45)' : '#E8EDF3',
                      borderColor: language === lang.code ? '#4CAF50' : isDark ? colors.border : isGlass ? 'rgba(255,255,255,0.50)' : 'rgba(200,210,222,0.35)',
                      borderRadius: isGlass ? 22 : 16,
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
  headerTitle: { flex: 1, fontSize: 20, fontWeight: '700', textAlign: 'center' },
  sectionTitle: {
    fontSize: 12, fontWeight: '700', letterSpacing: 1.2, textTransform: 'uppercase',
    paddingHorizontal: 4, marginTop: 24, marginBottom: 10,
  },
  settingItem: {
    flexDirection: 'row', alignItems: 'center',
    paddingVertical: 15, paddingHorizontal: 16, borderBottomWidth: 1,
    borderBottomColor: 'transparent', gap: 12,
  },
  iconBg: { width: 42, height: 42, alignItems: 'center', justifyContent: 'center' },
  settingInfo: { flex: 1 },
  settingLabel: { fontSize: 15, fontWeight: '600' },
  settingValue: { fontSize: 11, marginTop: 2 },
  styleNote: {
    flexDirection: 'row', alignItems: 'center', gap: 6,
    paddingHorizontal: 8, marginTop: 8,
  },
  styleNoteText: { fontSize: 11, flex: 1 },
});

const m = StyleSheet.create({
  overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.45)', justifyContent: 'flex-end' },
  header: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: 20, paddingTop: 20, paddingBottom: 14, borderBottomWidth: 1,
  },
  title: { fontSize: 18, fontWeight: '700' },
  closeBtn: { width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
  langOption: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingVertical: 16, paddingHorizontal: 20, borderWidth: 1.5,
  },
  langText: { fontSize: 16, fontWeight: '600' },
});
