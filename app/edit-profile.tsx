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
  const { colors, isDark, isGlass } = useTheme();
  const { t } = useLanguage();

  const [fullName, setFullName] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [phone, setPhone] = useState('');
  const [saving, setSaving] = useState(false);

  const glR = isGlass ? 45 : 24;
  const glRMed = isGlass ? 35 : 24;
  const glRInput = isGlass ? 18 : 14;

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

  // Input field styles adapt per visual mode
  const inputStyle = [
    s.fieldInput,
    {
      backgroundColor: isDark ? '#1A1F26' : isGlass ? 'rgba(255,255,255,0.35)' : '#F4F6FA',
      color: colors.textPrimary,
      borderColor: isDark ? '#21262D' : isGlass ? 'rgba(200,212,228,0.35)' : '#D8DEE6',
      borderRadius: glRInput,
      // Glass mode: subtle inset look with white bottom/right highlight
      ...(isGlass ? {
        borderTopColor: 'rgba(180,192,210,0.28)',
        borderLeftColor: 'rgba(185,196,214,0.25)',
        borderBottomColor: 'rgba(255,255,255,0.55)',
        borderRightColor: 'rgba(255,255,255,0.45)',
      } : {}),
    },
  ];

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
            contentContainerStyle={{ paddingHorizontal: 16, paddingBottom: insets.bottom + 110 }}
            showsVerticalScrollIndicator={false}
          >
            {/* Avatar Section */}
            <NeuCard style={[s.avatarSection, { borderRadius: glR }]} elevated>
              {isGlass ? (
                <View style={s.glassAvatarWrapper}>
                  <View style={s.glassAvatarRing}>
                    <Avatar initial={displayInitials} color="#4CAF50" size={100} fontSize={38} name={displayName} />
                  </View>
                  <View style={s.onlineDot} />
                </View>
              ) : (
                <View style={[s.avatarOuterRing, {
                  borderColor: isDark ? '#4CAF5060' : '#4CAF5030',
                  backgroundColor: isDark ? '#4CAF5015' : '#4CAF5008',
                }]}>
                  <View style={[s.avatarInnerGlow, {
                    backgroundColor: isDark ? '#4CAF5020' : '#4CAF500C',
                  }]}>
                    <Avatar initial={displayInitials} color="#4CAF50" size={88} fontSize={34} name={displayName} />
                  </View>
                </View>
              )}
              <Text style={[s.emailText, { color: colors.textSecondary }]}>{user?.email}</Text>
              <View style={[s.roleBadge, {
                backgroundColor: isDark ? '#1A2A1A' : isGlass ? 'rgba(76,175,80,0.08)' : '#DCF3DD',
                borderRadius: isGlass ? 20 : 16,
              }]}>
                <Text style={s.roleText}>
                  {profile?.role === 'trainer' ? t('profile.trainer') : profile?.role === 'admin' ? 'Admin' : t('profile.company')}
                </Text>
              </View>
            </NeuCard>

            {/* Form Section */}
            <NeuCard style={[s.formSection, { borderRadius: glRMed }]}>
              <Text style={[s.sectionLabel, { color: isDark ? '#5A6270' : '#7A8A9C' }]}>{t('editProfile.personalInfo')}</Text>

              <View style={s.fieldGroup}>
                <Text style={[s.fieldLabel, { color: colors.textPrimary }]}>{t('editProfile.fullName')}</Text>
                <TextInput
                  style={inputStyle}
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
                  style={inputStyle}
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
                  style={inputStyle}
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

        {/* Save Button */}
        <View style={[s.saveContainer, { paddingBottom: insets.bottom + 16 }]}>
          <Pressable
            style={[s.saveButton, { borderRadius: isGlass ? 28 : 22 }, saving && { opacity: 0.6 }]}
            onPress={handleSave}
            disabled={saving}
          >
            <LinearGradient
              colors={['#4CAF50', '#2E9D3E', '#1B8A2F']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={[s.saveGradient, { borderRadius: isGlass ? 28 : 22 }]}
            >
              {saving ? (
                <ActivityIndicator color="#FFF" size="small" />
              ) : (
                <>
                  <Ionicons name="checkmark-circle" size={22} color="#FFF" />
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
  headerTitle: { flex: 1, fontSize: 20, fontWeight: '700', textAlign: 'center' },
  avatarSection: {
    alignItems: 'center',
    paddingVertical: 28,
    marginTop: 8,
    marginBottom: 16,
  },
  avatarOuterRing: {
    borderWidth: 3.5,
    borderRadius: 58,
    padding: 5,
    marginBottom: 14,
  },
  avatarInnerGlow: {
    borderRadius: 50,
    padding: 3,
  },
  // Glass avatar with white ring + online dot
  glassAvatarWrapper: {
    position: 'relative',
    marginBottom: 14,
  },
  glassAvatarRing: {
    borderWidth: 6,
    borderColor: 'rgba(255,255,255,0.60)',
    borderRadius: 62,
    padding: 0,
    ...Platform.select({
      ios: { shadowColor: '#000', shadowOffset: { width: 0, height: 6 }, shadowOpacity: 0.15, shadowRadius: 18 },
      android: { elevation: 8 },
      default: {},
    }),
  },
  onlineDot: {
    position: 'absolute',
    bottom: 4,
    right: 4,
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: '#4ADE80',
    borderWidth: 3,
    borderColor: '#FFFFFF',
    ...Platform.select({
      ios: { shadowColor: '#4ADE80', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.5, shadowRadius: 6 },
      android: { elevation: 4 },
      default: {},
    }),
  },
  emailText: { fontSize: 14, marginBottom: 10 },
  roleBadge: {
    paddingHorizontal: 20,
    paddingVertical: 7,
  },
  roleText: { fontSize: 13, fontWeight: '700', color: '#4CAF50' },
  formSection: {
    padding: 20,
    gap: 18,
  },
  sectionLabel: {
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 1.2,
    textTransform: 'uppercase',
    marginBottom: 2,
  },
  fieldGroup: { gap: 7 },
  fieldLabel: { fontSize: 14, fontWeight: '600' },
  fieldInput: {
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontSize: 15,
    borderWidth: 1,
    ...(Platform.OS === 'web' ? { outlineStyle: 'none' } as any : {}),
  },
  saveContainer: {
    paddingHorizontal: 16,
    paddingTop: 12,
  },
  saveButton: {
    overflow: 'hidden',
    ...Platform.select({
      ios: { shadowColor: '#1B8A2F', shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.35, shadowRadius: 18 },
      android: { elevation: 8 },
      default: { shadowColor: '#1B8A2F', shadowOffset: { width: 0, height: 8 }, shadowOpacity: 0.35, shadowRadius: 18 },
    }),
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
