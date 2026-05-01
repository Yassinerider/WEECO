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
import { theme, Colors } from '../constants/theme';
import { useResponsive } from '../hooks/useResponsive';
import { updateUserProfile, UserRole } from '../services/profileService';

type AuthMode = 'landing' | 'login' | 'register' | 'forgot';
type RegisterStep = 'credentials' | 'otp' | 'role';
type ForgotStep = 'email' | 'otp' | 'newPassword';

const dark = {
  bg: Colors.charcoal400,
  bgAlt: Colors.charcoal300,
  bgCard: Colors.charcoal100,
  surface: Colors.charcoal100,
  surfaceLight: Colors.charcoal50,
  border: Colors.charcoal50,
  borderLight: '#4A4D4F',
  text: '#E7E9EB',
  textSecondary: '#9A9FA5',
  textTertiary: Colors.silver600,
  green: '#86C540',
  greenDark: '#5FA01F',
};

export default function LoginScreen() {
  const { sendOTP, verifyOTPAndLogin, signInWithPassword, operationLoading } = useAuth();
  const { showAlert } = useAlert();
  const responsive = useResponsive();

  const [mode, setMode] = useState<AuthMode>('landing');
  const [registerStep, setRegisterStep] = useState<RegisterStep>('credentials');
  const [forgotStep, setForgotStep] = useState<ForgotStep>('email');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [otp, setOtp] = useState('');
  const [selectedRole, setSelectedRole] = useState<UserRole>('hr');
  const [showPassword, setShowPassword] = useState(false);
  const [localLoading, setLocalLoading] = useState(false);
  const [newPassword, setNewPassword] = useState('');
  const [confirmNewPassword, setConfirmNewPassword] = useState('');

  const passwordRef = useRef<TextInput>(null);
  const confirmRef = useRef<TextInput>(null);
  const newPasswordRef = useRef<TextInput>(null);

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

  // ---- FORGOT PASSWORD HANDLERS ----
  const handleForgotSendOTP = async () => {
    if (!email.trim()) {
      showAlert('Erreur', 'Veuillez entrer votre email.');
      return;
    }
    const { error } = await sendOTP(email.trim());
    if (error) {
      showAlert('Erreur', error);
      return;
    }
    showAlert('Code envoye', "Un code de verification a ete envoye a votre email.");
    setForgotStep('otp');
  };

  const handleForgotVerifyOTP = async () => {
    if (!otp.trim() || otp.length < 4) {
      showAlert('Erreur', 'Veuillez entrer le code de verification (4 chiffres).');
      return;
    }
    setForgotStep('newPassword');
  };

  const handleResetPassword = async () => {
    if (!newPassword.trim() || newPassword.length < 6) {
      showAlert('Erreur', 'Le nouveau mot de passe doit contenir au moins 6 caracteres.');
      return;
    }
    if (newPassword !== confirmNewPassword) {
      showAlert('Erreur', 'Les mots de passe ne correspondent pas.');
      return;
    }
    setLocalLoading(true);
    const { error } = await verifyOTPAndLogin(email.trim(), otp.trim(), { password: newPassword });
    setLocalLoading(false);
    if (error) {
      showAlert('Erreur', error);
      setForgotStep('otp');
      return;
    }
    // User is now logged in with the new password. AuthRouter will redirect.
  };

  const resetToLogin = () => {
    setMode('login');
    setRegisterStep('credentials');
    setForgotStep('email');
    setOtp('');
    setNewPassword('');
    setConfirmNewPassword('');
  };

  const resetToRegister = () => {
    setMode('register');
    setRegisterStep('credentials');
    setOtp('');
  };

  const resetToForgot = () => {
    setMode('forgot');
    setForgotStep('email');
    setOtp('');
    setNewPassword('');
    setConfirmNewPassword('');
  };

  const containerWidth = responsive.value('100%', '100%', 460);

  // ---- LANDING PAGE ----
  if (mode === 'landing') {
    return (
      <View style={landingStyles.container}>
        <LinearGradient colors={['#2A2D2B', '#1E2120', '#161918']} style={landingStyles.gradient}>
          <View style={landingStyles.content}>
            <View style={landingStyles.logoArea}>
              <Image source={require('../assets/images/logo-stacked.png')} style={landingStyles.logo} contentFit="contain" transition={200} />
            </View>
            <View style={[landingStyles.buttonsArea, { maxWidth: containerWidth as any }]}>
              <Pressable style={({ pressed }) => [landingStyles.signInButton, pressed && { opacity: 0.85, transform: [{ scale: 0.98 }] }]} onPress={resetToLogin}>
                <LinearGradient colors={['#86C540', '#5FA01F']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={landingStyles.signInGradient}>
                  <Text style={landingStyles.signInText}>Sign In</Text>
                </LinearGradient>
              </Pressable>
              <Pressable style={({ pressed }) => [landingStyles.signUpButton, pressed && { opacity: 0.85 }]} onPress={resetToRegister}>
                <Text style={landingStyles.signUpText}>Sign Up</Text>
              </Pressable>
            </View>
          </View>
        </LinearGradient>
      </View>
    );
  }

  // ---- FORGOT PASSWORD FLOW ----
  if (mode === 'forgot') {
    // Step: New Password
    if (forgotStep === 'newPassword') {
      return (
        <View style={darkStyles.container}>
          <LinearGradient colors={['#2A2D2B', '#1E2120', '#161918']} style={{ flex: 1 }}>
            <SafeAreaView style={{ flex: 1 }}>
              <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
                <ScrollView contentContainerStyle={darkStyles.scrollContent} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
                  <View style={[darkStyles.formContainer, { maxWidth: containerWidth as any }]}>
                    <View style={{ alignItems: 'center', marginBottom: 32 }}>
                      <View style={darkStyles.iconCircle}><Ionicons name="lock-open" size={32} color={dark.green} /></View>
                      <Text style={darkStyles.title}>Nouveau mot de passe</Text>
                      <Text style={darkStyles.subtitle}>Choisissez un nouveau mot de passe pour votre compte</Text>
                    </View>

                    <View style={darkStyles.inputGroup}>
                      <Text style={darkStyles.inputLabel}>Nouveau mot de passe</Text>
                      <View style={darkStyles.inputRow}>
                        <Ionicons name="lock-closed-outline" size={20} color={dark.textTertiary} style={{ marginRight: 10 }} />
                        <TextInput ref={newPasswordRef} style={darkStyles.input} placeholder="Min. 6 caracteres" placeholderTextColor={dark.textTertiary} value={newPassword} onChangeText={setNewPassword} secureTextEntry={!showPassword} returnKeyType="next" />
                        <Pressable onPress={() => setShowPassword(!showPassword)} style={{ padding: 6 }}>
                          <Ionicons name={showPassword ? 'eye-off-outline' : 'eye-outline'} size={20} color={dark.textTertiary} />
                        </Pressable>
                      </View>
                    </View>

                    <View style={darkStyles.inputGroup}>
                      <Text style={darkStyles.inputLabel}>Confirmer le mot de passe</Text>
                      <View style={darkStyles.inputRow}>
                        <Ionicons name="lock-closed-outline" size={20} color={dark.textTertiary} style={{ marginRight: 10 }} />
                        <TextInput style={darkStyles.input} placeholder="Retapez le mot de passe" placeholderTextColor={dark.textTertiary} value={confirmNewPassword} onChangeText={setConfirmNewPassword} secureTextEntry={!showPassword} returnKeyType="done" onSubmitEditing={handleResetPassword} />
                      </View>
                    </View>

                    <Pressable style={({ pressed }) => [darkStyles.primaryButton, pressed && { opacity: 0.85 }]} onPress={handleResetPassword} disabled={isLoading}>
                      <LinearGradient colors={['#86C540', '#5FA01F']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={{ borderRadius: 14, paddingVertical: 16, alignItems: 'center' }}>
                        <Text style={darkStyles.primaryButtonText}>{isLoading ? 'Chargement...' : 'Reinitialiser'}</Text>
                      </LinearGradient>
                    </Pressable>

                    <Pressable style={darkStyles.backLink} onPress={() => setForgotStep('otp')}>
                      <Ionicons name="arrow-back" size={16} color={dark.textSecondary} />
                      <Text style={darkStyles.backLinkText}>Retour</Text>
                    </Pressable>
                  </View>
                </ScrollView>
              </KeyboardAvoidingView>
            </SafeAreaView>
          </LinearGradient>
        </View>
      );
    }

    // Step: OTP verification
    if (forgotStep === 'otp') {
      return (
        <View style={darkStyles.container}>
          <LinearGradient colors={['#2A2D2B', '#1E2120', '#161918']} style={{ flex: 1 }}>
            <SafeAreaView style={{ flex: 1 }}>
              <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
                <ScrollView contentContainerStyle={darkStyles.scrollContent} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
                  <View style={[darkStyles.formContainer, { maxWidth: containerWidth as any }]}>
                    <View style={{ alignItems: 'center', marginBottom: 32 }}>
                      <View style={darkStyles.iconCircle}><Ionicons name="mail-open" size={32} color={dark.green} /></View>
                      <Text style={darkStyles.title}>Verification email</Text>
                      <Text style={darkStyles.subtitle}>Un code de 4 chiffres a ete envoye a</Text>
                      <Text style={[darkStyles.subtitle, { color: dark.green, fontWeight: '700', marginTop: 2 }]}>{email}</Text>
                    </View>

                    <View style={darkStyles.inputGroup}>
                      <Text style={darkStyles.inputLabel}>Code de verification</Text>
                      <View style={darkStyles.inputRow}>
                        <Ionicons name="key-outline" size={20} color={dark.textTertiary} style={{ marginRight: 10 }} />
                        <TextInput style={darkStyles.input} placeholder="1234" placeholderTextColor={dark.textTertiary} value={otp} onChangeText={setOtp} keyboardType="number-pad" maxLength={4} autoFocus />
                      </View>
                    </View>

                      <Pressable style={({ pressed }) => [darkStyles.primaryButton, pressed && { opacity: 0.85 }]} onPress={handleForgotVerifyOTP} disabled={isLoading}>
                      <LinearGradient colors={['#86C540', '#5FA01F']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={{ borderRadius: 14, paddingVertical: 16, alignItems: 'center' }}>
                        <Text style={darkStyles.primaryButtonText}>{isLoading ? 'Chargement...' : 'Verifier'}</Text>
                      </LinearGradient>
                    </Pressable>

                    <Pressable style={{ alignItems: 'center', marginTop: 16, paddingVertical: 8 }} onPress={handleForgotSendOTP} disabled={isLoading}>
                      <Text style={{ fontSize: 14, fontWeight: '600', color: dark.green }}>Renvoyer le code</Text>
                    </Pressable>

                    <Pressable style={darkStyles.backLink} onPress={() => setForgotStep('email')}>
                      <Ionicons name="arrow-back" size={16} color={dark.textSecondary} />
                      <Text style={darkStyles.backLinkText}>Modifier email</Text>
                    </Pressable>
                  </View>
                </ScrollView>
              </KeyboardAvoidingView>
            </SafeAreaView>
          </LinearGradient>
        </View>
      );
    }

    // Step: Email input
    return (
      <View style={darkStyles.container}>
        <LinearGradient colors={['#2A2D2B', '#1E2120', '#161918']} style={{ flex: 1 }}>
          <SafeAreaView style={{ flex: 1 }}>
            <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
              <ScrollView contentContainerStyle={darkStyles.scrollContent} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
                <View style={[darkStyles.formContainer, { maxWidth: containerWidth as any }]}>
                  <View style={{ alignItems: 'center', marginBottom: 32 }}>
                    <View style={darkStyles.iconCircle}><Ionicons name="key" size={32} color={dark.green} /></View>
                    <Text style={darkStyles.title}>Mot de passe oublie</Text>
                    <Text style={darkStyles.subtitle}>Entrez votre email pour recevoir un code de verification</Text>
                  </View>

                  <View style={darkStyles.inputGroup}>
                    <Text style={darkStyles.inputLabel}>Email</Text>
                    <View style={darkStyles.inputRow}>
                      <Ionicons name="mail-outline" size={20} color={dark.textTertiary} style={{ marginRight: 10 }} />
                      <TextInput style={darkStyles.input} placeholder="votre@email.com" placeholderTextColor={dark.textTertiary} value={email} onChangeText={setEmail} keyboardType="email-address" autoCapitalize="none" autoComplete="email" returnKeyType="done" onSubmitEditing={handleForgotSendOTP} />
                    </View>
                  </View>

                  <Pressable style={({ pressed }) => [darkStyles.primaryButton, pressed && { opacity: 0.85 }]} onPress={handleForgotSendOTP} disabled={isLoading}>
                    <LinearGradient colors={['#86C540', '#5FA01F']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={{ borderRadius: 14, paddingVertical: 16, alignItems: 'center' }}>
                      <Text style={darkStyles.primaryButtonText}>{isLoading ? 'Chargement...' : 'Envoyer le code'}</Text>
                    </LinearGradient>
                  </Pressable>

                  <Pressable style={darkStyles.backLink} onPress={resetToLogin}>
                    <Ionicons name="arrow-back" size={16} color={dark.textSecondary} />
                    <Text style={darkStyles.backLinkText}>Retour a la connexion</Text>
                  </Pressable>
                </View>
              </ScrollView>
            </KeyboardAvoidingView>
          </SafeAreaView>
        </LinearGradient>
      </View>
    );
  }

  // ---- ROLE SELECTION STEP ----
  if (mode === 'register' && registerStep === 'role') {
    return (
      <View style={darkStyles.container}>
        <LinearGradient colors={['#2A2D2B', '#1E2120', '#161918']} style={{ flex: 1 }}>
          <SafeAreaView style={{ flex: 1 }}>
            <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
              <ScrollView contentContainerStyle={darkStyles.scrollContent} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
                <View style={[darkStyles.formContainer, { maxWidth: containerWidth as any }]}>
                  <View style={darkStyles.roleHeader}>
                    <View style={darkStyles.iconCircle}><Ionicons name="people" size={32} color={dark.green} /></View>
                    <Text style={darkStyles.title}>Quel est votre profil ?</Text>
                    <Text style={darkStyles.subtitle}>Choisissez votre role pour personnaliser votre experience WEECO LAB</Text>
                  </View>

                  <Pressable style={[darkStyles.roleCard, selectedRole === 'hr' && darkStyles.roleCardSelected]} onPress={() => setSelectedRole('hr')}>
                    <View style={darkStyles.roleCardHeader}>
                      <View style={[darkStyles.roleCardIcon, { backgroundColor: '#1A2A3A' }]}><MaterialIcons name="business" size={28} color="#60A5FA" /></View>
                      <View style={[darkStyles.roleRadio, selectedRole === 'hr' && darkStyles.roleRadioSelected]}>{selectedRole === 'hr' ? <View style={darkStyles.roleRadioDot} /> : null}</View>
                    </View>
                    <Text style={darkStyles.roleCardTitle}>Entreprise / RH</Text>
                    <Text style={darkStyles.roleCardDescription}>Je recherche des formateurs professionnels pour mon entreprise</Text>
                    <View style={darkStyles.roleFeatures}>
                      <View style={darkStyles.roleFeatureItem}><Ionicons name="checkmark-circle" size={16} color={dark.green} /><Text style={darkStyles.roleFeatureText}>Decouvrir les formateurs</Text></View>
                      <View style={darkStyles.roleFeatureItem}><Ionicons name="checkmark-circle" size={16} color={dark.green} /><Text style={darkStyles.roleFeatureText}>Gerer les formations</Text></View>
                      <View style={darkStyles.roleFeatureItem}><Ionicons name="checkmark-circle" size={16} color={dark.green} /><Text style={darkStyles.roleFeatureText}>Dashboard et statistiques</Text></View>
                    </View>
                  </Pressable>

                  <Pressable style={[darkStyles.roleCard, selectedRole === 'trainer' && darkStyles.roleCardSelected]} onPress={() => setSelectedRole('trainer')}>
                    <View style={darkStyles.roleCardHeader}>
                      <View style={[darkStyles.roleCardIcon, { backgroundColor: '#2A1A0A' }]}><Ionicons name="school" size={28} color="#FB923C" /></View>
                      <View style={[darkStyles.roleRadio, selectedRole === 'trainer' && darkStyles.roleRadioSelected]}>{selectedRole === 'trainer' ? <View style={darkStyles.roleRadioDot} /> : null}</View>
                    </View>
                    <Text style={darkStyles.roleCardTitle}>Formateur</Text>
                    <Text style={darkStyles.roleCardDescription}>Je suis formateur professionnel et je propose mes services</Text>
                    <View style={darkStyles.roleFeatures}>
                      <View style={darkStyles.roleFeatureItem}><Ionicons name="checkmark-circle" size={16} color={dark.green} /><Text style={darkStyles.roleFeatureText}>Publier des articles</Text></View>
                      <View style={darkStyles.roleFeatureItem}><Ionicons name="checkmark-circle" size={16} color={dark.green} /><Text style={darkStyles.roleFeatureText}>Recevoir des demandes</Text></View>
                      <View style={darkStyles.roleFeatureItem}><Ionicons name="checkmark-circle" size={16} color={dark.green} /><Text style={darkStyles.roleFeatureText}>Gerer votre profil public</Text></View>
                    </View>
                  </Pressable>

                  <Pressable style={({ pressed }) => [darkStyles.primaryButton, pressed && { opacity: 0.85 }]} onPress={handleCompleteRegistration} disabled={isLoading}>
                    <LinearGradient colors={['#86C540', '#5FA01F']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={{ borderRadius: 14, paddingVertical: 16, alignItems: 'center' }}>
                      <Text style={darkStyles.primaryButtonText}>{isLoading ? 'Chargement...' : 'Creer mon compte'}</Text>
                    </LinearGradient>
                  </Pressable>

                  <Pressable style={darkStyles.backLink} onPress={() => setRegisterStep('otp')}>
                    <Ionicons name="arrow-back" size={16} color={dark.textSecondary} />
                    <Text style={darkStyles.backLinkText}>Retour</Text>
                  </Pressable>
                </View>
              </ScrollView>
            </KeyboardAvoidingView>
          </SafeAreaView>
        </LinearGradient>
      </View>
    );
  }

  // ---- OTP STEP ----
  if (mode === 'register' && registerStep === 'otp') {
    return (
      <View style={darkStyles.container}>
        <LinearGradient colors={['#2A2D2B', '#1E2120', '#161918']} style={{ flex: 1 }}>
          <SafeAreaView style={{ flex: 1 }}>
            <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
              <ScrollView contentContainerStyle={darkStyles.scrollContent} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
                <View style={[darkStyles.formContainer, { maxWidth: containerWidth as any }]}>
                  <View style={{ alignItems: 'center', marginBottom: 32 }}>
                    <View style={darkStyles.iconCircle}><Ionicons name="mail-open" size={32} color={dark.green} /></View>
                    <Text style={darkStyles.title}>Verification email</Text>
                    <Text style={darkStyles.subtitle}>Un code de 4 chiffres a ete envoye a</Text>
                    <Text style={[darkStyles.subtitle, { color: dark.green, fontWeight: '700', marginTop: 2 }]}>{email}</Text>
                  </View>

                  <View style={darkStyles.inputGroup}>
                    <Text style={darkStyles.inputLabel}>Code de verification</Text>
                    <View style={darkStyles.inputRow}>
                      <Ionicons name="key-outline" size={20} color={dark.textTertiary} style={{ marginRight: 10 }} />
                      <TextInput style={darkStyles.input} placeholder="1234" placeholderTextColor={dark.textTertiary} value={otp} onChangeText={setOtp} keyboardType="number-pad" maxLength={4} autoFocus />
                    </View>
                  </View>

                  <Pressable style={({ pressed }) => [darkStyles.primaryButton, pressed && { opacity: 0.85 }]} onPress={handleVerifyOTP} disabled={isLoading}>
                    <LinearGradient colors={['#86C540', '#5FA01F']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={{ borderRadius: 14, paddingVertical: 16, alignItems: 'center' }}>
                      <Text style={darkStyles.primaryButtonText}>{isLoading ? 'Chargement...' : 'Verifier'}</Text>
                    </LinearGradient>
                  </Pressable>

                  <Pressable style={{ alignItems: 'center', marginTop: 16, paddingVertical: 8 }} onPress={handleSendOTP} disabled={isLoading}>
                    <Text style={{ fontSize: 14, fontWeight: '600', color: dark.green }}>Renvoyer le code</Text>
                  </Pressable>

                  <Pressable style={darkStyles.backLink} onPress={() => setRegisterStep('credentials')}>
                    <Ionicons name="arrow-back" size={16} color={dark.textSecondary} />
                    <Text style={darkStyles.backLinkText}>Modifier email</Text>
                  </Pressable>
                </View>
              </ScrollView>
            </KeyboardAvoidingView>
          </SafeAreaView>
        </LinearGradient>
      </View>
    );
  }

  // ---- LOGIN / REGISTER CREDENTIALS FORM ----
  return (
    <View style={darkStyles.container}>
      <LinearGradient colors={['#2A2D2B', '#1E2120', '#161918']} style={{ flex: 1 }}>
        <SafeAreaView style={{ flex: 1 }}>
          <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
            <ScrollView contentContainerStyle={darkStyles.scrollContent} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
              <View style={[darkStyles.formContainer, { maxWidth: containerWidth as any }]}>
                <View style={{ alignItems: 'center', marginBottom: 32 }}>
                  <Image source={require('../assets/images/logo-horizontal.png')} style={{ width: 200, height: 60, marginBottom: 8 }} contentFit="contain" transition={200} />
                  <Text style={[darkStyles.subtitle, { marginTop: 4 }]}>Connectez-vous aux meilleurs formateurs</Text>
                </View>

                <View style={darkStyles.modeToggle}>
                  <Pressable style={[darkStyles.modeTab, mode === 'login' && darkStyles.modeTabActive]} onPress={resetToLogin}>
                    <Text style={[darkStyles.modeTabText, mode === 'login' && darkStyles.modeTabTextActive]}>Connexion</Text>
                  </Pressable>
                  <Pressable style={[darkStyles.modeTab, mode === 'register' && darkStyles.modeTabActive]} onPress={resetToRegister}>
                    <Text style={[darkStyles.modeTabText, mode === 'register' && darkStyles.modeTabTextActive]}>Inscription</Text>
                  </Pressable>
                </View>

                <View style={darkStyles.inputGroup}>
                  <Text style={darkStyles.inputLabel}>Email</Text>
                  <View style={darkStyles.inputRow}>
                    <Ionicons name="mail-outline" size={20} color={dark.textTertiary} style={{ marginRight: 10 }} />
                    <TextInput style={darkStyles.input} placeholder="votre@email.com" placeholderTextColor={dark.textTertiary} value={email} onChangeText={setEmail} keyboardType="email-address" autoCapitalize="none" autoComplete="email" returnKeyType="next" onSubmitEditing={() => passwordRef.current?.focus()} />
                  </View>
                </View>

                <View style={darkStyles.inputGroup}>
                  <Text style={darkStyles.inputLabel}>Mot de passe</Text>
                  <View style={darkStyles.inputRow}>
                    <Ionicons name="lock-closed-outline" size={20} color={dark.textTertiary} style={{ marginRight: 10 }} />
                    <TextInput ref={passwordRef} style={darkStyles.input} placeholder="Min. 6 caracteres" placeholderTextColor={dark.textTertiary} value={password} onChangeText={setPassword} secureTextEntry={!showPassword} returnKeyType={mode === 'register' ? 'next' : 'done'} onSubmitEditing={mode === 'register' ? () => confirmRef.current?.focus() : handleLogin} />
                    <Pressable onPress={() => setShowPassword(!showPassword)} style={{ padding: 6 }}>
                      <Ionicons name={showPassword ? 'eye-off-outline' : 'eye-outline'} size={20} color={dark.textTertiary} />
                    </Pressable>
                  </View>
                </View>

                {mode === 'register' ? (
                  <View style={darkStyles.inputGroup}>
                    <Text style={darkStyles.inputLabel}>Confirmer le mot de passe</Text>
                    <View style={darkStyles.inputRow}>
                      <Ionicons name="lock-closed-outline" size={20} color={dark.textTertiary} style={{ marginRight: 10 }} />
                      <TextInput ref={confirmRef} style={darkStyles.input} placeholder="Retapez le mot de passe" placeholderTextColor={dark.textTertiary} value={confirmPassword} onChangeText={setConfirmPassword} secureTextEntry={!showPassword} returnKeyType="done" onSubmitEditing={handleSendOTP} />
                    </View>
                  </View>
                ) : null}

                {/* Forgot password link - only on login */}
                {mode === 'login' ? (
                  <Pressable style={{ alignSelf: 'flex-end', marginTop: -4, marginBottom: 8, paddingVertical: 4 }} onPress={resetToForgot}>
                    <Text style={{ fontSize: 14, fontWeight: '600', color: dark.green }}>Mot de passe oublie ?</Text>
                  </Pressable>
                ) : null}

                <Pressable style={({ pressed }) => [darkStyles.primaryButton, pressed && { opacity: 0.85 }]} onPress={mode === 'login' ? handleLogin : handleSendOTP} disabled={isLoading}>
                  <LinearGradient colors={['#86C540', '#5FA01F']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 0 }} style={{ borderRadius: 14, paddingVertical: 16, alignItems: 'center' }}>
                    <Text style={darkStyles.primaryButtonText}>{isLoading ? 'Chargement...' : mode === 'login' ? 'Se connecter' : 'Continuer'}</Text>
                  </LinearGradient>
                </Pressable>

                <Pressable style={darkStyles.backLink} onPress={() => setMode('landing')}>
                  <Ionicons name="arrow-back" size={16} color={dark.textSecondary} />
                  <Text style={darkStyles.backLinkText}>Retour</Text>
                </Pressable>
              </View>
            </ScrollView>
          </KeyboardAvoidingView>
        </SafeAreaView>
      </LinearGradient>
    </View>
  );
}

const landingStyles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#161918' },
  gradient: { flex: 1 },
  content: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 40 },
  logoArea: { alignItems: 'center', marginBottom: 60 },
  logo: { width: 220, height: 220 },
  buttonsArea: { width: '100%', alignSelf: 'center', gap: 14 },
  signInButton: {
    borderRadius: 14, overflow: 'hidden',
    ...Platform.select({
      ios: { shadowColor: '#2E9D3E', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.4, shadowRadius: 12 },
      android: { elevation: 6 },
      default: {},
    }),
  },
  signInGradient: { paddingVertical: 16, alignItems: 'center', justifyContent: 'center', borderRadius: 14 },
  signInText: { fontSize: 18, fontWeight: '700', color: '#FFFFFF', letterSpacing: 0.5 },
  signUpButton: { paddingVertical: 16, alignItems: 'center', justifyContent: 'center', borderRadius: 14, backgroundColor: '#2A2D2B', borderWidth: 1.5, borderColor: '#4A4D4B' },
  signUpText: { fontSize: 18, fontWeight: '700', color: '#FFFFFF', letterSpacing: 0.5 },
});

const darkStyles = StyleSheet.create({
  container: { flex: 1, backgroundColor: dark.bg },
  scrollContent: { flexGrow: 1, justifyContent: 'center', paddingHorizontal: 24, paddingVertical: 32 },
  formContainer: { width: '100%', alignSelf: 'center' },
  title: { fontSize: 24, fontWeight: '700', color: dark.text },
  subtitle: { fontSize: 14, color: dark.textSecondary, textAlign: 'center', marginTop: 6, lineHeight: 20 },
  iconCircle: { width: 72, height: 72, borderRadius: 36, backgroundColor: dark.surface, alignItems: 'center', justifyContent: 'center', marginBottom: 16, borderWidth: 1, borderColor: dark.border },
  modeToggle: { flexDirection: 'row', backgroundColor: dark.surface, borderRadius: 14, padding: 3, marginBottom: 28, borderWidth: 1, borderColor: dark.border },
  modeTab: { flex: 1, paddingVertical: 12, borderRadius: 12, alignItems: 'center' },
  modeTabActive: {
    backgroundColor: dark.surfaceLight,
    ...Platform.select({
      ios: { shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.2, shadowRadius: 4 },
      android: { elevation: 2 },
      default: {},
    }),
  },
  modeTabText: { fontSize: 15, fontWeight: '600', color: dark.textTertiary },
  modeTabTextActive: { color: dark.green },
  inputGroup: { marginBottom: 18 },
  inputLabel: { fontSize: 13, fontWeight: '600', color: dark.textSecondary, marginBottom: 6, marginLeft: 2 },
  inputRow: { flexDirection: 'row', alignItems: 'center', backgroundColor: dark.surface, borderRadius: 14, borderWidth: 1.5, borderColor: dark.border, paddingHorizontal: 14, minHeight: 52 },
  input: { flex: 1, fontSize: 15, color: dark.text, paddingVertical: Platform.OS === 'ios' ? 14 : 10, ...(Platform.OS === 'web' ? { outlineStyle: 'none' } as any : {}) },
  primaryButton: { borderRadius: 14, paddingVertical: 16, alignItems: 'center', justifyContent: 'center', marginTop: 8, minHeight: 52, overflow: 'hidden', backgroundColor: dark.greenDark },
  primaryButtonText: { fontSize: 16, fontWeight: '700', color: '#FFFFFF' },
  backLink: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', marginTop: 16, gap: 6, paddingVertical: 8 },
  backLinkText: { fontSize: 14, fontWeight: '500', color: dark.textSecondary },
  roleHeader: { alignItems: 'center', marginBottom: 28 },
  roleCard: { backgroundColor: dark.surface, borderRadius: 18, padding: 20, borderWidth: 2, borderColor: dark.border, marginBottom: 16 },
  roleCardSelected: { borderColor: dark.green, backgroundColor: dark.surfaceLight },
  roleCardHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 },
  roleCardIcon: { width: 52, height: 52, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  roleRadio: { width: 24, height: 24, borderRadius: 12, borderWidth: 2, borderColor: dark.border, alignItems: 'center', justifyContent: 'center' },
  roleRadioSelected: { borderColor: dark.green },
  roleRadioDot: { width: 12, height: 12, borderRadius: 6, backgroundColor: dark.green },
  roleCardTitle: { fontSize: 18, fontWeight: '700', color: dark.text, marginBottom: 4 },
  roleCardDescription: { fontSize: 14, color: dark.textSecondary, lineHeight: 20, marginBottom: 14 },
  roleFeatures: { gap: 8 },
  roleFeatureItem: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  roleFeatureText: { fontSize: 13, color: dark.textSecondary, fontWeight: '500' },
});
