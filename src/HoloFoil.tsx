import {
  Canvas,
  Fill,
  LinearGradient,
  Shader,
  Skia,
  vec,
  type SkRuntimeEffect,
} from '@shopify/react-native-skia';
import type { StyleProp, ViewStyle } from 'react-native';
import {
  useDerivedValue,
  useFrameCallback,
  useSharedValue,
  type DerivedValue,
} from 'react-native-reanimated';
import type { Tilt } from './types';

const SOURCE = `
uniform float2 size;
uniform float2 tilt;
uniform float time;

float hash(float2 p) {
  return fract(sin(dot(p, float2(127.1, 311.7))) * 43758.5453);
}

half3 rainbow(float t) {
  float3 c = 0.5 + 0.5 * cos(6.28318 * (float3(t) + float3(0.0, 0.33, 0.67)));
  return half3(c);
}

half4 main(float2 pos) {
  float2 uv = pos / size;
  // Diagonal bands that slide with the tilt.
  float band = uv.x * 1.6 - uv.y * 0.9 + tilt.x * 0.9 - tilt.y * 0.5;
  float grain = hash(floor(pos / 2.0)) * 0.04;
  half3 col = rainbow(fract(band * 1.3 + time * 0.02)) * 0.85;
  // Specular highlight that follows the tilt vector.
  float2 light = float2(0.5 + tilt.x * 0.5, 0.35 + tilt.y * 0.4);
  float spec = exp(-12.0 * length(uv - light));
  // Keep the foil subtle away from the highlight so the gradient and text stay readable.
  float alpha = 0.10 + spec * 0.6 + grain;
  return half4(col * (0.35 + spec), 1.0) * alpha;
}
`;

let effect: SkRuntimeEffect | null = null;

// Compiled on first use, so importing the package does not need Skia loaded yet.
function foilEffect(): SkRuntimeEffect {
  if (!effect) {
    effect = Skia.RuntimeEffect.Make(SOURCE);
    if (!effect) {
      throw new Error('holo-wallet: the foil shader failed to compile');
    }
  }
  return effect;
}

export interface HoloFoilProps {
  width: number;
  height: number;
  /** Tilt vector (-1..1 per axis) that moves the bands and the highlight. */
  tilt: Tilt;
  /** Seconds, drives the slow drift of the bands. Defaults to an internal frame clock. */
  time?: DerivedValue<number>;
  /** Optional base gradient drawn under the foil, top-left to bottom-right. One colour fills solid. */
  colors?: readonly string[];
  style?: StyleProp<ViewStyle>;
}

/** Holographic foil: rainbow bands plus a moving highlight, driven by tilt and touch. */
export function HoloFoil({
  width,
  height,
  tilt,
  time,
  colors,
  style,
}: HoloFoilProps) {
  const clock = useSharedValue(0);
  useFrameCallback((frame) => {
    clock.value += (frame.timeSincePreviousFrame ?? 16) / 1000;
  }, !time);
  const seconds = time ?? clock;
  const uniforms = useDerivedValue(() => ({
    size: [width, height],
    tilt: [tilt.x.value, tilt.y.value],
    time: seconds.value,
  }));
  const source = foilEffect();
  return (
    <Canvas style={[{ width, height }, style]} pointerEvents="none">
      {colors && colors.length > 1 ? (
        <Fill>
          <LinearGradient
            start={vec(0, 0)}
            end={vec(width, height)}
            colors={[...colors]}
          />
        </Fill>
      ) : null}
      {colors && colors.length === 1 ? <Fill color={colors[0]} /> : null}
      <Fill>
        <Shader source={source} uniforms={uniforms} />
      </Fill>
    </Canvas>
  );
}
