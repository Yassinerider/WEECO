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
import { LinearGradient } from 'expo-linear-gradient';
import * as Haptics from 'expo-haptics';
import { theme } from '../constants/theme';
import { useAuth, useAlert } from '../template';
import { useUserProfile } from '../hooks/useUserProfile';
import { Avatar } from '../components/ui/Avatar';
import { GradientBackground } from '../components/layout/GradientBackground';
import { NeuCard } from '../components/ui/NeuCard';
import { useTheme } from '../contexts/ThemeContext';
import { useLanguage } from '../contexts/LanguageContext';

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
    if (profile) {
      setFullName(profile.full_name || '');
      setCompanyName(profile.company_name || '');
      setPhone(profile.phone || '');
    }
  }, [profile]);

  const handleSave = async () => {
    if (Platform.OS !== 'web') Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    setSaving(true);
    const updates: Record<string, string | null> = {};
    if (fullName.trim() !== (profile?.full_name || '')) updates.full_name = fullName.trim() || null;
    if (companyName.trim() !== (profile?.company_name || '')) updates.company_name = companyName.trim() || null;
    if (phone.trim() !== (profile?.phone || '')) updates.phone = phone.trim() || null;

    if (Object.keys(updates).length === 0) {
      setSaving(false);
      showAlert(t('editProfile.noChanges'), t('editProfile.noChangesSub'));
      return;
    }

    const { error } = await updateProfile(updates as any);
    setSaving(false);

    if (error) {
      showAlert(t('common.error'), error);
      return;
    }

    await refreshProfile();
    showAlert(t('editProfile.success'), t('editProfile.successSub'));
    router.back();
  };

  if (profileLoading) {
    return (
      <GradientBackground>
        <SafeAreaView edges={['top']} style={s.container}>
          <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
            <ActivityIndicator size="large" color="#4CAF50" />
          </View>
        </SafeAreaView>
      </GradientBackground>
    );
  }

  const displayName = profile?.full_name || profile?.company_name || user?.email?.split('@')[0] || '';
  const displayInitials = displayName.substring(0, 1).toUpperCase();

  return (
    <GradientBackground>
      <SafeAreaView edges={['top']} style={s.container}>
        {/* Header */}
        <View style={s.header}>
          <Pressable style={s.backButton} onPress={() => router.back()}>
            <Ionicons name="chevron-back" size={24} color={colors.textPrimary} />
          </Pressable>
          <Text style={[s.headerTitle, { color: colors.textPrimary }]}>{t('editProfile.title')}</Text>
          <View style={{ width: 44 }} />
        </View>

        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={{ flex: 1 }}
        >
          <ScrollView
            style={{ flex: 1 }}
            contentContainerStyle={{ paddingHorizontal: 18, paddingBottom: insets.bottom + 110 }}
            showsVerticalScrollIndicator={false}
          >
            {/* Avatar Section */}
            <NeuCard style={s.avatarSection} elevated>
              <View style={[s.avatarOuterRing, {
                borderColor: isDark ? '#4CAF5080' : '#4CAF5035',
                backgroundColor: isDark ? '#4CAF5018' : '#4CAF500A',
              }]}>
                <View style={[s.avatarInnerGlow, {
                  backgroundColor: isDark ? '#4CAF5025' : '#4CAF5010',
                }]}>
                  <Avatar initial={displayInitials} color="#4CAF50" size={92} fontSize={36} name={displayName} />
                </View>
              </View>
              <Text style={[s.emailText, { color: colors.textSecondary }]}>{user?.email}</Text>
              <View style={[s.roleBadge, { backgroundColor: isDark ? '#1A2A1A' : '#DCF3DD' }]}>
                <Text style={s.roleText}>
                  {profile?.role === 'trainer' ? t('profile.trainer') : profile?.role === 'admin' ? 'Admin' : t('profile.company')}
                </Text>
              </View>
            </NeuCard>

            {/* Form Section */}
            <NeuCard style={s.formSection}>
              <Text style={[s.sectionLabel, { color: isDark ? '#5A6270' : '#7A8898' }]}>{t('editProfile.personalInfo')}</Text>

              <View style={s.fieldGroup}>
                <Text style={[s.fieldLabel, { color: colors.textPrimary }]}>{t('editProfile.fullName')}</Text>
                <TextInput
                  style={[s.fieldInput, {
                    backgroundColor: isDark ? '#1A1F26' : '#D8DEE6',
                    color: colors.textPrimary,
                    borderColor: isDark ? '#21262D' : 'rgba(180,190,204,0.3)',
                    borderTopColor: isDark ? '#21262D' : 'rgba(255,255,255,0.5)',
                    borderLeftColor: isDark ? '#21262D' : 'rgba(255,255,255,0.4)',
                  }]}
                  value={fullName}
                  onChangeText={setFullName}
                  placeholder={t('editProfile.fullNamePlaceholder')}
                  placeholderTextColor={colors.textTertiary}
                  autoCapitalize="words"
                />
              </View>

              <View style={s.fieldGroup}>
                <Text style={[s.fieldLabel, { color: colors.textPrimary }]}>{t('editProfile.companyName')}</Text>
                <TextInput
                  style={[s.fieldInput, {
                    backgroundColor: isDark ? '#1A1F26' : '#D8DEE6',
                    color: colors.textPrimary,
                    borderColor: isDark ? '#21262D' : 'rgba(180,190,204,0.3)',
                    borderTopColor: isDark ? '#21262D' : 'rgba(255,255,255,0.5)',
                    borderLeftColor: isDark ? '#21262D' : 'rgba(255,255,255,0.4)',
                  }]}
                  value={companyName}
                  onChangeText={setCompanyName}
                  placeholder={t('editProfile.companyNamePlaceholder')}
                  placeholderTextColor={colors.textTertiary}
                  autoCapitalize="words"
                />
              </View>

              <View style={s.fieldGroup}>
                <Text style={[s.fieldLabel, { color: colors.textPrimary }]}>{t('editProfile.phone')}</Text>
                <TextInput
                  style={[s.fieldInput, {
                    backgroundColor: isDark ? '#1A1F26' : '#D8DEE6',
                    color: colors.textPrimary,
                    borderColor: isDark ? '#21262D' : 'rgba(180,190,204,0.3)',
                    borderTopColor: isDark ? '#21262D' : 'rgba(255,255,255,0.5)',
                    borderLeftColor: isDark ? '#21262D' : 'rgba(255,255,255,0.4)',
                  }]}
                  value={phone}
                  onChangeText={setPhone}
                  placeholder={t('editProfile.phonePlaceholder')}
                  placeholderTextColor={colors.textTertiary}
                  keyboardType="phone-pad"
                />
              </View>
            </NeuCard>
          </ScrollView>
        </KeyboardAvoidingView>

        {/* Save Button - vibrant green gradient */}
        <View style={[s.saveContainer, { paddingBottom: insets.bottom + 18 }]}>
          <Pressable
            style={[s.saveButton, saving && { opacity: 0.6 }]}
            onPress={handleSave}
            disabled={saving}
          >
            <LinearGradient
              colors={['#4CAF50', '#2E9D3E', '#1B8A2F']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={s.saveGradient}
            >
              {saving ? (
                <ActivityIndicator color="#FFF" size="small" />
              ) : (
                <>
                  <Ionicons name="checkmark-circle" size={24} color="#FFF" />
                  <Text style={s.saveText}>{t('editProfile.save')}</Text>
                </>
              )}
            </LinearGradient>
          </Pressable>
        </View>
      </SafeAreaView>
    </GradientBackground>
  );
}

