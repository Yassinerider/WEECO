import { Stack } from 'expo-router';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { AlertProvider, AuthProvider } from '../template';
import { AppProvider } from '../contexts/AppContext';

export default function RootLayout() {
  return (
    <AlertProvider>
      <AuthProvider>
        <GestureHandlerRootView style={{ flex: 1 }}>
          <SafeAreaProvider>
            <AppProvider>
              <StatusBar style="light" />
              <Stack screenOptions={{ headerShown: false }}>
                <Stack.Screen name="index" options={{ headerShown: false }} />
                <Stack.Screen name="(tabs)" />
                <Stack.Screen name="login" options={{ headerShown: false }} />
                <Stack.Screen name="chat/[id]" options={{ headerShown: false, animation: 'slide_from_right' }} />
                <Stack.Screen name="trainer/[id]" options={{ headerShown: false, animation: 'slide_from_right' }} />
                <Stack.Screen name="subscription" options={{ headerShown: false, animation: 'slide_from_bottom' }} />
                <Stack.Screen name="settings" options={{ headerShown: false, animation: 'slide_from_right' }} />
                <Stack.Screen name="notifications-settings" options={{ headerShown: false, animation: 'slide_from_right' }} />
                <Stack.Screen name="privacy" options={{ headerShown: false, animation: 'slide_from_right' }} />
                <Stack.Screen name="help" options={{ headerShown: false, animation: 'slide_from_right' }} />
                <Stack.Screen name="admin" options={{ headerShown: false, animation: 'slide_from_right' }} />
                <Stack.Screen name="booking" options={{ headerShown: false, animation: 'slide_from_right' }} />
              </Stack>
            </AppProvider>
          </SafeAreaProvider>
        </GestureHandlerRootView>
      </AuthProvider>
    </AlertProvider>
  );
}
