import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  TextInput,
  Platform,
  ActivityIndicator,
  KeyboardAvoidingView,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import * as Haptics from 'expo-haptics';
import { useAuth, useAlert } from '../template';
import { useUserProfile } from '../hooks/useUserProfile';
import { Avatar } from '../components/ui/Avatar';
import { GradientBackground } from '../components/layout/GradientBackground';
import { NeuCard } from '../components/ui/NeuCard';
import { useTheme } from '../contexts/ThemeContext';
import { useLanguage } from '../contexts/LanguageContext';
import { LinearGradient } from 'expo-linear-gradient';
import { Radius } from '../constants/theme';

export default function EditProfileScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { user } = useAuth();
  const { showAlert } = useAlert();
  const { profile, profileLoading, updateProfile, refreshProfile } = useUserProfile();
  const { colors, isDark } = useTheme();
  const { t } = useLanguage();

  const [fullName, setFullName] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [phone, setPhone] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (profile) { setFullName(profile.full_name || ''); setCompanyName(profile.company_name || ''); setPhone(profile.phone || ''); }
  }, [profile]);

  const handleSave = async () => {
    if (Platform.OS !== 'web') Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    setSaving(true);
    const updates: Record<string, string | null> = {};
    if (fullName.trim() !== (profile?.full_name || '')) updates.full_name = fullName.trim() || null;
    if (companyName.trim() !== (profile?.company_name || '')) updates.company_name = companyName.trim() || null;
    if (phone.trim() !== (profile?.phone || '')) updates.phone = phone.trim() || null;
    if (Object.keys(updates).length === 0) { setSaving(false); showAlert(t('editProfile.noChanges'), t('editProfile.noChangesSub')); return; }
    const { error } = await updateProfile(updates as any);
    setSaving(false);
    if (error) { showAlert(t('common.error'), error); return; }
    await refreshProfile();
    showAlert(t('editProfile.success'), t('editProfile.successSub'));
    router.back();
  };

  if (profileLoading) {
    return (
      <GradientBackground>
        <SafeAreaView edges={['top']} style={s.container}>
          <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
            <ActivityIndicator size="large" color="#86C540" />
          </View>
        </SafeAreaView>
      </GradientBackground>
    );
  }

  const displayName = profile?.full_name || profile?.company_name || user?.email?.split('@')[0] || '';
  const displayInitials = displayName.substring(0, 1).toUpperCase();

  const inputStyle = [
    s.fieldInput,
    {
      backgroundColor: isDark ? '#1F2123' : '#E0E2E5',
      color: isDark ? '#F0F1F3' : '#1A1C1E',
      borderTopWidth: 1,
      borderLeftWidth: 1,
      borderBottomWidth: 1,
      borderRightWidth: 1,
      borderTopColor: isDark ? 'rgba(0,0,0,0.6)' : 'rgba(120,128,138,0.30)',
      borderLeftColor: isDark ? 'rgba(0,0,0,0.5)' : 'rgba(120,128,138,0.20)',
      borderBottomColor: isDark ? 'rgba(255,255,255,0.05)' : 'rgba(255,255,255,0.75)',
      borderRightColor: isDark ? 'rgba(255,255,255,0.04)' : 'rgba(255,255,255,0.60)',
    },
  ];

  return (
    <GradientBackground>
      <SafeAreaView edges={['top']} style={s.container}>
        <View style={s.header}>
          <Pressable style={s.backBtn} onPress={() => router.back()}>
            <Ionicons name="chevron-back" size={24} color={colors.textPrimary} />
          </Pressable>
          <Text style={[s.headerTitle, { color: colors.textPrimary }]}>{t('editProfile.title')}</Text>
          <View style={{ width: 44 }} />
        </View>

        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={{ flex: 1 }}>
          <ScrollView style={{ flex: 1 }} contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: insets.bottom + 100 }} showsVerticalScrollIndicator={false}>
            <NeuCard style={[s.avatarSection, { padding: 22 }]} elevated>
              <Avatar initial={displayInitials} color="#86C540" size={90} fontSize={34} name={displayName} />
              <Text style={[s.emailText, { color: colors.textSecondary }]} numberOfLines={1}>{user?.email}</Text>
              <View style={[s.roleBadge, { backgroundColor: isDark ? 'rgba(134,197,64,0.12)' : 'rgba(134,197,64,0.08)' }]}>
                <Text style={s.roleText}>
                  {profile?.role === 'trainer' ? t('profile.trainer') : profile?.role === 'admin' ? 'Admin' : t('profile.company')}
                </Text>
              </View>
            </NeuCard>

            <NeuCard style={[s.formSection, { padding: 22 }]}>
              <Text style={[s.sectionLabel, { color: colors.textTertiary }]}>{t('editProfile.personalInfo')}</Text>
              <View style={s.fieldGroup}>
                <Text style={[s.fieldLabel, { color: colors.textPrimary }]}>{t('editProfile.fullName')}</Text>
                <TextInput style={inputStyle} value={fullName} onChangeText={setFullName} placeholder={t('editProfile.fullNamePlaceholder')} placeholderTextColor={colors.textTertiary} autoCapitalize="words" />
              </View>
              <View style={s.fieldGroup}>
                <Text style={[s.fieldLabel, { color: colors.textPrimary }]}>{t('editProfile.companyName')}</Text>
                <TextInput style={inputStyle} value={companyName} onChangeText={setCompanyName} placeholder={t('editProfile.companyNamePlaceholder')} placeholderTextColor={colors.textTertiary} autoCapitalize="words" />
              </View>
              <View style={s.fieldGroup}>
                <Text style={[s.fieldLabel, { color: colors.textPrimary }]}>{t('editProfile.phone')}</Text>
                <TextInput style={inputStyle} value={phone} onChangeText={setPhone} placeholder={t('editProfile.phonePlaceholder')} placeholderTextColor={colors.textTertiary} keyboardType="phone-pad" />
              </View>
            </NeuCard>
          </ScrollView>
        </KeyboardAvoidingView>

        <View style={[s.saveContainer, { paddingBottom: insets.bottom + 16 }]}>
          <Pressable
            style={({ pressed }) => [s.saveBtn, pressed && { opacity: 0.85, transform: [{ scale: 0.98 }] }, saving && { opacity: 0.5 }]}
            onPress={handleSave}
            disabled={saving}
          >
            <LinearGradient colors={['#86C540', '#5FA01F']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={s.saveBtnGradient}>
              {!saving ? <Ionicons name="checkmark-circle" size={20} color="#FFF" /> : null}
              <Text style={s.saveBtnText}>{saving ? 'Enregistrement...' : t('editProfile.save')}</Text>
            </LinearGradient>
          </Pressable>
        </View>
      </SafeAreaView>
    </GradientBackground>
  );
}