const s = StyleSheet.create({
  container: { flex: 1 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 12,
  },
  backButton: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  headerTitle: { flex: 1, fontSize: 22, fontWeight: '700', textAlign: 'center' },

  avatarSection: {
    alignItems: 'center',
    paddingVertical: 32,
    borderRadius: 28,
    marginTop: 10,
    marginBottom: 18,
  },
  avatarOuterRing: {
    borderWidth: 4,
    borderRadius: 62,
    padding: 6,
    marginBottom: 16,
  },
  avatarInnerGlow: {
    borderRadius: 54,
    padding: 4,
  },
  emailText: { fontSize: 15, marginBottom: 12 },
  roleBadge: {
    paddingHorizontal: 22,
    paddingVertical: 8,
    borderRadius: 18,
  },
  roleText: { fontSize: 14, fontWeight: '700', color: '#4CAF50' },

  formSection: {
    borderRadius: 28,
    padding: 22,
    gap: 20,
  },
  sectionLabel: {
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 1.3,
    textTransform: 'uppercase',
    marginBottom: 4,
  },
  fieldGroup: { gap: 8 },
  fieldLabel: { fontSize: 15, fontWeight: '600' },
  fieldInput: {
    borderRadius: 16,
    paddingHorizontal: 18,
    paddingVertical: 16,
    fontSize: 16,
    borderWidth: 1,
    borderTopWidth: 1.5,
    borderLeftWidth: 1.5,
    ...(Platform.OS === 'web' ? { outlineStyle: 'none' } as any : {}),
  },

  saveContainer: {
    paddingHorizontal: 18,
    paddingTop: 14,
  },
  saveButton: {
    borderRadius: 24,
    overflow: 'hidden',
    ...Platform.select({
      ios: { shadowColor: '#1B8A2F', shadowOffset: { width: 0, height: 6 }, shadowOpacity: 0.4, shadowRadius: 14 },
      android: { elevation: 10 },
      default: { shadowColor: '#1B8A2F', shadowOffset: { width: 0, height: 6 }, shadowOpacity: 0.4, shadowRadius: 14 },
    }),
  },
  saveGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 18,
    gap: 10,
  },
  saveText: { fontSize: 17, fontWeight: '700', color: '#FFF' },
});
