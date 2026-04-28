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

type AuthMode = 'landing' | 'login' | 'register' | 'forgot';
type RegisterStep = 'credentials' | 'otp' | 'role';
type ForgotStep = 'email' | 'otp' | 'newPassword';

const dark = {
  bg: '#121514',
  bgAlt: '#161918',
  bgCard: '#1E2220',
  surface: '#1E2220',
  surfaceLight: '#252928',
  border: '#2A2E2C',
  borderLight: '#353837',
  text: '#FFFFFF',
  textSecondary: '#8B949E',
  textTertiary: '#585F6A',
  green: '#4CB050',
  greenDark: '#2E9D3E',
};

// Reusable metallic green button
function GreenButton({ label, onPress, loading, disabled }: { label: string; onPress: () => void; loading?: boolean; disabled?: boolean }) {
  return (
    <Pressable
      style={({ pressed }) => [btn.wrapper, (loading || disabled) && { opacity: 0.6 }, pressed && { transform: [{ scale: 0.97 }] }]}
      onPress={onPress}
      disabled={loading || disabled}
    >
      <LinearGradient
        colors={['#6AE06E', '#4CB050', '#2E9D3E', '#1B8A2F']}
        start={{ x: 0, y: 0 }}
        end={{ x: 0, y: 1 }}
        style={btn.gradient}
      >
        {/* Inner top highlight for 3D gloss */}
        <View style={btn.glossHighlight} />
        {loading ? (
          <ActivityIndicator color="#FFF" size="small" />
        ) : (
          <Text style={btn.text}>{label}</Text>
        )}
      </LinearGradient>
    </Pressable>
  );
}

// Metallic silver button
function SilverButton({ label, onPress, disabled }: { label: string; onPress: () => void; disabled?: boolean }) {
  return (
    <Pressable
      style={({ pressed }) => [btn.wrapper, disabled && { opacity: 0.6 }, pressed && { transform: [{ scale: 0.97 }] }]}
      onPress={onPress}
      disabled={disabled}
    >
      <LinearGradient
        colors={['#E8ECF2', '#D8DEE6', '#C4CCD8', '#B8C2CE']}
        start={{ x: 0, y: 0 }}
        end={{ x: 0, y: 1 }}
        style={[btn.gradient, { borderTopColor: 'rgba(255,255,255,0.90)', borderLeftColor: 'rgba(255,255,255,0.75)', borderRightColor: 'rgba(160,172,188,0.40)', borderBottomColor: 'rgba(150,162,178,0.50)', borderTopWidth: 2, borderLeftWidth: 2, borderRightWidth: 1, borderBottomWidth: 1 }]}
      >
        <View style={[btn.glossHighlight, { backgroundColor: 'rgba(255,255,255,0.50)' }]} />
        <Text style={[btn.text, { color: '#3A4250' }]}>{label}</Text>
      </LinearGradient>
    </Pressable>
  );
}

// Dark metallic button for dark mode forms
function DarkGreenButton({ label, onPress, loading, disabled }: { label: string; onPress: () => void; loading?: boolean; disabled?: boolean }) {
  return (
    <Pressable
      style={({ pressed }) => [btn.wrapper, (loading || disabled) && { opacity: 0.6 }, pressed && { transform: [{ scale: 0.97 }] }]}
      onPress={onPress}
      disabled={loading || disabled}
    >
      <LinearGradient
        colors={['#5AD85E', '#4CB050', '#2E9D3E', '#1B8A2F']}
        start={{ x: 0, y: 0 }}
        end={{ x: 0, y: 1 }}
        style={[btn.gradient, { borderRadius: 14, borderTopWidth: 1.5, borderLeftWidth: 1.5, borderRightWidth: 0.5, borderBottomWidth: 0.5, borderTopColor: 'rgba(255,255,255,0.25)', borderLeftColor: 'rgba(255,255,255,0.15)', borderRightColor: 'rgba(0,0,0,0.20)', borderBottomColor: 'rgba(0,0,0,0.25)' }]}
      >
        <View style={[btn.glossHighlight, { backgroundColor: 'rgba(255,255,255,0.15)', height: '45%' }]} />
        {loading ? <ActivityIndicator color="#FFF" size="small" /> : <Text style={btn.text}>{label}</Text>}
      </LinearGradient>
    </Pressable>
  );
}

