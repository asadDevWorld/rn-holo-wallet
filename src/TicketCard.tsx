import { StyleSheet, Text, View } from 'react-native';
import * as Haptics from 'expo-haptics';
import { LinearGradient } from 'expo-linear-gradient';
import {
  GestureDetector,
  useExclusiveGestures,
  usePanGesture,
  useTapGesture,
} from 'react-native-gesture-handler';
import Animated, {
  Extrapolation,
  interpolate,
  runOnJS,
  useAnimatedReaction,
  useAnimatedStyle,
  useDerivedValue,
  useFrameCallback,
  useSharedValue,
  withSpring,
  withTiming,
  type SharedValue,
} from 'react-native-reanimated';
import { HoloFoil } from './HoloFoil';
import { QRBlock } from './QRBlock';
import type { Ticket } from './data';
import type { Tilt } from './useTilt';

export const CARD_WIDTH = 340;
export const CARD_HEIGHT = 200;
const SPRING = { damping: 22, stiffness: 240, mass: 1 };

interface Props {
  ticket: Ticket;
  index: number;
  selected: SharedValue<number>;
  tilt: Tilt;
  onSelect: (index: number) => void;
}

export function TicketCard({ ticket, index, selected, tilt, onSelect }: Props) {
  const flip = useSharedValue(0);
  const flipStart = useSharedValue(0);
  const touchX = useSharedValue(0);
  const touchY = useSharedValue(0);
  const time = useSharedValue(0);

  useFrameCallback((frame) => {
    time.value += (frame.timeSincePreviousFrame ?? 16) / 1000;
  });

  const isSelected = useDerivedValue(() => selected.value === index);

  // Flip back to the front whenever this card stops being the selected one.
  useAnimatedReaction(
    () => selected.value === index,
    (now, before) => {
      if (before && !now) {
        flip.value = withSpring(0, SPRING);
      }
    }
  );

  const haptic = () => Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => undefined);

  const select = () => onSelect(index);
  const tap = useTapGesture({
    onDeactivate: () => {
      'worklet';
      runOnJS(select)();
    },
  });

  const pan = usePanGesture({
    activeOffsetX: [-12, 12],
    failOffsetY: [-20, 20],
    onBegin: () => {
      'worklet';
      flipStart.value = flip.value;
    },
    onUpdate: (e) => {
      'worklet';
      if (selected.value !== index) {
        return;
      }
      flip.value = flipStart.value + e.translationX / CARD_WIDTH;
      touchX.value = withTiming((e.x / CARD_WIDTH - 0.5) * 2, { duration: 40 });
      touchY.value = withTiming((e.y / CARD_HEIGHT - 0.5) * 2, { duration: 40 });
    },
    onDeactivate: (e) => {
      'worklet';
      if (selected.value !== index) {
        return;
      }
      const dir = e.velocityX > 300 ? 1 : e.velocityX < -300 ? -1 : 0;
      const target = Math.round(flip.value + dir * 0.25);
      const snapped = Math.max(-1, Math.min(1, target));
      if (snapped !== Math.round(flipStart.value)) {
        runOnJS(haptic)();
      }
      flip.value = withSpring(snapped, SPRING);
      touchX.value = withTiming(0, { duration: 300 });
      touchY.value = withTiming(0, { duration: 300 });
    },
  });

  const gesture = useExclusiveGestures(pan, tap);

  const foilX = useDerivedValue(() => tilt.x.value * 0.8 + touchX.value * 0.6);
  const foilY = useDerivedValue(() => tilt.y.value * 0.8 + touchY.value * 0.6);

  const cardStyle = useAnimatedStyle(() => {
    const sel = selected.value;
    const chosen = sel === index;
    const anySelected = sel >= 0;
    const restingY = index * 64;
    // Unselected cards peek from the bottom, one title each, while one is open.
    const y = anySelected ? (chosen ? 0 : 470 + index * 56) : restingY;
    const scale = anySelected && !chosen ? 0.94 : 1;
    const opacity = anySelected && !chosen ? 0.85 : 1;
    const angle = flip.value * 180;
    return {
      zIndex: chosen ? 100 : index,
      opacity: withTiming(opacity, { duration: 240 }),
      transform: [
        { translateY: withSpring(y, SPRING) },
        { scale: withSpring(scale, SPRING) },
        { perspective: 1200 },
        { rotateY: `${angle}deg` },
        { rotateX: `${isSelected.value ? -tilt.y.value * 6 : 0}deg` },
        { rotateZ: `${isSelected.value ? tilt.x.value * 2 : 0}deg` },
      ],
    };
  });

  const frontStyle = useAnimatedStyle(() => ({
    opacity: interpolate(Math.abs(flip.value), [0, 0.5, 0.51, 1], [1, 1, 0, 0], Extrapolation.CLAMP),
  }));
  const backStyle = useAnimatedStyle(() => ({
    opacity: interpolate(Math.abs(flip.value), [0, 0.49, 0.5, 1], [0, 0, 1, 1], Extrapolation.CLAMP),
    transform: [{ rotateY: '180deg' }],
  }));

  return (
    <GestureDetector gesture={gesture}>
      <Animated.View style={[styles.card, cardStyle]} accessible accessibilityRole="button" accessibilityLabel={`${ticket.event} ticket`}>
        <View style={StyleSheet.absoluteFill}>
          <Animated.View style={[StyleSheet.absoluteFill, frontStyle]}>
            <LinearGradient colors={ticket.tint} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.face}>
              <View style={styles.foil}>
                <HoloFoil width={CARD_WIDTH} height={CARD_HEIGHT} tiltX={foilX} tiltY={foilY} time={time} />
              </View>
              <View style={styles.frontContent}>
                <Text style={styles.event}>{ticket.event}</Text>
                <Text style={styles.meta}>{ticket.date}</Text>
                <Text style={styles.meta}>{ticket.venue}</Text>
                <View style={styles.bottomRow}>
                  <View>
                    <Text style={styles.label}>Holder</Text>
                    <Text style={styles.value}>{ticket.holder}</Text>
                  </View>
                  <View>
                    <Text style={styles.label}>Seat</Text>
                    <Text style={styles.value}>{ticket.seat}</Text>
                  </View>
                </View>
              </View>
            </LinearGradient>
          </Animated.View>
          <Animated.View style={[StyleSheet.absoluteFill, backStyle]}>
            <View style={[styles.face, styles.back]}>
              <View style={styles.backRow}>
                <QRBlock seed={ticket.code} size={132} />
                <View style={styles.backInfo}>
                  <Text style={styles.backEvent}>{ticket.event}</Text>
                  <Text style={styles.backLabel}>Gate</Text>
                  <Text style={styles.backValue}>{ticket.gate}</Text>
                  <Text style={styles.backLabel}>Seat</Text>
                  <Text style={styles.backValue}>{ticket.seat}</Text>
                  <Text style={styles.backCode}>{ticket.code}</Text>
                </View>
              </View>
              <Text style={styles.terms}>Present this code at the gate. Non-transferable. Swipe to flip back.</Text>
            </View>
          </Animated.View>
        </View>
      </Animated.View>
    </GestureDetector>
  );
}

