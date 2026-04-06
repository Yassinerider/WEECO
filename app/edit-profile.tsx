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
import { WeecoLabBanner } from '../components/ui/WeecoLabBanner';
import { GradientBackground } from '../components/layout/GradientBackground';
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
        <SafeAreaView edges={['top']} style={styles.container}>
          <WeecoLabBanner />
          <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
            <ActivityIndicator size="large" color={theme.primary} />
          </View>
        </SafeAreaView>
      </GradientBackground>
    );
  }

  const displayName = profile?.full_name || profile?.company_name || user?.email?.split('@')[0] || '';
  const displayInitials = displayName.substring(0, 1).toUpperCase();

  return (
    <GradientBackground>
      <SafeAreaView edges={['top']} style={styles.container}>
        <WeecoLabBanner />
        <View style={[styles.header, { backgroundColor: colors.surface, borderBottomColor: colors.border }]}>
          <Pressable style={styles.backButton} onPress={() => router.back()}>
            <Ionicons name="chevron-back" size={24} color={colors.textPrimary} />
          </Pressable>
          <Text style={[styles.headerTitle, { color: colors.textPrimary }]}>{t('editProfile.title')}</Text>
          <View style={{ width: 44 }} />
        </View>

        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          style={{ flex: 1 }}
        >
          <ScrollView
            style={{ flex: 1 }}
            contentContainerStyle={{ padding: 20, paddingBottom: insets.bottom + 100 }}
            showsVerticalScrollIndicator={false}
          >
            {/* Avatar Section */}
            <View style={[styles.avatarSection, { backgroundColor: colors.surface, borderColor: colors.border }]}>
              <View style={styles.avatarRing}>
                <Avatar initial={displayInitials} color={theme.primary} size={88} fontSize={32} name={displayName} />
              </View>
              <Text style={[styles.emailText, { color: colors.textSecondary }]}>{user?.email}</Text>
              <View style={[styles.roleBadge, { backgroundColor: theme.primary + '15' }]}>
                <Text style={[styles.roleText, { color: theme.primary }]}>
                  {profile?.role === 'trainer' ? t('profile.trainer') : profile?.role === 'admin' ? 'Admin' : t('profile.company')}
                </Text>
              </View>
            </View>

            {/* Form Fields */}
            <View style={[styles.formSection, { backgroundColor: colors.surface, borderColor: colors.border }]}>
              <Text style={[styles.sectionLabel, { color: colors.textTertiary }]}>{t('editProfile.personalInfo')}</Text>

              <View style={styles.fieldGroup}>
                <Text style={[styles.fieldLabel, { color: colors.textPrimary }]}>{t('editProfile.fullName')}</Text>
                <TextInput
                  style={[styles.fieldInput, { backgroundColor: colors.inputBg, color: colors.textPrimary, borderColor: colors.border }]}
                  value={fullName}
                  onChangeText={setFullName}
                  placeholder={t('editProfile.fullNamePlaceholder')}
                  placeholderTextColor={colors.textTertiary}
                  autoCapitalize="words"
                />
              </View>

              <View style={styles.fieldGroup}>
                <Text style={[styles.fieldLabel, { color: colors.textPrimary }]}>{t('editProfile.companyName')}</Text>
                <TextInput
                  style={[styles.fieldInput, { backgroundColor: colors.inputBg, color: colors.textPrimary, borderColor: colors.border }]}
                  value={companyName}
                  onChangeText={setCompanyName}
                  placeholder={t('editProfile.companyNamePlaceholder')}
                  placeholderTextColor={colors.textTertiary}
                  autoCapitalize="words"
                />
              </View>

              <View style={styles.fieldGroup}>
                <Text style={[styles.fieldLabel, { color: colors.textPrimary }]}>{t('editProfile.phone')}</Text>
                <TextInput
                  style={[styles.fieldInput, { backgroundColor: colors.inputBg, color: colors.textPrimary, borderColor: colors.border }]}
                  value={phone}
                  onChangeText={setPhone}
                  placeholder={t('editProfile.phonePlaceholder')}
                  placeholderTextColor={colors.textTertiary}
                  keyboardType="phone-pad"
                />
              </View>
            </View>
          </ScrollView>
        </KeyboardAvoidingView>

        {/* Save Button */}
        <View style={[styles.saveContainer, { paddingBottom: insets.bottom + 16, backgroundColor: 'transparent' }]}>
          <Pressable
            style={[styles.saveButton, saving && { opacity: 0.6 }]}
            onPress={handleSave}
            disabled={saving}
          >
            <LinearGradient
              colors={[theme.primary, theme.primaryLime]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={styles.saveGradient}
            >
              {saving ? (
                <ActivityIndicator color="#FFF" size="small" />
              ) : (
                <>
                  <Ionicons name="checkmark-circle" size={20} color="#FFF" />
                  <Text style={styles.saveText}>{t('editProfile.save')}</Text>
                </>
              )}
            </LinearGradient>
          </Pressable>
        </View>
      </SafeAreaView>
    </GradientBackground>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 10,
    borderBottomWidth: 1,
  },
  backButton: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  headerTitle: { flex: 1, fontSize: 17, fontWeight: '600', textAlign: 'center' },

  avatarSection: {
    alignItems: 'center',
    paddingVertical: 24,
    borderRadius: 18,
    borderWidth: 1,
    marginBottom: 16,
  },
  avatarRing: {
    borderWidth: 3,
    borderColor: theme.primary + '30',
    borderRadius: 50,
    padding: 3,
    marginBottom: 12,
  },
  emailText: { fontSize: 14, marginBottom: 8 },
  roleBadge: {
    paddingHorizontal: 14,
    paddingVertical: 5,
    borderRadius: 12,
  },
  roleText: { fontSize: 13, fontWeight: '700' },

  formSection: {
    borderRadius: 18,
    padding: 20,
    borderWidth: 1,
    gap: 18,
  },
  sectionLabel: {
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 1,
    textTransform: 'uppercase',
    marginBottom: 4,
  },
  fieldGroup: { gap: 6 },
  fieldLabel: { fontSize: 14, fontWeight: '600' },
  fieldInput: {
    borderRadius: 14,
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontSize: 16,
    borderWidth: 1,
    ...(Platform.OS === 'web' ? { outlineStyle: 'none' } as any : {}),
  },

  saveContainer: {
    paddingHorizontal: 20,
    paddingTop: 12,
  },
  saveButton: {
    borderRadius: 16,
    overflow: 'hidden',
  },
  saveGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    gap: 8,
  },
  saveText: { fontSize: 16, fontWeight: '700', color: '#FFF' },
});
