import { useEffect } from 'react';
import { AccessibilityInfo } from 'react-native';
import { DeviceMotion } from 'expo-sensors';
import { useSharedValue, withTiming } from 'react-native-reanimated';
import type { Tilt } from './types';
import { rotationToTilt } from './utils';

export interface DeviceTiltOptions {
  /** Listen to the device. When false the tilt stays at zero. Default true. */
  enabled?: boolean;
  /** Sensor update interval in ms. Default 33 (about 30 Hz). */
  interval?: number;
}

/**
 * Device tilt as two values in roughly -1..1, smoothed on the UI thread.
 * Stays at zero when the OS reduce-motion setting is on.
 */
export function useDeviceTilt({
  enabled = true,
  interval = 33,
}: DeviceTiltOptions = {}): Tilt {
  const x = useSharedValue(0);
  const y = useSharedValue(0);
  useEffect(() => {
    if (!enabled) {
      return undefined;
    }
    let sub: { remove: () => void } | null = null;
    let cancelled = false;
    AccessibilityInfo.isReduceMotionEnabled().then((reduced) => {
      if (reduced || cancelled) {
        return;
      }
      DeviceMotion.setUpdateInterval(interval);
      sub = DeviceMotion.addListener((m) => {
        const rot = m.rotation;
        if (!rot) {
          return;
        }
        const t = rotationToTilt(rot.gamma, rot.beta);
        x.value = withTiming(t.x, { duration: 60 });
        y.value = withTiming(t.y, { duration: 60 });
      });
    });
    return () => {
      cancelled = true;
      sub?.remove();
    };
  }, [enabled, interval, x, y]);
  return { x, y };
}
