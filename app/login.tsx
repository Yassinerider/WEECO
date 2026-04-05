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

type AuthMode = 'landing' | 'login' | 'register';
type RegisterStep = 'credentials' | 'otp' | 'role';

export default function LoginScreen() {
  const { sendOTP, verifyOTPAndLogin, signInWithPassword, operationLoading } = useAuth();
  const { showAlert } = useAlert();
  const responsive = useResponsive();

  const [mode, setMode] = useState<AuthMode>('landing');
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
      showAlert('Erreur', 'Le mot de passe doit contenir au moins 6 caracteres.');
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
    showAlert('Code envoye', "Un code de verification a ete envoye a votre email.");
    setRegisterStep('otp');
  };

  const handleVerifyOTP = async () => {
    if (!otp.trim() || otp.length < 4) {
      showAlert('Erreur', 'Veuillez entrer le code de verification (4 chiffres).');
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

  // LANDING PAGE - Dark themed with Sign In / Sign Up buttons
  if (mode === 'landing') {
    return (
      <View style={landingStyles.container}>
        <LinearGradient
          colors={['#2A2D2B', '#1E2120', '#161918']}
          style={landingStyles.gradient}
        >
          <View style={landingStyles.content}>
            {/* Logo */}
            <View style={landingStyles.logoArea}>
              <Image
                source={require('../assets/images/weeco-logo.jpeg')}
                style={landingStyles.logo}
                contentFit="contain"
              />
              <View style={landingStyles.brandRow}>
                <Text style={landingStyles.brandWeeco}>weeco</Text>
                <Text style={landingStyles.brandLab}> lab</Text>
              </View>
            </View>

            {/* Buttons */}
            <View style={[landingStyles.buttonsArea, { maxWidth: containerWidth as any }]}>
              <Pressable
                style={({ pressed }) => [landingStyles.signInButton, pressed && { opacity: 0.85 }]}
                onPress={resetToLogin}
              >
                <LinearGradient
                  colors={['#4CB050', '#2E9D3E', '#1B8A2F']}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 0, y: 1 }}
                  style={landingStyles.signInGradient}
                >
                  <Text style={landingStyles.signInText}>Sign In</Text>
                </LinearGradient>
              </Pressable>

              <Pressable
                style={({ pressed }) => [landingStyles.signUpButton, pressed && { opacity: 0.85 }]}
                onPress={resetToRegister}
              >
                <Text style={landingStyles.signUpText}>Sign Up</Text>
              </Pressable>
            </View>
          </View>
        </LinearGradient>
      </View>
    );
  }

  // ROLE SELECTION STEP
  if (mode === 'register' && registerStep === 'role') {
    return (
      <SafeAreaView style={styles.container}>
        <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
          <ScrollView contentContainerStyle={styles.scrollContent} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
            <View style={[styles.formContainer, { maxWidth: containerWidth as any }]}>
              <View style={styles.roleHeader}>
                <View style={styles.roleIconCircle}>
                  <Ionicons name="people" size={32} color={theme.primary} />
                </View>
                <Text style={styles.roleTitle}>Quel est votre profil ?</Text>
                <Text style={styles.roleSubtitle}>Choisissez votre role pour personnaliser votre experience WEECO LAB</Text>
              </View>

              <Pressable style={[styles.roleCard, selectedRole === 'hr' && styles.roleCardSelected]} onPress={() => setSelectedRole('hr')}>
                <View style={styles.roleCardHeader}>
                  <View style={[styles.roleCardIcon, { backgroundColor: '#EFF6FF' }]}>
                    <MaterialIcons name="business" size={28} color={theme.accent} />
                  </View>
                  <View style={[styles.roleRadio, selectedRole === 'hr' && styles.roleRadioSelected]}>
                    {selectedRole === 'hr' ? <View style={styles.roleRadioDot} /> : null}
                  </View>
                </View>
                <Text style={styles.roleCardTitle}>Entreprise / RH</Text>
                <Text style={styles.roleCardDescription}>Je recherche des formateurs professionnels pour mon entreprise</Text>
                <View style={styles.roleFeatures}>
                  <View style={styles.roleFeatureItem}><Ionicons name="checkmark-circle" size={16} color={theme.primary} /><Text style={styles.roleFeatureText}>Decouvrir les formateurs</Text></View>
                  <View style={styles.roleFeatureItem}><Ionicons name="checkmark-circle" size={16} color={theme.primary} /><Text style={styles.roleFeatureText}>Gerer les formations</Text></View>
                  <View style={styles.roleFeatureItem}><Ionicons name="checkmark-circle" size={16} color={theme.primary} /><Text style={styles.roleFeatureText}>Dashboard et statistiques</Text></View>
                </View>
              </Pressable>

              <Pressable style={[styles.roleCard, selectedRole === 'trainer' && styles.roleCardSelected]} onPress={() => setSelectedRole('trainer')}>
                <View style={styles.roleCardHeader}>
                  <View style={[styles.roleCardIcon, { backgroundColor: '#FFF7ED' }]}>
                    <Ionicons name="school" size={28} color="#EA580C" />
                  </View>
                  <View style={[styles.roleRadio, selectedRole === 'trainer' && styles.roleRadioSelected]}>
                    {selectedRole === 'trainer' ? <View style={styles.roleRadioDot} /> : null}
                  </View>
                </View>
                <Text style={styles.roleCardTitle}>Formateur</Text>
                <Text style={styles.roleCardDescription}>Je suis formateur professionnel et je propose mes services</Text>
                <View style={styles.roleFeatures}>
                  <View style={styles.roleFeatureItem}><Ionicons name="checkmark-circle" size={16} color={theme.primary} /><Text style={styles.roleFeatureText}>Publier des articles</Text></View>
                  <View style={styles.roleFeatureItem}><Ionicons name="checkmark-circle" size={16} color={theme.primary} /><Text style={styles.roleFeatureText}>Recevoir des demandes</Text></View>
                  <View style={styles.roleFeatureItem}><Ionicons name="checkmark-circle" size={16} color={theme.primary} /><Text style={styles.roleFeatureText}>Gerer votre profil public</Text></View>
                </View>
              </Pressable>

              <Pressable style={[styles.primaryButton, isLoading && styles.buttonDisabled]} onPress={handleCompleteRegistration} disabled={isLoading}>
                {isLoading ? <ActivityIndicator color="#FFFFFF" size="small" /> : <Text style={styles.primaryButtonText}>Creer mon compte</Text>}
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
        <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
          <ScrollView contentContainerStyle={styles.scrollContent} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
            <View style={[styles.formContainer, { maxWidth: containerWidth as any }]}>
              <View style={styles.otpHeader}>
                <View style={styles.otpIconCircle}><Ionicons name="mail-open" size={32} color={theme.primary} /></View>
                <Text style={styles.otpTitle}>Verification email</Text>
                <Text style={styles.otpSubtitle}>Un code de 4 chiffres a ete envoye a</Text>
                <Text style={styles.otpEmail}>{email}</Text>
              </View>

              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Code de verification</Text>
                <View style={styles.inputRow}>
                  <Ionicons name="key-outline" size={20} color={theme.textTertiary} style={styles.inputIcon} />
                  <TextInput style={styles.input} placeholder="1234" placeholderTextColor={theme.textTertiary} value={otp} onChangeText={setOtp} keyboardType="number-pad" maxLength={4} autoFocus />
                </View>
              </View>

              <Pressable style={[styles.primaryButton, isLoading && styles.buttonDisabled]} onPress={handleVerifyOTP} disabled={isLoading}>
                {isLoading ? <ActivityIndicator color="#FFFFFF" size="small" /> : <Text style={styles.primaryButtonText}>Verifier</Text>}
              </Pressable>

              <Pressable style={styles.resendButton} onPress={handleSendOTP} disabled={isLoading}>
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

  // LOGIN / REGISTER CREDENTIALS FORM
  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
        <ScrollView contentContainerStyle={styles.scrollContent} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
          <View style={[styles.formContainer, { maxWidth: containerWidth as any }]}>
            {/* Logo */}
            <View style={styles.logoArea}>
              <Image source={require('../assets/images/weeco-logo.jpeg')} style={styles.logo} contentFit="contain" />
              <View style={styles.brandRow}>
                <Text style={styles.brandWeeco}>weeco</Text>
                <Text style={styles.brandLab}> lab</Text>
              </View>
              <Text style={styles.brandTagline}>Connectez-vous aux meilleurs formateurs</Text>
            </View>

            {/* Mode Toggle */}
            <View style={styles.modeToggle}>
              <Pressable style={[styles.modeTab, mode === 'login' && styles.modeTabActive]} onPress={resetToLogin}>
                <Text style={[styles.modeTabText, mode === 'login' && styles.modeTabTextActive]}>Connexion</Text>
              </Pressable>
              <Pressable style={[styles.modeTab, mode === 'register' && styles.modeTabActive]} onPress={resetToRegister}>
                <Text style={[styles.modeTabText, mode === 'register' && styles.modeTabTextActive]}>Inscription</Text>
              </Pressable>
            </View>

            {/* Email */}
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Email</Text>
              <View style={styles.inputRow}>
                <Ionicons name="mail-outline" size={20} color={theme.textTertiary} style={styles.inputIcon} />
                <TextInput style={styles.input} placeholder="votre@email.com" placeholderTextColor={theme.textTertiary} value={email} onChangeText={setEmail} keyboardType="email-address" autoCapitalize="none" autoComplete="email" returnKeyType="next" onSubmitEditing={() => passwordRef.current?.focus()} />
              </View>
            </View>

            {/* Password */}
            <View style={styles.inputGroup}>
              <Text style={styles.inputLabel}>Mot de passe</Text>
              <View style={styles.inputRow}>
                <Ionicons name="lock-closed-outline" size={20} color={theme.textTertiary} style={styles.inputIcon} />
                <TextInput ref={passwordRef} style={styles.input} placeholder="Min. 6 caracteres" placeholderTextColor={theme.textTertiary} value={password} onChangeText={setPassword} secureTextEntry={!showPassword} returnKeyType={mode === 'register' ? 'next' : 'done'} onSubmitEditing={mode === 'register' ? () => confirmRef.current?.focus() : handleLogin} />
                <Pressable onPress={() => setShowPassword(!showPassword)} style={styles.eyeButton}>
                  <Ionicons name={showPassword ? 'eye-off-outline' : 'eye-outline'} size={20} color={theme.textTertiary} />
                </Pressable>
              </View>
            </View>

            {/* Confirm Password */}
            {mode === 'register' ? (
              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Confirmer le mot de passe</Text>
                <View style={styles.inputRow}>
                  <Ionicons name="lock-closed-outline" size={20} color={theme.textTertiary} style={styles.inputIcon} />
                  <TextInput ref={confirmRef} style={styles.input} placeholder="Retapez le mot de passe" placeholderTextColor={theme.textTertiary} value={confirmPassword} onChangeText={setConfirmPassword} secureTextEntry={!showPassword} returnKeyType="done" onSubmitEditing={handleSendOTP} />
                </View>
              </View>
            ) : null}

            {/* Action */}
            <Pressable style={[styles.primaryButton, isLoading && styles.buttonDisabled]} onPress={mode === 'login' ? handleLogin : handleSendOTP} disabled={isLoading}>
              {isLoading ? <ActivityIndicator color="#FFFFFF" size="small" /> : <Text style={styles.primaryButtonText}>{mode === 'login' ? 'Se connecter' : 'Continuer'}</Text>}
            </Pressable>

            {/* Back to landing */}
            <Pressable style={styles.backLink} onPress={() => setMode('landing')}>
              <Ionicons name="arrow-back" size={16} color={theme.textSecondary} />
              <Text style={styles.backLinkText}>Retour</Text>
            </Pressable>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

// Landing page styles (dark themed)
const landingStyles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#161918',
  },
  gradient: {
    flex: 1,
  },
  content: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 40,
  },
  logoArea: {
    alignItems: 'center',
    marginBottom: 60,
  },
  logo: {
    width: 120,
    height: 120,
    borderRadius: 28,
    marginBottom: 16,
  },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
  },
  brandWeeco: {
    fontSize: 42,
    fontWeight: '800',
    color: '#FFFFFF',
    letterSpacing: -1,
  },
  brandLab: {
    fontSize: 42,
    fontWeight: '800',
    color: '#A8D843',
    letterSpacing: -1,
  },
  buttonsArea: {
    width: '100%',
    alignSelf: 'center',
    gap: 14,
  },
  signInButton: {
    borderRadius: 14,
    overflow: 'hidden',
    ...Platform.select({
      ios: { shadowColor: '#2E9D3E', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.4, shadowRadius: 12 },
      android: { elevation: 6 },
      default: {},
    }),
  },
  signInGradient: {
    paddingVertical: 16,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 14,
  },
  signInText: {
    fontSize: 18,
    fontWeight: '700',
    color: '#FFFFFF',
    letterSpacing: 0.5,
  },
  signUpButton: {
    paddingVertical: 16,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 14,
    backgroundColor: '#2A2D2B',
    borderWidth: 1.5,
    borderColor: '#4A4D4B',
  },
  signUpText: {
    fontSize: 18,
    fontWeight: '700',
    color: '#FFFFFF',
    letterSpacing: 0.5,
  },
});

