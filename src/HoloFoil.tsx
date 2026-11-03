import { Canvas, Fill, Shader, Skia } from '@shopify/react-native-skia';
import { useDerivedValue, type SharedValue } from 'react-native-reanimated';

const source = Skia.RuntimeEffect.Make(`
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
`)!;

interface Props {
  width: number;
  height: number;
  tiltX: SharedValue<number>;
  tiltY: SharedValue<number>;
  time: SharedValue<number>;
}

/** Holographic foil: rainbow bands plus a moving highlight, driven by tilt and touch. */
export function HoloFoil({ width, height, tiltX, tiltY, time }: Props) {
  const uniforms = useDerivedValue(() => ({
    size: [width, height],
    tilt: [tiltX.value, tiltY.value],
    time: time.value,
  }));
  return (
    <Canvas style={{ width, height }} pointerEvents="none">
      <Fill>
        <Shader source={source} uniforms={uniforms} />
      </Fill>
    </Canvas>
  );
}
