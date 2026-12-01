import { useEffect, type ReactNode } from 'react';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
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
  useSharedValue,
  withSpring,
  withTiming,
  type DerivedValue,
} from 'react-native-reanimated';
import { HoloFoil } from './HoloFoil';
import type { HoloHapticEvent, Tilt } from './types';
import { useDeviceTilt } from './useDeviceTilt';

export const CARD_WIDTH = 340;
export const CARD_HEIGHT = 200;
const SPRING = { damping: 22, stiffness: 240, mass: 1 };

export interface HoloCardProps {
  /** Front face content, drawn over the background gradient and the foil. */
  renderFront: () => ReactNode;
  /** Back face content, revealed by a sideways swipe. */
  renderBack: () => ReactNode;
  /** Front background gradient, top-left to bottom-right. One colour fills solid. */
  colors?: readonly string[];
  width?: number;
  height?: number;
  borderRadius?: number;
  /** Tilt that moves the foil and leans the card. Defaults to the device tilt. */
  tilt?: Tilt;
  /**
   * When false the card ignores flip swipes, does not lean with the tilt, and flips back to
   * the front. A boolean or a shared/derived value.
   */
  active?: boolean | DerivedValue<boolean>;
  /** Called on a tap. */
  onPress?: () => void;
  /** Called with 'flip' when a swipe settles on the other face. */
  haptics?: (event: HoloHapticEvent) => void;
  accessibilityLabel?: string;
  /** Style of the card (shadow, radius). Size comes from `width` and `height`. */
  style?: StyleProp<ViewStyle>;
}

/** A card with a holographic front and a back face; swipe sideways to flip it in 3D. */
export function HoloCard({
  renderFront,
  renderBack,
  colors,
  width = CARD_WIDTH,
  height = CARD_HEIGHT,
  borderRadius = 22,
  tilt,
  active,
  onPress,
  haptics,
  accessibilityLabel,
  style,
}: HoloCardProps) {
  const flip = useSharedValue(0);
  const flipStart = useSharedValue(0);
  const touchX = useSharedValue(0);
  const touchY = useSharedValue(0);

  const deviceTilt = useDeviceTilt({ enabled: !tilt });
  const lean = tilt ?? deviceTilt;

  const activeFlag = useSharedValue(
    typeof active === 'boolean' ? active : true
  );
  useEffect(() => {
    if (typeof active === 'boolean') {
      activeFlag.value = active;
    }
  }, [active, activeFlag]);
  const isActive =
    active === undefined || typeof active === 'boolean' ? activeFlag : active;

  // Flip back to the front whenever this card stops being active.
  useAnimatedReaction(
    () => isActive.value,
    (now, before) => {
      if (before && !now) {
        flip.value = withSpring(0, SPRING);
      }
    }
  );

  const haptic = () => haptics?.('flip');

  const press = () => onPress?.();
  const tap = useTapGesture({
    onDeactivate: () => {
      'worklet';
      runOnJS(press)();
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
      if (!isActive.value) {
        return;
      }
      flip.value = flipStart.value + e.translationX / width;
      touchX.value = withTiming((e.x / width - 0.5) * 2, { duration: 40 });
      touchY.value = withTiming((e.y / height - 0.5) * 2, { duration: 40 });
    },
    onDeactivate: (e) => {
      'worklet';
      if (!isActive.value) {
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

  const foilX = useDerivedValue(() => lean.x.value * 0.8 + touchX.value * 0.6);
  const foilY = useDerivedValue(() => lean.y.value * 0.8 + touchY.value * 0.6);

  const cardStyle = useAnimatedStyle(() => {
    const angle = flip.value * 180;
    return {
      transform: [
        { perspective: 1200 },
        { rotateY: `${angle}deg` },
        { rotateX: `${isActive.value ? -lean.y.value * 6 : 0}deg` },
        { rotateZ: `${isActive.value ? lean.x.value * 2 : 0}deg` },
      ],
    };
  });

  const frontStyle = useAnimatedStyle(() => ({
    opacity: interpolate(
      Math.abs(flip.value),
      [0, 0.5, 0.51, 1],
      [1, 1, 0, 0],
      Extrapolation.CLAMP
    ),
  }));
  const backStyle = useAnimatedStyle(() => ({
    opacity: interpolate(
      Math.abs(flip.value),
      [0, 0.49, 0.5, 1],
      [0, 0, 1, 1],
      Extrapolation.CLAMP
    ),
    transform: [{ rotateY: '180deg' }],
  }));

  const face = { borderRadius };

  return (
    <GestureDetector gesture={gesture}>
      <Animated.View
        style={[styles.card, { width, height, borderRadius }, style, cardStyle]}
        accessible
        accessibilityRole="button"
        accessibilityLabel={accessibilityLabel}
      >
        <View style={StyleSheet.absoluteFill}>
          <Animated.View style={[StyleSheet.absoluteFill, frontStyle]}>
            <View style={[styles.face, face]}>
              <View style={styles.foil}>
                <HoloFoil
                  width={width}
                  height={height}
                  tilt={{ x: foilX, y: foilY }}
                  colors={colors}
                />
              </View>
              {renderFront()}
            </View>
          </Animated.View>
          <Animated.View style={[StyleSheet.absoluteFill, backStyle]}>
            <View style={[styles.face, face]}>{renderBack()}</View>
          </Animated.View>
        </View>
      </Animated.View>
    </GestureDetector>
  );
}

const styles = StyleSheet.create({
  card: {
    shadowColor: '#000',
    shadowOpacity: 0.45,
    shadowRadius: 18,
    shadowOffset: { width: 0, height: 10 },
  },
  face: { flex: 1, overflow: 'hidden' },
  foil: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0 },
});