const btn = StyleSheet.create({
  wrapper: {
    borderRadius: 14,
    overflow: 'hidden',
    marginTop: 8,
    ...Platform.select({
      ios: { shadowColor: '#1B8A2F', shadowOffset: { width: 0, height: 5 }, shadowOpacity: 0.35, shadowRadius: 12 },
      android: { elevation: 8 },
      default: { shadowColor: '#1B8A2F', shadowOffset: { width: 0, height: 5 }, shadowOpacity: 0.35, shadowRadius: 12 },
    }),
  },
  gradient: {
    paddingVertical: 16,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 14,
    minHeight: 54,
    position: 'relative',
    overflow: 'hidden',
  },
  glossHighlight: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: '50%',
    backgroundColor: 'rgba(255,255,255,0.18)',
    borderTopLeftRadius: 14,
    borderTopRightRadius: 14,
  },
  text: { fontSize: 18, fontWeight: '700', color: '#FFFFFF', letterSpacing: 0.5, zIndex: 1 },
});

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
    if (error) showAlert('Erreur de connexion', error);
  };

  const handleSendOTP = async () => {
    if (!email.trim()) { showAlert('Erreur', 'Veuillez entrer votre email.'); return; }
    if (!password.trim() || password.length < 6) { showAlert('Erreur', 'Le mot de passe doit contenir au moins 6 caracteres.'); return; }
    if (password !== confirmPassword) { showAlert('Erreur', 'Les mots de passe ne correspondent pas.'); return; }
    const { error } = await sendOTP(email.trim());
    if (error) { showAlert('Erreur', error); return; }
    showAlert('Code envoye', "Un code de verification a ete envoye a votre email.");
    setRegisterStep('otp');
  };

  const handleVerifyOTP = async () => {
    if (!otp.trim() || otp.length < 4) { showAlert('Erreur', 'Veuillez entrer le code de verification (4 chiffres).'); return; }
    setRegisterStep('role');
  };

  const handleCompleteRegistration = async () => {
    setLocalLoading(true);
    const { error, user } = await verifyOTPAndLogin(email.trim(), otp.trim(), { password });
    if (error) { setLocalLoading(false); showAlert('Erreur', error); setRegisterStep('otp'); return; }
    if (user) await updateUserProfile(user.id, { role: selectedRole });
    setLocalLoading(false);
  };

  const handleForgotSendOTP = async () => {
    if (!email.trim()) { showAlert('Erreur', 'Veuillez entrer votre email.'); return; }
    const { error } = await sendOTP(email.trim());
    if (error) { showAlert('Erreur', error); return; }
    showAlert('Code envoye', "Un code de verification a ete envoye a votre email.");
    setForgotStep('otp');
  };

  const handleForgotVerifyOTP = async () => {
    if (!otp.trim() || otp.length < 4) { showAlert('Erreur', 'Veuillez entrer le code de verification (4 chiffres).'); return; }
    setForgotStep('newPassword');
  };

  const handleResetPassword = async () => {
    if (!newPassword.trim() || newPassword.length < 6) { showAlert('Erreur', 'Le nouveau mot de passe doit contenir au moins 6 caracteres.'); return; }
    if (newPassword !== confirmNewPassword) { showAlert('Erreur', 'Les mots de passe ne correspondent pas.'); return; }
    setLocalLoading(true);
    const { error } = await verifyOTPAndLogin(email.trim(), otp.trim(), { password: newPassword });
    setLocalLoading(false);
    if (error) { showAlert('Erreur', error); setForgotStep('otp'); }
  };

  const resetToLogin = () => { setMode('login'); setRegisterStep('credentials'); setForgotStep('email'); setOtp(''); setNewPassword(''); setConfirmNewPassword(''); };
  const resetToRegister = () => { setMode('register'); setRegisterStep('credentials'); setOtp(''); };
  const resetToForgot = () => { setMode('forgot'); setForgotStep('email'); setOtp(''); setNewPassword(''); setConfirmNewPassword(''); };

  const containerWidth = responsive.value('100%', '100%', 460);

  // ════════════════════════════════
  // LANDING - Metallic Silver/Charcoal
  // ════════════════════════════════
  if (mode === 'landing') {
    return (
      <View style={landingS.container}>
        <LinearGradient colors={['#D0D8E2', '#C4CCD8', '#B8C2CE', '#ACB6C4']} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={landingS.gradient}>
          {/* Metallic sheen highlights */}
          <View style={landingS.sheenTop} />
          <View style={landingS.sheenBottom} />
          <View style={landingS.content}>
            <View style={landingS.logoArea}>
              <Image source={require('../assets/images/logo-stacked.png')} style={landingS.logo} contentFit="contain" transition={200} />
            </View>
            <View style={[landingS.buttonsArea, { maxWidth: containerWidth as any }]}>
              <GreenButton label="Sign In" onPress={resetToLogin} />
              <SilverButton label="Sign Up" onPress={resetToRegister} />
            </View>
          </View>
        </LinearGradient>
      </View>
    );
  }

  // ════════════════════════════════
  // FORGOT PASSWORD
  // ════════════════════════════════
  if (mode === 'forgot') {
    if (forgotStep === 'newPassword') {
      return (
        <View style={ds.container}>
          <LinearGradient colors={['#1E2220', '#181B19', '#121514']} style={{ flex: 1 }}>
            <SafeAreaView style={{ flex: 1 }}>
              <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
                <ScrollView contentContainerStyle={ds.scrollContent} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
                  <View style={[ds.formContainer, { maxWidth: containerWidth as any }]}>
                    <View style={{ alignItems: 'center', marginBottom: 32 }}>
                      <View style={ds.iconCircle}><Ionicons name="lock-open" size={32} color={dark.green} /></View>
                      <Text style={ds.title}>Nouveau mot de passe</Text>
                      <Text style={ds.subtitle}>Choisissez un nouveau mot de passe pour votre compte</Text>
                    </View>
                    <View style={ds.inputGroup}><Text style={ds.inputLabel}>Nouveau mot de passe</Text><View style={ds.inputRow}><Ionicons name="lock-closed-outline" size={20} color={dark.textTertiary} style={{ marginRight: 10 }} /><TextInput ref={newPasswordRef} style={ds.input} placeholder="Min. 6 caracteres" placeholderTextColor={dark.textTertiary} value={newPassword} onChangeText={setNewPassword} secureTextEntry={!showPassword} returnKeyType="next" /><Pressable onPress={() => setShowPassword(!showPassword)} style={{ padding: 6 }}><Ionicons name={showPassword ? 'eye-off-outline' : 'eye-outline'} size={20} color={dark.textTertiary} /></Pressable></View></View>
                    <View style={ds.inputGroup}><Text style={ds.inputLabel}>Confirmer le mot de passe</Text><View style={ds.inputRow}><Ionicons name="lock-closed-outline" size={20} color={dark.textTertiary} style={{ marginRight: 10 }} /><TextInput style={ds.input} placeholder="Retapez le mot de passe" placeholderTextColor={dark.textTertiary} value={confirmNewPassword} onChangeText={setConfirmNewPassword} secureTextEntry={!showPassword} returnKeyType="done" onSubmitEditing={handleResetPassword} /></View></View>
                    <DarkGreenButton label="Reinitialiser" onPress={handleResetPassword} loading={isLoading} />
                    <Pressable style={ds.backLink} onPress={() => setForgotStep('otp')}><Ionicons name="arrow-back" size={16} color={dark.textSecondary} /><Text style={ds.backLinkText}>Retour</Text></Pressable>
                  </View>
                </ScrollView>
              </KeyboardAvoidingView>
            </SafeAreaView>
          </LinearGradient>
        </View>
      );
    }
    if (forgotStep === 'otp') {
      return (
        <View style={ds.container}>
          <LinearGradient colors={['#1E2220', '#181B19', '#121514']} style={{ flex: 1 }}>
            <SafeAreaView style={{ flex: 1 }}>
              <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
                <ScrollView contentContainerStyle={ds.scrollContent} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
                  <View style={[ds.formContainer, { maxWidth: containerWidth as any }]}>
                    <View style={{ alignItems: 'center', marginBottom: 32 }}>
                      <View style={ds.iconCircle}><Ionicons name="mail-open" size={32} color={dark.green} /></View>
                      <Text style={ds.title}>Verification email</Text>
                      <Text style={ds.subtitle}>Un code de 4 chiffres a ete envoye a</Text>
                      <Text style={[ds.subtitle, { color: dark.green, fontWeight: '700', marginTop: 2 }]}>{email}</Text>
                    </View>
                    <View style={ds.inputGroup}><Text style={ds.inputLabel}>Code de verification</Text><View style={ds.inputRow}><Ionicons name="key-outline" size={20} color={dark.textTertiary} style={{ marginRight: 10 }} /><TextInput style={ds.input} placeholder="1234" placeholderTextColor={dark.textTertiary} value={otp} onChangeText={setOtp} keyboardType="number-pad" maxLength={4} autoFocus /></View></View>
                    <DarkGreenButton label="Verifier" onPress={handleForgotVerifyOTP} loading={isLoading} />
                    <Pressable style={{ alignItems: 'center', marginTop: 16, paddingVertical: 8 }} onPress={handleForgotSendOTP} disabled={isLoading}><Text style={{ fontSize: 14, fontWeight: '600', color: dark.green }}>Renvoyer le code</Text></Pressable>
                    <Pressable style={ds.backLink} onPress={() => setForgotStep('email')}><Ionicons name="arrow-back" size={16} color={dark.textSecondary} /><Text style={ds.backLinkText}>Modifier email</Text></Pressable>
                  </View>
                </ScrollView>
              </KeyboardAvoidingView>
            </SafeAreaView>
          </LinearGradient>
        </View>
      );
    }
    return (
      <View style={ds.container}>
        <LinearGradient colors={['#1E2220', '#181B19', '#121514']} style={{ flex: 1 }}>
          <SafeAreaView style={{ flex: 1 }}>
            <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
              <ScrollView contentContainerStyle={ds.scrollContent} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
                <View style={[ds.formContainer, { maxWidth: containerWidth as any }]}>
                  <View style={{ alignItems: 'center', marginBottom: 32 }}>
                    <View style={ds.iconCircle}><Ionicons name="key" size={32} color={dark.green} /></View>
                    <Text style={ds.title}>Mot de passe oublie</Text>
                    <Text style={ds.subtitle}>Entrez votre email pour recevoir un code de verification</Text>
                  </View>
                  <View style={ds.inputGroup}><Text style={ds.inputLabel}>Email</Text><View style={ds.inputRow}><Ionicons name="mail-outline" size={20} color={dark.textTertiary} style={{ marginRight: 10 }} /><TextInput style={ds.input} placeholder="votre@email.com" placeholderTextColor={dark.textTertiary} value={email} onChangeText={setEmail} keyboardType="email-address" autoCapitalize="none" autoComplete="email" returnKeyType="done" onSubmitEditing={handleForgotSendOTP} /></View></View>
                  <DarkGreenButton label="Envoyer le code" onPress={handleForgotSendOTP} loading={isLoading} />
                  <Pressable style={ds.backLink} onPress={resetToLogin}><Ionicons name="arrow-back" size={16} color={dark.textSecondary} /><Text style={ds.backLinkText}>Retour a la connexion</Text></Pressable>
                </View>
              </ScrollView>
            </KeyboardAvoidingView>
          </SafeAreaView>
        </LinearGradient>
      </View>
    );
  }

  // ════════════════════════════════
  // ROLE SELECTION
  // ════════════════════════════════
  if (mode === 'register' && registerStep === 'role') {
    return (
      <View style={ds.container}>
        <LinearGradient colors={['#1E2220', '#181B19', '#121514']} style={{ flex: 1 }}>
          <SafeAreaView style={{ flex: 1 }}>
            <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
              <ScrollView contentContainerStyle={ds.scrollContent} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
                <View style={[ds.formContainer, { maxWidth: containerWidth as any }]}>
                  <View style={ds.roleHeader}>
                    <View style={ds.iconCircle}><Ionicons name="people" size={32} color={dark.green} /></View>
                    <Text style={ds.title}>Quel est votre profil ?</Text>
                    <Text style={ds.subtitle}>Choisissez votre role pour personnaliser votre experience WEECO LAB</Text>
                  </View>
                  <Pressable style={[ds.roleCard, selectedRole === 'hr' && ds.roleCardSelected]} onPress={() => setSelectedRole('hr')}>
                    <View style={ds.roleCardHeader}><View style={[ds.roleCardIcon, { backgroundColor: '#1A2A3A' }]}><MaterialIcons name="business" size={28} color="#60A5FA" /></View><View style={[ds.roleRadio, selectedRole === 'hr' && ds.roleRadioSelected]}>{selectedRole === 'hr' ? <View style={ds.roleRadioDot} /> : null}</View></View>
                    <Text style={ds.roleCardTitle}>Entreprise / RH</Text><Text style={ds.roleCardDescription}>Je recherche des formateurs professionnels pour mon entreprise</Text>
                    <View style={ds.roleFeatures}><View style={ds.roleFeatureItem}><Ionicons name="checkmark-circle" size={16} color={dark.green} /><Text style={ds.roleFeatureText}>Decouvrir les formateurs</Text></View><View style={ds.roleFeatureItem}><Ionicons name="checkmark-circle" size={16} color={dark.green} /><Text style={ds.roleFeatureText}>Gerer les formations</Text></View><View style={ds.roleFeatureItem}><Ionicons name="checkmark-circle" size={16} color={dark.green} /><Text style={ds.roleFeatureText}>Dashboard et statistiques</Text></View></View>
                  </Pressable>
                  <Pressable style={[ds.roleCard, selectedRole === 'trainer' && ds.roleCardSelected]} onPress={() => setSelectedRole('trainer')}>
                    <View style={ds.roleCardHeader}><View style={[ds.roleCardIcon, { backgroundColor: '#2A1A0A' }]}><Ionicons name="school" size={28} color="#FB923C" /></View><View style={[ds.roleRadio, selectedRole === 'trainer' && ds.roleRadioSelected]}>{selectedRole === 'trainer' ? <View style={ds.roleRadioDot} /> : null}</View></View>
                    <Text style={ds.roleCardTitle}>Formateur</Text><Text style={ds.roleCardDescription}>Je suis formateur professionnel et je propose mes services</Text>
                    <View style={ds.roleFeatures}><View style={ds.roleFeatureItem}><Ionicons name="checkmark-circle" size={16} color={dark.green} /><Text style={ds.roleFeatureText}>Publier des articles</Text></View><View style={ds.roleFeatureItem}><Ionicons name="checkmark-circle" size={16} color={dark.green} /><Text style={ds.roleFeatureText}>Recevoir des demandes</Text></View><View style={ds.roleFeatureItem}><Ionicons name="checkmark-circle" size={16} color={dark.green} /><Text style={ds.roleFeatureText}>Gerer votre profil public</Text></View></View>
                  </Pressable>
                  <DarkGreenButton label="Creer mon compte" onPress={handleCompleteRegistration} loading={isLoading} />
                  <Pressable style={ds.backLink} onPress={() => setRegisterStep('otp')}><Ionicons name="arrow-back" size={16} color={dark.textSecondary} /><Text style={ds.backLinkText}>Retour</Text></Pressable>
                </View>
              </ScrollView>
            </KeyboardAvoidingView>
          </SafeAreaView>
        </LinearGradient>
      </View>
    );
  }

  // ════════════════════════════════
  // OTP STEP
  // ════════════════════════════════
  if (mode === 'register' && registerStep === 'otp') {
    return (
      <View style={ds.container}>
        <LinearGradient colors={['#1E2220', '#181B19', '#121514']} style={{ flex: 1 }}>
          <SafeAreaView style={{ flex: 1 }}>
            <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
              <ScrollView contentContainerStyle={ds.scrollContent} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
                <View style={[ds.formContainer, { maxWidth: containerWidth as any }]}>
                  <View style={{ alignItems: 'center', marginBottom: 32 }}>
                    <View style={ds.iconCircle}><Ionicons name="mail-open" size={32} color={dark.green} /></View>
                    <Text style={ds.title}>Verification email</Text>
                    <Text style={ds.subtitle}>Un code de 4 chiffres a ete envoye a</Text>
                    <Text style={[ds.subtitle, { color: dark.green, fontWeight: '700', marginTop: 2 }]}>{email}</Text>
                  </View>
                  <View style={ds.inputGroup}><Text style={ds.inputLabel}>Code de verification</Text><View style={ds.inputRow}><Ionicons name="key-outline" size={20} color={dark.textTertiary} style={{ marginRight: 10 }} /><TextInput style={ds.input} placeholder="1234" placeholderTextColor={dark.textTertiary} value={otp} onChangeText={setOtp} keyboardType="number-pad" maxLength={4} autoFocus /></View></View>
                  <DarkGreenButton label="Verifier" onPress={handleVerifyOTP} loading={isLoading} />
                  <Pressable style={{ alignItems: 'center', marginTop: 16, paddingVertical: 8 }} onPress={handleSendOTP} disabled={isLoading}><Text style={{ fontSize: 14, fontWeight: '600', color: dark.green }}>Renvoyer le code</Text></Pressable>
                  <Pressable style={ds.backLink} onPress={() => setRegisterStep('credentials')}><Ionicons name="arrow-back" size={16} color={dark.textSecondary} /><Text style={ds.backLinkText}>Modifier email</Text></Pressable>
                </View>
              </ScrollView>
            </KeyboardAvoidingView>
          </SafeAreaView>
        </LinearGradient>
      </View>
    );
  }

  // ════════════════════════════════
  // LOGIN / REGISTER FORM
  // ════════════════════════════════
  return (
    <View style={ds.container}>
      <LinearGradient colors={['#1E2220', '#181B19', '#121514']} style={{ flex: 1 }}>
        <SafeAreaView style={{ flex: 1 }}>
          <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
            <ScrollView contentContainerStyle={ds.scrollContent} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
              <View style={[ds.formContainer, { maxWidth: containerWidth as any }]}>
                <View style={{ alignItems: 'center', marginBottom: 32 }}>
                  <Image source={require('../assets/images/logo-horizontal.png')} style={{ width: 200, height: 60, marginBottom: 8 }} contentFit="contain" transition={200} />
                  <Text style={[ds.subtitle, { marginTop: 4 }]}>Connectez-vous aux meilleurs formateurs</Text>
                </View>

                <View style={ds.modeToggle}>
                  <Pressable style={[ds.modeTab, mode === 'login' && ds.modeTabActive]} onPress={resetToLogin}>
                    <Text style={[ds.modeTabText, mode === 'login' && ds.modeTabTextActive]}>Connexion</Text>
                  </Pressable>
                  <Pressable style={[ds.modeTab, mode === 'register' && ds.modeTabActive]} onPress={resetToRegister}>
                    <Text style={[ds.modeTabText, mode === 'register' && ds.modeTabTextActive]}>Inscription</Text>
                  </Pressable>
                </View>

                <View style={ds.inputGroup}><Text style={ds.inputLabel}>Email</Text><View style={ds.inputRow}><Ionicons name="mail-outline" size={20} color={dark.textTertiary} style={{ marginRight: 10 }} /><TextInput style={ds.input} placeholder="votre@email.com" placeholderTextColor={dark.textTertiary} value={email} onChangeText={setEmail} keyboardType="email-address" autoCapitalize="none" autoComplete="email" returnKeyType="next" onSubmitEditing={() => passwordRef.current?.focus()} /></View></View>

                <View style={ds.inputGroup}><Text style={ds.inputLabel}>Mot de passe</Text><View style={ds.inputRow}><Ionicons name="lock-closed-outline" size={20} color={dark.textTertiary} style={{ marginRight: 10 }} /><TextInput ref={passwordRef} style={ds.input} placeholder="Min. 6 caracteres" placeholderTextColor={dark.textTertiary} value={password} onChangeText={setPassword} secureTextEntry={!showPassword} returnKeyType={mode === 'register' ? 'next' : 'done'} onSubmitEditing={mode === 'register' ? () => confirmRef.current?.focus() : handleLogin} /><Pressable onPress={() => setShowPassword(!showPassword)} style={{ padding: 6 }}><Ionicons name={showPassword ? 'eye-off-outline' : 'eye-outline'} size={20} color={dark.textTertiary} /></Pressable></View></View>

                {mode === 'register' ? (
                  <View style={ds.inputGroup}><Text style={ds.inputLabel}>Confirmer le mot de passe</Text><View style={ds.inputRow}><Ionicons name="lock-closed-outline" size={20} color={dark.textTertiary} style={{ marginRight: 10 }} /><TextInput ref={confirmRef} style={ds.input} placeholder="Retapez le mot de passe" placeholderTextColor={dark.textTertiary} value={confirmPassword} onChangeText={setConfirmPassword} secureTextEntry={!showPassword} returnKeyType="done" onSubmitEditing={handleSendOTP} /></View></View>
                ) : null}

                {mode === 'login' ? (
                  <Pressable style={{ alignSelf: 'flex-end', marginTop: -4, marginBottom: 8, paddingVertical: 4 }} onPress={resetToForgot}>
                    <Text style={{ fontSize: 14, fontWeight: '600', color: dark.green }}>Mot de passe oublie ?</Text>
                  </Pressable>
                ) : null}

                <DarkGreenButton label={mode === 'login' ? 'Se connecter' : 'Continuer'} onPress={mode === 'login' ? handleLogin : handleSendOTP} loading={isLoading} />

                <Pressable style={ds.backLink} onPress={() => setMode('landing')}><Ionicons name="arrow-back" size={16} color={dark.textSecondary} /><Text style={ds.backLinkText}>Retour</Text></Pressable>
              </View>
            </ScrollView>
          </KeyboardAvoidingView>
        </SafeAreaView>
      </LinearGradient>
    </View>
  );
}

