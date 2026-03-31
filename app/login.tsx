import React, { useState, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  Pressable,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Image } from 'expo-image';
import { Ionicons, MaterialIcons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useAuth, useAlert } from '@/template';
import { theme } from '../constants/theme';
import { useResponsive } from '../hooks/useResponsive';
import { updateUserProfile, UserRole } from '../services/profileService';

type AuthMode = 'login' | 'register';
type RegisterStep = 'credentials' | 'otp' | 'role';

export default function LoginScreen() {
  const { sendOTP, verifyOTPAndLogin, signInWithPassword, operationLoading } = useAuth();
  const { showAlert } = useAlert();
  const responsive = useResponsive();

  const [mode, setMode] = useState<AuthMode>('login');
  const [registerStep, setRegisterStep] = useState<RegisterStep>('credentials');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [otp, setOtp] = useState('');
  const [selectedRole, setSelectedRole] = useState<UserRole>('hr');
  const [showPassword, setShowPassword] = useState(false);
  const [localLoading, setLocalLoading] = useState(false);

  const passwordRef = useRef<TextInput>(null);
  const confirmRef = useRef<TextInput>(null);

  const isLoading = operationLoading || localLoading;

  const handleLogin = async () => {
    if (!email.trim() || !password.trim()) {
      showAlert('Erreur', 'Veuillez remplir tous les champs.');
      return;
    }
    const { error } = await signInWithPassword(email.trim(), password);
    if (error) {
      showAlert('Erreur de connexion', error);
    }
  };

  const handleSendOTP = async () => {
    if (!email.trim()) {
      showAlert('Erreur', 'Veuillez entrer votre email.');
      return;
    }
    if (!password.trim() || password.length < 6) {
      showAlert('Erreur', 'Le mot de passe doit contenir au moins 6 caractères.');
      return;
    }
    if (password !== confirmPassword) {
      showAlert('Erreur', 'Les mots de passe ne correspondent pas.');
      return;
    }
    const { error } = await sendOTP(email.trim());
    if (error) {
      showAlert('Erreur', error);
      return;
    }
    showAlert('Code envoyé', "Un code de vérification a été envoyé à votre email.");
    setRegisterStep('otp');
  };

  const handleVerifyOTP = async () => {
    if (!otp.trim() || otp.length < 4) {
      showAlert('Erreur', 'Veuillez entrer le code de vérification (4 chiffres).');
      return;
    }
    setRegisterStep('role');
  };

  const handleCompleteRegistration = async () => {
    setLocalLoading(true);
    const { error, user } = await verifyOTPAndLogin(email.trim(), otp.trim(), { password });
    if (error) {
      setLocalLoading(false);
      showAlert('Erreur', error);
      setRegisterStep('otp');
      return;
    }
    if (user) {
      await updateUserProfile(user.id, { role: selectedRole });
    }
    setLocalLoading(false);
    // AuthRouter will handle redirect
  };

  const resetToLogin = () => {
    setMode('login');
    setRegisterStep('credentials');
    setOtp('');
  };

  const resetToRegister = () => {
    setMode('register');
    setRegisterStep('credentials');
    setOtp('');
  };

  const containerWidth = responsive.value('100%', '100%', 460);

  // ROLE SELECTION STEP
  if (mode === 'register' && registerStep === 'role') {
    return (
      <SafeAreaView style={styles.container}>
        <KeyboardAvoidingView
          style={{ flex: 1 }}
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        >
          <ScrollView
            contentContainerStyle={styles.scrollContent}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
            <View style={[styles.formContainer, { maxWidth: containerWidth as any }]}>
              <View style={styles.roleHeader}>
                <View style={styles.roleIconCircle}>
                  <Ionicons name="people" size={32} color={theme.primary} />
                </View>
                <Text style={styles.roleTitle}>Quel est votre profil ?</Text>
                <Text style={styles.roleSubtitle}>
                  Choisissez votre rôle pour personnaliser votre expérience WEECO LAB
                </Text>
              </View>

              {/* HR Role Card */}
              <Pressable
                style={[
                  styles.roleCard,
                  selectedRole === 'hr' && styles.roleCardSelected,
                ]}
                onPress={() => setSelectedRole('hr')}
              >
                <View style={styles.roleCardHeader}>
                  <View style={[styles.roleCardIcon, { backgroundColor: '#EFF6FF' }]}>
                    <MaterialIcons name="business" size={28} color={theme.accent} />
                  </View>
                  <View style={[
                    styles.roleRadio,
                    selectedRole === 'hr' && styles.roleRadioSelected,
                  ]}>
                    {selectedRole === 'hr' && <View style={styles.roleRadioDot} />}
                  </View>
                </View>
                <Text style={styles.roleCardTitle}>Entreprise / RH</Text>
                <Text style={styles.roleCardDescription}>
                  Je recherche des formateurs professionnels pour mon entreprise
                </Text>
                <View style={styles.roleFeatures}>
                  <View style={styles.roleFeatureItem}>
                    <Ionicons name="checkmark-circle" size={16} color={theme.primary} />
                    <Text style={styles.roleFeatureText}>Découvrir les formateurs</Text>
                  </View>
                  <View style={styles.roleFeatureItem}>
                    <Ionicons name="checkmark-circle" size={16} color={theme.primary} />
                    <Text style={styles.roleFeatureText}>Gérer les formations</Text>
                  </View>
                  <View style={styles.roleFeatureItem}>
                    <Ionicons name="checkmark-circle" size={16} color={theme.primary} />
                    <Text style={styles.roleFeatureText}>Dashboard et statistiques</Text>
                  </View>
                </View>
              </Pressable>

              {/* Trainer Role Card */}
              <Pressable
                style={[
                  styles.roleCard,
                  selectedRole === 'trainer' && styles.roleCardSelected,
                ]}
                onPress={() => setSelectedRole('trainer')}
              >
                <View style={styles.roleCardHeader}>
                  <View style={[styles.roleCardIcon, { backgroundColor: '#FFF7ED' }]}>
                    <Ionicons name="school" size={28} color="#EA580C" />
                  </View>
                  <View style={[
                    styles.roleRadio,
                    selectedRole === 'trainer' && styles.roleRadioSelected,
                  ]}>
                    {selectedRole === 'trainer' && <View style={styles.roleRadioDot} />}
                  </View>
                </View>
                <Text style={styles.roleCardTitle}>Formateur</Text>
                <Text style={styles.roleCardDescription}>
                  Je suis formateur professionnel et je propose mes services
                </Text>
                <View style={styles.roleFeatures}>
                  <View style={styles.roleFeatureItem}>
                    <Ionicons name="checkmark-circle" size={16} color={theme.primary} />
                    <Text style={styles.roleFeatureText}>Publier des articles</Text>
                  </View>
                  <View style={styles.roleFeatureItem}>
                    <Ionicons name="checkmark-circle" size={16} color={theme.primary} />
                    <Text style={styles.roleFeatureText}>Recevoir des demandes</Text>
                  </View>
                  <View style={styles.roleFeatureItem}>
                    <Ionicons name="checkmark-circle" size={16} color={theme.primary} />
                    <Text style={styles.roleFeatureText}>Gérer votre profil public</Text>
                  </View>
                </View>
              </Pressable>

              <Pressable
                style={[styles.primaryButton, isLoading && styles.buttonDisabled]}
                onPress={handleCompleteRegistration}
                disabled={isLoading}
              >
                {isLoading ? (
                  <ActivityIndicator color="#FFFFFF" size="small" />
                ) : (
                  <Text style={styles.primaryButtonText}>Créer mon compte</Text>
                )}
              </Pressable>

              <Pressable style={styles.backLink} onPress={() => setRegisterStep('otp')}>
                <Ionicons name="arrow-back" size={16} color={theme.textSecondary} />
                <Text style={styles.backLinkText}>Retour</Text>
              </Pressable>
            </View>
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    );
  }

  // OTP STEP
  if (mode === 'register' && registerStep === 'otp') {
    return (
      <SafeAreaView style={styles.container}>
        <KeyboardAvoidingView
          style={{ flex: 1 }}
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        >
          <ScrollView
            contentContainerStyle={styles.scrollContent}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
            <View style={[styles.formContainer, { maxWidth: containerWidth as any }]}>
              <View style={styles.otpHeader}>
                <View style={styles.otpIconCircle}>
                  <Ionicons name="mail-open" size={32} color={theme.primary} />
                </View>
                <Text style={styles.otpTitle}>Vérification email</Text>
                <Text style={styles.otpSubtitle}>
                  Un code de 4 chiffres a été envoyé à
                </Text>
                <Text style={styles.otpEmail}>{email}</Text>
              </View>

              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Code de vérification</Text>
                <View style={styles.inputRow}>
                  <Ionicons name="key-outline" size={20} color={theme.textTertiary} style={styles.inputIcon} />
                  <TextInput
                    style={styles.input}
                    placeholder="1234"
                    placeholderTextColor={theme.textTertiary}
                    value={otp}
                    onChangeText={setOtp}
                    keyboardType="number-pad"
                    maxLength={4}
                    autoFocus
                  />
                </View>
              </View>

              <Pressable
                style={[styles.primaryButton, isLoading && styles.buttonDisabled]}
                onPress={handleVerifyOTP}
                disabled={isLoading}
              >
                {isLoading ? (
                  <ActivityIndicator color="#FFFFFF" size="small" />
                ) : (
                  <Text style={styles.primaryButtonText}>Vérifier</Text>
                )}
              </Pressable>

              <Pressable
                style={styles.resendButton}
                onPress={handleSendOTP}
                disabled={isLoading}
              >
                <Text style={styles.resendText}>Renvoyer le code</Text>
              </Pressable>

              <Pressable style={styles.backLink} onPress={() => setRegisterStep('credentials')}>
                <Ionicons name="arrow-back" size={16} color={theme.textSecondary} />
                <Text style={styles.backLinkText}>Modifier email</Text>
              </Pressable>
            </View>
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    );
  }

  // LOGIN / REGISTER CREDENTIALS
  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View style={[styles.formContainer, { maxWidth: containerWidth as any }]}>
            {/* Logo */}
            <View style={styles.logoArea}>
              <Image
                source={require('../assets/images/weeco-logo.jpeg')}
                style={styles.logo}
                contentFit="contain"
              />
              <Text style={styles.brandName}>WEECO LAB</Text>
              <Text style={styles.brandTagline}>
                Connectez-vous aux meilleurs formateurs
              </Text>
            </View>

            {/* Mode Toggle */}
            <View style={styles.modeToggle}>
              <Pressable
                style={[styles.modeTab, mode === 'login' && styles.modeTabActive]}
                onPress={resetToLogin}
              >
                <Text style={[styles.modeTabText, mode === 'login' && styles.modeTabTextActive]}>
                  Connexion
                </Text>
              </Pressable>
              <Pressable
                style={[styles.modeTab, mode === 'register' && styles.modeTabActive]}
                onPress={resetToRegister}
              >
                <Text style={[styles.modeTabText, mode === 'register' && styles.modeTabTextActive]}>
                  Inscription
                </Text>
              </Pressable>
            </View>

            {/* Email Input */}
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Email</Text>
              <View style={styles.inputRow}>
                <Ionicons name="mail-outline" size={20} color={theme.textTertiary} style={styles.inputIcon} />
                <TextInput
                  style={styles.input}
                  placeholder="votre@email.com"
                  placeholderTextColor={theme.textTertiary}
                  value={email}
                  onChangeText={setEmail}
                  keyboardType="email-address"
                  autoCapitalize="none"
                  autoComplete="email"
                  returnKeyType="next"
                  onSubmitEditing={() => passwordRef.current?.focus()}
                />
              </View>
            </View>

            {/* Password Input */}
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Mot de passe</Text>
              <View style={styles.inputRow}>
                <Ionicons name="lock-closed-outline" size={20} color={theme.textTertiary} style={styles.inputIcon} />
                <TextInput
                  ref={passwordRef}
                  style={styles.input}
                  placeholder="Min. 6 caractères"
                  placeholderTextColor={theme.textTertiary}
                  value={password}
                  onChangeText={setPassword}
                  secureTextEntry={!showPassword}
                  returnKeyType={mode === 'register' ? 'next' : 'done'}
                  onSubmitEditing={mode === 'register' ? () => confirmRef.current?.focus() : handleLogin}
                />
                <Pressable onPress={() => setShowPassword(!showPassword)} style={styles.eyeButton}>
                  <Ionicons
                    name={showPassword ? 'eye-off-outline' : 'eye-outline'}
                    size={20}
                    color={theme.textTertiary}
                  />
                </Pressable>
              </View>
            </View>

            {/* Confirm Password (Register only) */}
            {mode === 'register' && (
              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Confirmer le mot de passe</Text>
                <View style={styles.inputRow}>
                  <Ionicons name="lock-closed-outline" size={20} color={theme.textTertiary} style={styles.inputIcon} />
                  <TextInput
                    ref={confirmRef}
                    style={styles.input}
                    placeholder="Retapez le mot de passe"
                    placeholderTextColor={theme.textTertiary}
                    value={confirmPassword}
                    onChangeText={setConfirmPassword}
                    secureTextEntry={!showPassword}
                    returnKeyType="done"
                    onSubmitEditing={handleSendOTP}
                  />
                </View>
              </View>
            )}

            {/* Action Button */}
            <Pressable
              style={[styles.primaryButton, isLoading && styles.buttonDisabled]}
              onPress={mode === 'login' ? handleLogin : handleSendOTP}
              disabled={isLoading}
            >
              {isLoading ? (
                <ActivityIndicator color="#FFFFFF" size="small" />
              ) : (
                <Text style={styles.primaryButtonText}>
                  {mode === 'login' ? 'Se connecter' : 'Continuer'}
                </Text>
              )}
            </Pressable>

            {/* Switch Mode */}
            <View style={styles.switchRow}>
              <Text style={styles.switchText}>
                {mode === 'login' ? "Pas encore de compte ?" : "Déjà un compte ?"}
              </Text>
              <Pressable onPress={mode === 'login' ? resetToRegister : resetToLogin}>
                <Text style={styles.switchLink}>
                  {mode === 'login' ? "S'inscrire" : "Se connecter"}
                </Text>
              </Pressable>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: theme.backgroundSecondary,
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
    paddingHorizontal: 24,
    paddingVertical: 32,
  },
  formContainer: {
    width: '100%',
    alignSelf: 'center',
  },
  // Logo
  logoArea: {
    alignItems: 'center',
    marginBottom: 32,
  },
  logo: {
    width: 80,
    height: 80,
    borderRadius: 20,
    marginBottom: 12,
  },
  brandName: {
    fontSize: 32,
    fontWeight: '800',
    color: theme.primary,
    letterSpacing: -1,
  },
  brandTagline: {
    fontSize: 14,
    color: theme.textSecondary,
    marginTop: 4,
    fontWeight: '500',
  },
  // Mode Toggle
  modeToggle: {
    flexDirection: 'row',
    backgroundColor: theme.border,
    borderRadius: 14,
    padding: 3,
    marginBottom: 28,
  },
  modeTab: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 12,
    alignItems: 'center',
  },
  modeTabActive: {
    backgroundColor: '#FFFFFF',
    ...Platform.select({
      ios: { shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.1, shadowRadius: 4 },
      android: { elevation: 2 },
      default: {},
    }),
  },
  modeTabText: {
    fontSize: 15,
    fontWeight: '600',
    color: theme.textSecondary,
  },
  modeTabTextActive: {
    color: theme.primary,
  },
  // Inputs
  inputGroup: {
    marginBottom: 18,
  },
  inputLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: theme.textPrimary,
    marginBottom: 6,
    marginLeft: 2,
  },
  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: theme.border,
    paddingHorizontal: 14,
    minHeight: 52,
  },
  inputIcon: {
    marginRight: 10,
  },
  input: {
    flex: 1,
    fontSize: 15,
    color: theme.textPrimary,
    paddingVertical: Platform.OS === 'ios' ? 14 : 10,
    ...(Platform.OS === 'web' ? { outlineStyle: 'none' } as any : {}),
  },
  eyeButton: {
    padding: 6,
  },
  // Primary Button
  primaryButton: {
    backgroundColor: theme.primary,
    borderRadius: 14,
    paddingVertical: 16,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 8,
    minHeight: 52,
  },
  buttonDisabled: {
    opacity: 0.6,
  },
  primaryButtonText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  // Switch
  switchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 20,
    gap: 6,
  },
  switchText: {
    fontSize: 14,
    color: theme.textSecondary,
  },
  switchLink: {
    fontSize: 14,
    fontWeight: '700',
    color: theme.primary,
  },
  // OTP Step
  otpHeader: {
    alignItems: 'center',
    marginBottom: 32,
  },
  otpIconCircle: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: theme.backgroundTertiary,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  otpTitle: {
    fontSize: 24,
    fontWeight: '700',
    color: theme.textPrimary,
  },
  otpSubtitle: {
    fontSize: 14,
    color: theme.textSecondary,
    marginTop: 6,
  },
  otpEmail: {
    fontSize: 15,
    fontWeight: '700',
    color: theme.primary,
    marginTop: 2,
  },
  resendButton: {
    alignItems: 'center',
    marginTop: 16,
    paddingVertical: 8,
  },
  resendText: {
    fontSize: 14,
    fontWeight: '600',
    color: theme.primary,
  },
  backLink: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 16,
    gap: 6,
    paddingVertical: 8,
  },
  backLinkText: {
    fontSize: 14,
    fontWeight: '500',
    color: theme.textSecondary,
  },
  // Role Selection Step
  roleHeader: {
    alignItems: 'center',
    marginBottom: 28,
  },
  roleIconCircle: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: theme.backgroundTertiary,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  roleTitle: {
    fontSize: 24,
    fontWeight: '700',
    color: theme.textPrimary,
  },
  roleSubtitle: {
    fontSize: 14,
    color: theme.textSecondary,
    textAlign: 'center',
    marginTop: 6,
    lineHeight: 20,
  },
  roleCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    padding: 20,
    borderWidth: 2,
    borderColor: theme.border,
    marginBottom: 16,
  },
  roleCardSelected: {
    borderColor: theme.primary,
    backgroundColor: theme.backgroundTertiary,
  },
  roleCardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  roleCardIcon: {
    width: 52,
    height: 52,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  roleRadio: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: theme.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  roleRadioSelected: {
    borderColor: theme.primary,
  },
  roleRadioDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: theme.primary,
  },
  roleCardTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: theme.textPrimary,
    marginBottom: 4,
  },
  roleCardDescription: {
    fontSize: 14,
    color: theme.textSecondary,
    lineHeight: 20,
    marginBottom: 14,
  },
  roleFeatures: {
    gap: 8,
  },
  roleFeatureItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  roleFeatureText: {
    fontSize: 13,
    color: theme.textPrimary,
    fontWeight: '500',
  },
});
