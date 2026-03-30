import React, { useState, useRef, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Pressable,
  TextInput,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { Image } from 'expo-image';
import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import * as Haptics from 'expo-haptics';
import { theme } from '../../constants/theme';
import { useApp } from '../../contexts/AppContext';
import { useResponsive } from '../../hooks/useResponsive';
import { getMessagesForMatch, Message } from '../../services/mockData';

export default function ChatScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { matches, addMessage } = useApp();
  const scrollRef = useRef<ScrollView>(null);
  const [inputText, setInputText] = useState('');
  const [messages, setMessages] = useState<Message[]>([]);
  const responsive = useResponsive();

  const match = matches.find(m => m.id === id);

  useEffect(() => {
    if (id) {
      setMessages(getMessagesForMatch(id));
    }
  }, [id]);

  useEffect(() => {
    setTimeout(() => {
      scrollRef.current?.scrollToEnd({ animated: false });
    }, 100);
  }, [messages]);

  const handleSend = () => {
    if (!inputText.trim() || !id) return;
    if (Platform.OS !== 'web') Haptics.selectionAsync();

    const newMessage: Message = {
      id: `msg_${Date.now()}`,
      matchId: id,
      senderId: 'hr',
      text: inputText.trim(),
      timestamp: new Date().toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' }),
      isMe: true,
    };

    setMessages(prev => [...prev, newMessage]);
    addMessage(id, inputText.trim());
    setInputText('');

    // Simulate reply
    setTimeout(() => {
      const reply: Message = {
        id: `msg_reply_${Date.now()}`,
        matchId: id,
        senderId: match?.trainerId || 'trainer',
        text: getAutoReply(),
        timestamp: new Date().toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' }),
        isMe: false,
      };
      setMessages(prev => [...prev, reply]);
    }, 1500);
  };

  const getAutoReply = (): string => {
    const replies = [
      'Merci pour votre message ! Je reviens vers vous rapidement.',
      'Très bonne question. Laissez-moi vérifier et je vous réponds.',
      "D'accord, c'est noté. On peut programmer un appel pour en discuter ?",
      "Parfait ! Je prépare une proposition et je vous l'envoie.",
      'Avec plaisir, quelles sont vos disponibilités cette semaine ?',
    ];
    return replies[Math.floor(Math.random() * replies.length)];
  };

  if (!match) {
    return (
      <SafeAreaView style={styles.container}>
        <Text>Match introuvable</Text>
      </SafeAreaView>
    );
  }

  const maxBubbleWidth = responsive.isDesktop ? '50%' : '80%';

  return (
    <SafeAreaView edges={['top']} style={styles.container}>
      <View style={responsive.isDesktop ? styles.desktopWrapper : { flex: 1 }}>
        {/* Header */}
        <View style={styles.header}>
          <Pressable style={styles.backButton} onPress={() => router.back()}>
            <Ionicons name="chevron-back" size={24} color={theme.textPrimary} />
          </Pressable>
          <Image
            source={{ uri: match.trainerPhoto }}
            style={styles.headerAvatar}
            contentFit="cover"
          />
          <View style={styles.headerInfo}>
            <Text style={styles.headerName}>{match.trainerName}</Text>
            <Text style={styles.headerStatus}>En ligne</Text>
          </View>
          <Pressable style={styles.headerAction}>
            <Ionicons name="call-outline" size={22} color={theme.primary} />
          </Pressable>
          <Pressable style={styles.headerAction}>
            <Ionicons name="ellipsis-vertical" size={22} color={theme.textSecondary} />
          </Pressable>
        </View>

        {/* Messages */}
        <KeyboardAvoidingView
          style={{ flex: 1 }}
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
          keyboardVerticalOffset={0}
        >
          <ScrollView
            ref={scrollRef}
            style={styles.messageList}
            contentContainerStyle={{
              paddingHorizontal: responsive.horizontalPadding,
              paddingVertical: 12,
              paddingBottom: 8,
            }}
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
          >
            {/* Date Separator */}
            <View style={styles.dateSeparator}>
              <View style={styles.dateLine} />
              <Text style={styles.dateText}>Aujourd'hui</Text>
              <View style={styles.dateLine} />
            </View>

            {messages.map((msg) => (
              <View
                key={msg.id}
                style={[
                  styles.messageBubbleContainer,
                  msg.isMe ? styles.myMessageContainer : styles.theirMessageContainer,
                  { maxWidth: maxBubbleWidth as any },
                ]}
              >
                <View style={[
                  styles.messageBubble,
                  msg.isMe ? styles.myBubble : styles.theirBubble,
                ]}>
                  <Text style={[
                    styles.messageText,
                    msg.isMe ? styles.myMessageText : styles.theirMessageText,
                  ]}>
                    {msg.text}
                  </Text>
                  <Text style={[
                    styles.messageTime,
                    msg.isMe ? styles.myMessageTime : styles.theirMessageTime,
                  ]}>
                    {msg.timestamp}
                    {msg.isMe ? ' \u2713\u2713' : ''}
                  </Text>
                </View>
              </View>
            ))}
          </ScrollView>

          {/* Input */}
          <View style={[styles.inputContainer, { paddingBottom: insets.bottom > 0 ? insets.bottom : 12 }]}>
            <View style={responsive.isDesktop ? styles.inputInnerDesktop : styles.inputInner}>
              <Pressable style={styles.attachButton}>
                <Ionicons name="add-circle" size={28} color={theme.primary} />
              </Pressable>
              <View style={styles.inputWrapper}>
                <TextInput
                  style={styles.input}
                  placeholder="Écrire un message..."
                  placeholderTextColor={theme.textTertiary}
                  value={inputText}
                  onChangeText={setInputText}
                  multiline
                  maxLength={500}
                  onSubmitEditing={Platform.OS === 'web' ? handleSend : undefined}
                />
              </View>
              {inputText.trim() ? (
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
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F0F2F5',
  },
  desktopWrapper: {
    flex: 1,
    maxWidth: 800,
    width: '100%',
    alignSelf: 'center',
    borderLeftWidth: 1,
    borderRightWidth: 1,
    borderColor: theme.border,
    backgroundColor: '#F0F2F5',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 8,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: theme.border,
  },
  backButton: {
    width: 36,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerAvatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    marginLeft: 4,
  },
  headerInfo: {
    flex: 1,
    marginLeft: 10,
  },
  headerName: {
    fontSize: 16,
    fontWeight: '600',
    color: theme.textPrimary,
  },
  headerStatus: {
    fontSize: 12,
    color: theme.primary,
    fontWeight: '500',
  },
  headerAction: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  messageList: {
    flex: 1,
  },
  dateSeparator: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: 16,
    gap: 10,
  },
  dateLine: {
    flex: 1,
    height: 1,
    backgroundColor: '#D1D5DB',
  },
  dateText: {
    fontSize: 12,
    fontWeight: '600',
    color: theme.textTertiary,
    backgroundColor: '#E5E7EB',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 10,
    overflow: 'hidden',
  },
  messageBubbleContainer: {
    marginVertical: 2,
  },
  myMessageContainer: {
    alignSelf: 'flex-end',
  },
  theirMessageContainer: {
    alignSelf: 'flex-start',
  },
  messageBubble: {
    borderRadius: 18,
    paddingHorizontal: 14,
    paddingVertical: 9,
  },
  myBubble: {
    backgroundColor: theme.primary,
    borderBottomRightRadius: 4,
  },
  theirBubble: {
    backgroundColor: '#FFFFFF',
    borderBottomLeftRadius: 4,
    ...theme.shadows.card,
  },
  messageText: {
    fontSize: 15,
    lineHeight: 20,
  },
  myMessageText: {
    color: '#FFFFFF',
  },
  theirMessageText: {
    color: theme.textPrimary,
  },
  messageTime: {
    fontSize: 11,
    marginTop: 4,
    textAlign: 'right',
  },
  myMessageTime: {
    color: 'rgba(255,255,255,0.7)',
  },
  theirMessageTime: {
    color: theme.textTertiary,
  },
  inputContainer: {
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 8,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: theme.border,
  },
  inputInner: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 6,
  },
  inputInnerDesktop: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 6,
    maxWidth: 780,
    width: '100%',
    alignSelf: 'center',
  },
  attachButton: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  inputWrapper: {
    flex: 1,
    backgroundColor: '#F3F4F6',
    borderRadius: 22,
    paddingHorizontal: 16,
    paddingVertical: 8,
    minHeight: 40,
    maxHeight: 100,
    justifyContent: 'center',
  },
  input: {
    fontSize: 15,
    color: theme.textPrimary,
    maxHeight: 80,
    ...(Platform.OS === 'web' ? { outlineStyle: 'none' } as any : {}),
  },
  sendButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: theme.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  micButton: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
