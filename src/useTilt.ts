import { useEffect } from 'react';
import { AccessibilityInfo } from 'react-native';
import { DeviceMotion } from 'expo-sensors';
import { useSharedValue, withTiming, type SharedValue } from 'react-native-reanimated';

export interface Tilt {
  x: SharedValue<number>;
  y: SharedValue<number>;
}

/** Device tilt as two values in roughly -1..1, smoothed. Zero when reduced motion is on. */
export function useTilt(): Tilt {
  const x = useSharedValue(0);
  const y = useSharedValue(0);
  useEffect(() => {
    let sub: { remove: () => void } | null = null;
    let cancelled = false;
    AccessibilityInfo.isReduceMotionEnabled().then((reduced) => {
      if (reduced || cancelled) {
        return;
      }
      DeviceMotion.setUpdateInterval(33);
      sub = DeviceMotion.addListener((m) => {
        const rot = m.rotation;
        if (!rot) {
          return;
        }
        // gamma: left/right tilt, beta: front/back tilt (radians).
        x.value = withTiming(Math.max(-1, Math.min(1, rot.gamma / 0.8)), { duration: 60 });
        y.value = withTiming(Math.max(-1, Math.min(1, (rot.beta - 0.6) / 0.8)), { duration: 60 });
      });
    });
    return () => {
      cancelled = true;
      sub?.remove();
    };
  }, [x, y]);
  return { x, y };
}
