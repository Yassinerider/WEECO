import React, { useState, useRef, useEffect, useCallback } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  TextInput,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import * as Haptics from 'expo-haptics';
import { theme } from '../../constants/theme';
import { useApp } from '../../contexts/AppContext';
import { useResponsive } from '../../hooks/useResponsive';
import { useAlert } from '../../template';
import { getMessagesForMatch, Message } from '../../services/mockData';
import { quickContactCheck, censorContactInfo, aiContentCheck } from '../../services/contentFilter';
import { Avatar } from '../../components/ui/Avatar';
import { WeecoLabBanner } from '../../components/ui/WeecoLabBanner';
import { GradientBackground } from '../../components/layout/GradientBackground';

export default function ChatScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { matches, addMessage } = useApp();
  const { showAlert } = useAlert();
  const scrollRef = useRef<ScrollView>(null);
  const [inputText, setInputText] = useState('');
  const [messages, setMessages] = useState<Message[]>([]);
  const [sending, setSending] = useState(false);
  const responsive = useResponsive();

  const match = matches.find(m => m.id === id);

  useEffect(() => {
    if (id) setMessages(getMessagesForMatch(id));
  }, [id]);

  useEffect(() => {
    setTimeout(() => scrollRef.current?.scrollToEnd({ animated: false }), 100);
  }, [messages]);

  const handleSend = useCallback(async () => {
    if (!inputText.trim() || !id || sending) return;
    const text = inputText.trim();

    if (quickContactCheck(text)) {
      setSending(true);
      const result = await aiContentCheck(text);
      setSending(false);

      if (result.isBlocked) {
        if (Platform.OS !== 'web') Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
        showAlert(
          'Message bloque',
          'Le partage de numeros de telephone, emails ou coordonnees personnelles est interdit sur WEECO LAB. Veuillez utiliser la messagerie interne.'
        );
        setInputText(result.censoredText);
        return;
      }
    }

    if (Platform.OS !== 'web') Haptics.selectionAsync();

    const newMessage: Message = {
      id: `msg_${Date.now()}`,
      matchId: id,
      senderId: 'hr',
      text: text,
      timestamp: new Date().toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' }),
      isMe: true,
    };

    setMessages(prev => [...prev, newMessage]);
    addMessage(id, text);
    setInputText('');

    aiContentCheck(text).then(result => {
      if (result.isBlocked) {
        setMessages(prev => prev.map(m =>
          m.id === newMessage.id ? { ...m, text: result.censoredText } : m
        ));
        showAlert(
          'Message modifie',
          'Des informations de contact ont ete detectees et masquees automatiquement.'
        );
      }
    });

    setTimeout(() => {
      const replies = [
        'Merci pour votre message ! Je reviens vers vous rapidement.',
        'Tres bonne question. Laissez-moi verifier.',
        "D'accord, on peut programmer un appel via WEECO ?",
        'Parfait ! Je prepare une proposition.',
        'Avec plaisir, quelles sont vos disponibilites ?',
      ];
      const reply: Message = {
        id: `msg_reply_${Date.now()}`,
        matchId: id,
        senderId: match?.trainerId || 'trainer',
        text: replies[Math.floor(Math.random() * replies.length)],
        timestamp: new Date().toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' }),
        isMe: false,
      };
      setMessages(prev => [...prev, reply]);
    }, 1500);
  }, [inputText, id, sending, addMessage, match, showAlert]);

  if (!match) {
    return (
      <GradientBackground>
      <SafeAreaView style={styles.container}>
        <Text style={{ textAlign: 'center', marginTop: 40, color: theme.textSecondary }}>Match introuvable</Text>
      </SafeAreaView>
      </GradientBackground>
    );
  }

  return (
    <GradientBackground>
    <SafeAreaView edges={['top']} style={styles.container}>
      <View style={responsive.isDesktop ? styles.desktopWrapper : { flex: 1 }}>
        <WeecoLabBanner />
        <View style={styles.header}>
          <Pressable style={styles.backButton} onPress={() => router.back()}>
            <Ionicons name="chevron-back" size={24} color={theme.textPrimary} />
          </Pressable>
          <Avatar initial={match.trainerInitial} color={match.trainerAvatarColor} size={40} fontSize={16} name={match.trainerName} photoUrl={match.trainerPhotoUrl} localAvatar={match.trainerLocalAvatar} />
          <View style={styles.headerInfo}>
            <Text style={styles.headerName}>{match.trainerName}</Text>
            <Text style={styles.headerStatus}>En ligne</Text>
          </View>
          <Pressable style={styles.headerAction}>
            <Ionicons name="ellipsis-vertical" size={22} color={theme.textSecondary} />
          </Pressable>
        </View>

        <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
          <ScrollView
            ref={scrollRef}
            style={styles.messageList}
            contentContainerStyle={{ paddingHorizontal: responsive.horizontalPadding, paddingVertical: 12, paddingBottom: 8 }}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
          >
            <View style={styles.dateSeparator}>
              <View style={styles.dateLine} />
              <Text style={styles.dateText}>Aujourd'hui</Text>
              <View style={styles.dateLine} />
            </View>

            <View style={styles.securityNotice}>
              <Ionicons name="shield-checkmark" size={14} color={theme.primary} />
              <Text style={styles.securityText}>Le partage de coordonnees personnelles est interdit sur WEECO LAB</Text>
            </View>

            {messages.map((msg) => (
              <View key={msg.id} style={[styles.messageBubbleContainer, msg.isMe ? styles.myMessageContainer : styles.theirMessageContainer]}>
                <View style={[styles.messageBubble, msg.isMe ? styles.myBubble : styles.theirBubble]}>
                  <Text style={[styles.messageText, msg.isMe ? styles.myMessageText : styles.theirMessageText]}>{msg.text}</Text>
                  <Text style={[styles.messageTime, msg.isMe ? styles.myMessageTime : styles.theirMessageTime]}>
                    {msg.timestamp}{msg.isMe ? ' \u2713\u2713' : ''}
                  </Text>
                </View>
              </View>
            ))}
          </ScrollView>

          <View style={[styles.inputContainer, { paddingBottom: insets.bottom > 0 ? insets.bottom : 12 }]}>
            <View style={styles.inputInner}>
              <Pressable style={styles.attachButton}>
                <Ionicons name="add-circle" size={28} color={theme.primary} />
              </Pressable>
              <View style={styles.inputWrapper}>
                <TextInput
                  style={styles.input}
                  placeholder="Ecrire un message..."
                  placeholderTextColor={theme.textTertiary}
                  value={inputText}
                  onChangeText={setInputText}
                  multiline
                  maxLength={500}
                  onSubmitEditing={Platform.OS === 'web' ? handleSend : undefined}
                />
              </View>
              {sending ? (
                <View style={styles.sendButton}><ActivityIndicator size="small" color="#FFFFFF" /></View>
              ) : inputText.trim() ? (
                <Pressable style={styles.sendButton} onPress={handleSend}>
                  <Ionicons name="send" size={20} color="#FFFFFF" />
                </Pressable>
              ) : (
                <Pressable style={styles.micButton}>
                  <Ionicons name="mic" size={24} color={theme.primary} />
                </Pressable>
              )}
            </View>
          </View>
        </KeyboardAvoidingView>
      </View>
    </SafeAreaView>
    </GradientBackground>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  desktopWrapper: { flex: 1, maxWidth: 800, width: '100%', alignSelf: 'center', borderLeftWidth: 1, borderRightWidth: 1, borderColor: theme.border, backgroundColor: theme.background },
  header: { flexDirection: 'row', alignItems: 'center', backgroundColor: theme.surface, paddingHorizontal: 8, paddingVertical: 10, borderBottomWidth: 1, borderBottomColor: theme.border, gap: 8 },
  backButton: { width: 36, height: 36, alignItems: 'center', justifyContent: 'center' },
  headerInfo: { flex: 1, marginLeft: 4 },
  headerName: { fontSize: 16, fontWeight: '600', color: theme.textPrimary },
  headerStatus: { fontSize: 12, color: theme.primary, fontWeight: '500' },
  headerAction: { width: 40, height: 40, alignItems: 'center', justifyContent: 'center' },
  messageList: { flex: 1 },
  dateSeparator: { flexDirection: 'row', alignItems: 'center', marginVertical: 16, gap: 10 },
  dateLine: { flex: 1, height: 1, backgroundColor: theme.border },
  dateText: { fontSize: 12, fontWeight: '600', color: theme.textTertiary, backgroundColor: theme.backgroundTertiary, paddingHorizontal: 12, paddingVertical: 4, borderRadius: 10, overflow: 'hidden' },
  securityNotice: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', backgroundColor: theme.primary + '10', borderRadius: 10, paddingHorizontal: 12, paddingVertical: 8, marginBottom: 12, gap: 6 },
  securityText: { fontSize: 11, color: theme.primary, fontWeight: '500', flex: 1 },
  messageBubbleContainer: { marginVertical: 2, maxWidth: '80%' },
  myMessageContainer: { alignSelf: 'flex-end' },
  theirMessageContainer: { alignSelf: 'flex-start' },
  messageBubble: { borderRadius: 18, paddingHorizontal: 14, paddingVertical: 9 },
  myBubble: { backgroundColor: theme.primary, borderBottomRightRadius: 4 },
  theirBubble: { backgroundColor: theme.surface, borderBottomLeftRadius: 4, borderWidth: 1, borderColor: theme.border },
  messageText: { fontSize: 15, lineHeight: 20 },
  myMessageText: { color: '#FFFFFF' },
  theirMessageText: { color: theme.textPrimary },
  messageTime: { fontSize: 11, marginTop: 4, textAlign: 'right' },
  myMessageTime: { color: 'rgba(255,255,255,0.7)' },
  theirMessageTime: { color: theme.textTertiary },
  inputContainer: { backgroundColor: theme.surface, paddingHorizontal: 8, paddingTop: 8, borderTopWidth: 1, borderTopColor: theme.border },
  inputInner: { flexDirection: 'row', alignItems: 'flex-end', gap: 6 },
  attachButton: { width: 40, height: 40, alignItems: 'center', justifyContent: 'center' },
  inputWrapper: { flex: 1, backgroundColor: theme.backgroundTertiary, borderRadius: 22, paddingHorizontal: 16, paddingVertical: 8, minHeight: 40, maxHeight: 100, justifyContent: 'center' },
  input: { fontSize: 15, color: theme.textPrimary, maxHeight: 80, ...(Platform.OS === 'web' ? { outlineStyle: 'none' } as any : {}) },
  sendButton: { width: 40, height: 40, borderRadius: 20, backgroundColor: theme.primary, alignItems: 'center', justifyContent: 'center' },
  micButton: { width: 40, height: 40, alignItems: 'center', justifyContent: 'center' },
});