const landingS = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#B8C2CE' },
  gradient: { flex: 1 },
  sheenTop: {
    position: 'absolute', top: '10%', left: '15%', width: 200, height: 200, borderRadius: 100,
    backgroundColor: 'rgba(255,255,255,0.15)',
    ...Platform.select({ ios: { shadowColor: '#FFF', shadowOffset: { width: 0, height: 0 }, shadowOpacity: 0.15, shadowRadius: 60 }, default: {} }),
  },
  sheenBottom: {
    position: 'absolute', bottom: '15%', right: '10%', width: 160, height: 160, borderRadius: 80,
    backgroundColor: 'rgba(255,255,255,0.10)',
    ...Platform.select({ ios: { shadowColor: '#FFF', shadowOffset: { width: 0, height: 0 }, shadowOpacity: 0.10, shadowRadius: 50 }, default: {} }),
  },
  content: { flex: 1, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 40 },
  logoArea: { alignItems: 'center', marginBottom: 50 },
  logo: { width: 220, height: 220 },
  buttonsArea: { width: '100%', alignSelf: 'center', gap: 14 },
});

const ds = StyleSheet.create({
  container: { flex: 1, backgroundColor: dark.bg },
  scrollContent: { flexGrow: 1, justifyContent: 'center', paddingHorizontal: 24, paddingVertical: 32 },
  formContainer: { width: '100%', alignSelf: 'center' },
  title: { fontSize: 24, fontWeight: '700', color: dark.text },
  subtitle: { fontSize: 14, color: dark.textSecondary, textAlign: 'center', marginTop: 6, lineHeight: 20 },
  iconCircle: {
    width: 72, height: 72, borderRadius: 36, alignItems: 'center', justifyContent: 'center', marginBottom: 16,
    backgroundColor: dark.surface, borderWidth: 1.5, borderColor: dark.border,
    ...Platform.select({ ios: { shadowColor: '#000', shadowOffset: { width: 2, height: 3 }, shadowOpacity: 0.3, shadowRadius: 8 }, android: { elevation: 4 }, default: {} }),
  },
  modeToggle: {
    flexDirection: 'row', borderRadius: 14, padding: 3, marginBottom: 28,
    backgroundColor: dark.surface, borderWidth: 1.5, borderColor: dark.border,
    ...Platform.select({ ios: { shadowColor: '#000', shadowOffset: { width: 1, height: 2 }, shadowOpacity: 0.2, shadowRadius: 4 }, android: { elevation: 2 }, default: {} }),
  },
  modeTab: { flex: 1, paddingVertical: 12, borderRadius: 12, alignItems: 'center' },
  modeTabActive: {
    backgroundColor: dark.surfaceLight,
    ...Platform.select({ ios: { shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.2, shadowRadius: 4 }, android: { elevation: 2 }, default: {} }),
  },
  modeTabText: { fontSize: 15, fontWeight: '600', color: dark.textTertiary },
  modeTabTextActive: { color: dark.green },
  inputGroup: { marginBottom: 18 },
  inputLabel: { fontSize: 13, fontWeight: '600', color: dark.textSecondary, marginBottom: 6, marginLeft: 2 },
  inputRow: {
    flexDirection: 'row', alignItems: 'center', borderRadius: 14, paddingHorizontal: 14, minHeight: 52,
    backgroundColor: dark.surface, borderWidth: 1.5, borderColor: dark.border,
    // Inner shadow effect via border gradation
    borderTopColor: 'rgba(0,0,0,0.15)',
    borderLeftColor: 'rgba(0,0,0,0.10)',
    borderBottomColor: 'rgba(255,255,255,0.04)',
    borderRightColor: 'rgba(255,255,255,0.03)',
  },
  input: { flex: 1, fontSize: 15, color: dark.text, paddingVertical: Platform.OS === 'ios' ? 14 : 10, ...(Platform.OS === 'web' ? { outlineStyle: 'none' } as any : {}) },
  backLink: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', marginTop: 16, gap: 6, paddingVertical: 8 },
  backLinkText: { fontSize: 14, fontWeight: '500', color: dark.textSecondary },
  roleHeader: { alignItems: 'center', marginBottom: 28 },
  roleCard: {
    borderRadius: 18, padding: 20, marginBottom: 16,
    backgroundColor: dark.surface, borderWidth: 2, borderColor: dark.border,
    ...Platform.select({ ios: { shadowColor: '#000', shadowOffset: { width: 2, height: 4 }, shadowOpacity: 0.25, shadowRadius: 10 }, android: { elevation: 4 }, default: {} }),
  },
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
