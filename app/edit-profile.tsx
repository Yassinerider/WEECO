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
import { useTheme } from '../contexts/ThemeContext';
import { useLanguage } from '../contexts/LanguageContext';

export default function EditProfileScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { user } = useAuth();
  const { showAlert } = useAlert();
  const { profile, profileLoading, updateProfile, refreshProfile } = useUserProfile();
  const { colors, isDark, shadows } = useTheme();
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
        {/* Header */}
        <View style={styles.header}>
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
            contentContainerStyle={{ padding: 16, paddingBottom: insets.bottom + 100 }}
            showsVerticalScrollIndicator={false}
          >
            {/* Avatar Section */}
            <View style={[styles.avatarSection, { backgroundColor: colors.surface, ...shadows.neumorphic }]}>
              <View style={[styles.avatarOuterRing, { borderColor: isDark ? '#2E9D3E80' : '#2E9D3E30', backgroundColor: isDark ? '#2E9D3E15' : '#2E9D3E08' }]}>
                <Avatar initial={displayInitials} color={theme.primary} size={90} fontSize={34} name={displayName} />
              </View>
              <Text style={[styles.emailText, { color: colors.textSecondary }]}>{user?.email}</Text>
              <View style={[styles.roleBadge, { backgroundColor: isDark ? '#1A2A1A' : '#E0F2E0' }]}>
                <Text style={[styles.roleText, { color: theme.primary }]}>
                  {profile?.role === 'trainer' ? t('profile.trainer') : profile?.role === 'admin' ? 'Admin' : t('profile.company')}
                </Text>
              </View>
            </View>

            {/* Form Section */}
            <View style={[styles.formSection, { backgroundColor: colors.surface, ...shadows.neumorphic }]}>
              <Text style={[styles.sectionLabel, { color: isDark ? '#5A6270' : '#7A8494' }]}>{t('editProfile.personalInfo')}</Text>

              <View style={styles.fieldGroup}>
                <Text style={[styles.fieldLabel, { color: colors.textPrimary }]}>{t('editProfile.fullName')}</Text>
                <TextInput
                  style={[styles.fieldInput, {
                    backgroundColor: isDark ? '#1A1F26' : '#F2F4F7',
                    color: colors.textPrimary,
                    borderColor: isDark ? '#21262D' : '#E0E4EA',
                  }]}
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
                  style={[styles.fieldInput, {
                    backgroundColor: isDark ? '#1A1F26' : '#F2F4F7',
                    color: colors.textPrimary,
                    borderColor: isDark ? '#21262D' : '#E0E4EA',
                  }]}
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
                  style={[styles.fieldInput, {
                    backgroundColor: isDark ? '#1A1F26' : '#F2F4F7',
                    color: colors.textPrimary,
                    borderColor: isDark ? '#21262D' : '#E0E4EA',
                  }]}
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

        {/* Save Button - green gradient */}
        <View style={[styles.saveContainer, { paddingBottom: insets.bottom + 16 }]}>
          <Pressable
            style={[styles.saveButton, saving && { opacity: 0.6 }]}
            onPress={handleSave}
            disabled={saving}
          >
            <LinearGradient
              colors={[theme.primary, '#3AAF4A']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={styles.saveGradient}
            >
              {saving ? (
                <ActivityIndicator color="#FFF" size="small" />
              ) : (
                <>
                  <Ionicons name="checkmark-circle" size={22} color="#FFF" />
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
  },
  backButton: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },
  headerTitle: { flex: 1, fontSize: 20, fontWeight: '700', textAlign: 'center' },

  avatarSection: {
    alignItems: 'center',
    paddingVertical: 28,
    borderRadius: 24,
    marginBottom: 16,
  },
  avatarOuterRing: {
    borderWidth: 4,
    borderRadius: 56,
    padding: 5,
    marginBottom: 14,
  },
  emailText: { fontSize: 14, marginBottom: 10 },
  roleBadge: {
    paddingHorizontal: 20,
    paddingVertical: 7,
    borderRadius: 16,
  },
  roleText: { fontSize: 13, fontWeight: '700' },

  formSection: {
    borderRadius: 24,
    padding: 20,
    gap: 18,
  },
  sectionLabel: {
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 1.2,
    textTransform: 'uppercase',
    marginBottom: 4,
  },
  fieldGroup: { gap: 7 },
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
    paddingHorizontal: 16,
    paddingTop: 12,
  },
  saveButton: {
    borderRadius: 22,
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