const styles = StyleSheet.create({
  card: {
    position: 'absolute',
    width: CARD_WIDTH,
    height: CARD_HEIGHT,
    borderRadius: 22,
    shadowColor: '#000',
    shadowOpacity: 0.45,
    shadowRadius: 18,
    shadowOffset: { width: 0, height: 10 },
  },
  face: { flex: 1, borderRadius: 22, overflow: 'hidden' },
  foil: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 },
  frontContent: { flex: 1, padding: 20, justifyContent: 'space-between' },
  event: { color: '#FFFFFF', fontSize: 24, fontWeight: '800', letterSpacing: -0.3 },
  meta: { color: 'rgba(255,255,255,0.85)', fontSize: 13, marginTop: 2 },
  bottomRow: { flexDirection: 'row', justifyContent: 'space-between' },
  label: { color: 'rgba(255,255,255,0.65)', fontSize: 11, textTransform: 'uppercase', letterSpacing: 1 },
  value: { color: '#FFFFFF', fontSize: 15, fontWeight: '700', marginTop: 2 },
  back: { backgroundColor: '#F3F4F6', padding: 18, justifyContent: 'space-between' },
  backRow: { flexDirection: 'row', gap: 16 },
  backInfo: { flex: 1 },
  backEvent: { color: '#111318', fontSize: 17, fontWeight: '800' },
  backLabel: { color: '#6B7280', fontSize: 11, textTransform: 'uppercase', letterSpacing: 1, marginTop: 8 },
  backValue: { color: '#111318', fontSize: 15, fontWeight: '700' },
  backCode: { color: '#6B7280', fontSize: 12, marginTop: 8, fontVariant: ['tabular-nums'] },
  terms: { color: '#6B7280', fontSize: 11 },
});
