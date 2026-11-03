import { useCallback } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import * as Haptics from 'expo-haptics';
import { StatusBar } from 'expo-status-bar';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider, useSafeAreaInsets } from 'react-native-safe-area-context';
import Animated, { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import { TicketCard } from './src/TicketCard';
import { TICKETS } from './src/data';
import { useTilt } from './src/useTilt';

function Wallet() {
  const insets = useSafeAreaInsets();
  const selected = useSharedValue(-1);
  const tilt = useTilt();

  const select = useCallback(
    (index: number) => {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => undefined);
      selected.value = selected.value === index ? -1 : index;
    },
    [selected]
  );

  const hintStyle = useAnimatedStyle(() => ({ opacity: withTiming(selected.value >= 0 ? 1 : 0, { duration: 200 }) }));

  return (
    <View style={[styles.screen, { paddingTop: insets.top + 12 }]}>
      <StatusBar style="light" />
      <View style={styles.header}>
        <Text style={styles.title}>Wallet</Text>
        <Text style={styles.subtitle}>{TICKETS.length} tickets · tilt the phone</Text>
      </View>
      <View style={styles.stack}>
        {TICKETS.map((t, i) => (
          <TicketCard key={t.id} ticket={t} index={i} selected={selected} tilt={tilt} onSelect={select} />
        ))}
      </View>
      <Animated.View style={[styles.hint, hintStyle, { top: insets.top + 330 }]}>
        <Text style={styles.hintText}>Swipe the card to flip · tap to put it back</Text>
        <Pressable onPress={() => (selected.value = -1)} style={styles.done}>
          <Text style={styles.doneText}>Done</Text>
        </Pressable>
      </Animated.View>
    </View>
  );
}

export default function App() {
  return (
    <GestureHandlerRootView style={styles.root}>
      <SafeAreaProvider>
        <Wallet />
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  screen: { flex: 1, backgroundColor: '#0B0C10' },
  header: { paddingHorizontal: 24, marginBottom: 20 },
  title: { color: '#F3F4F6', fontSize: 34, fontWeight: '800', letterSpacing: -0.5 },
  subtitle: { color: '#9AA0AB', fontSize: 14, marginTop: 4 },
  stack: { flex: 1, alignItems: 'center', paddingTop: 10, width: '100%' },
  hint: { position: 'absolute', left: 0, right: 0, alignItems: 'center', gap: 10 },
  hintText: { color: '#9AA0AB', fontSize: 13 },
  done: { paddingVertical: 10, paddingHorizontal: 22, borderRadius: 12, backgroundColor: '#1C1F26' },
  doneText: { color: '#F3F4F6', fontWeight: '700' },
});