const s = StyleSheet.create({
  container: { flex: 1 },
  header: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 8, paddingVertical: 12 },
  backBtn: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  headerTitle: { flex: 1, fontSize: 20, fontWeight: '700', textAlign: 'center' },
  avatarSection: { alignItems: 'center', marginTop: 8, marginBottom: 16 },
  emailText: { fontSize: 14, marginTop: 12, marginBottom: 8 },
  roleBadge: { paddingHorizontal: 18, paddingVertical: 6, borderRadius: Radius.pill },
  roleText: { fontSize: 13, fontWeight: '700', color: '#86C540' },
  formSection: { gap: 18 },
  sectionLabel: { fontSize: 11, fontWeight: '500', letterSpacing: 1.8, textTransform: 'uppercase', marginBottom: 2 },
  fieldGroup: { gap: 6 },
  fieldLabel: { fontSize: 14, fontWeight: '600' },
  fieldInput: { paddingHorizontal: 18, paddingVertical: 14, fontSize: 15, borderRadius: Radius.input, ...(Platform.OS === 'web' ? { outlineStyle: 'none' } as any : {}) },
  saveContainer: { paddingHorizontal: 20, paddingTop: 10 },
  saveBtn: { borderRadius: 14, overflow: 'hidden' },
  saveBtnGradient: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', paddingVertical: 16, borderRadius: 14, gap: 8 },
  saveBtnText: { fontSize: 16, fontWeight: '700', color: '#FFFFFF' },
});