// Form page styles
const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: theme.background },
  scrollContent: { flexGrow: 1, justifyContent: 'center', paddingHorizontal: 24, paddingVertical: 32 },
  formContainer: { width: '100%', alignSelf: 'center' },
  logoArea: { alignItems: 'center', marginBottom: 32 },
  logo: { width: 80, height: 80, borderRadius: 20, marginBottom: 12 },
  brandRow: { flexDirection: 'row', alignItems: 'baseline' },
  brandWeeco: { fontSize: 32, fontWeight: '800', color: '#FFFFFF', letterSpacing: -1 },
  brandLab: { fontSize: 32, fontWeight: '800', color: '#A8D843', letterSpacing: -1 },
  brandTagline: { fontSize: 14, color: theme.textSecondary, marginTop: 4, fontWeight: '500' },
  modeToggle: { flexDirection: 'row', backgroundColor: theme.border, borderRadius: 14, padding: 3, marginBottom: 28 },
  modeTab: { flex: 1, paddingVertical: 12, borderRadius: 12, alignItems: 'center' },
  modeTabActive: { backgroundColor: theme.surface, ...Platform.select({ ios: { shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.1, shadowRadius: 4 }, android: { elevation: 2 }, default: {} }) },
  modeTabText: { fontSize: 15, fontWeight: '600', color: theme.textSecondary },
  modeTabTextActive: { color: theme.primary },
  inputGroup: { marginBottom: 18 },
  inputLabel: { fontSize: 13, fontWeight: '600', color: theme.textPrimary, marginBottom: 6, marginLeft: 2 },
  inputRow: { flexDirection: 'row', alignItems: 'center', backgroundColor: theme.surface, borderRadius: 14, borderWidth: 1.5, borderColor: theme.border, paddingHorizontal: 14, minHeight: 52 },
  inputIcon: { marginRight: 10 },
  input: { flex: 1, fontSize: 15, color: theme.textPrimary, paddingVertical: Platform.OS === 'ios' ? 14 : 10, ...(Platform.OS === 'web' ? { outlineStyle: 'none' } as any : {}) },
  eyeButton: { padding: 6 },
  primaryButton: { backgroundColor: theme.primary, borderRadius: 14, paddingVertical: 16, alignItems: 'center', justifyContent: 'center', marginTop: 8, minHeight: 52 },
  buttonDisabled: { opacity: 0.6 },
  primaryButtonText: { fontSize: 16, fontWeight: '700', color: '#FFFFFF' },
  backLink: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', marginTop: 16, gap: 6, paddingVertical: 8 },
  backLinkText: { fontSize: 14, fontWeight: '500', color: theme.textSecondary },
  otpHeader: { alignItems: 'center', marginBottom: 32 },
  otpIconCircle: { width: 72, height: 72, borderRadius: 36, backgroundColor: theme.backgroundTertiary, alignItems: 'center', justifyContent: 'center', marginBottom: 16 },
  otpTitle: { fontSize: 24, fontWeight: '700', color: theme.textPrimary },
  otpSubtitle: { fontSize: 14, color: theme.textSecondary, marginTop: 6 },
  otpEmail: { fontSize: 15, fontWeight: '700', color: theme.primary, marginTop: 2 },
  resendButton: { alignItems: 'center', marginTop: 16, paddingVertical: 8 },
  resendText: { fontSize: 14, fontWeight: '600', color: theme.primary },
  roleHeader: { alignItems: 'center', marginBottom: 28 },
  roleIconCircle: { width: 72, height: 72, borderRadius: 36, backgroundColor: theme.backgroundTertiary, alignItems: 'center', justifyContent: 'center', marginBottom: 16 },
  roleTitle: { fontSize: 24, fontWeight: '700', color: theme.textPrimary },
  roleSubtitle: { fontSize: 14, color: theme.textSecondary, textAlign: 'center', marginTop: 6, lineHeight: 20 },
  roleCard: { backgroundColor: theme.surface, borderRadius: 18, padding: 20, borderWidth: 2, borderColor: theme.border, marginBottom: 16 },
  roleCardSelected: { borderColor: theme.primary, backgroundColor: theme.surfaceTinted },
  roleCardHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 },
  roleCardIcon: { width: 52, height: 52, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  roleRadio: { width: 24, height: 24, borderRadius: 12, borderWidth: 2, borderColor: theme.border, alignItems: 'center', justifyContent: 'center' },
  roleRadioSelected: { borderColor: theme.primary },
  roleRadioDot: { width: 12, height: 12, borderRadius: 6, backgroundColor: theme.primary },
  roleCardTitle: { fontSize: 18, fontWeight: '700', color: theme.textPrimary, marginBottom: 4 },
  roleCardDescription: { fontSize: 14, color: theme.textSecondary, lineHeight: 20, marginBottom: 14 },
  roleFeatures: { gap: 8 },
  roleFeatureItem: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  roleFeatureText: { fontSize: 13, color: theme.textPrimary, fontWeight: '500' },
});
