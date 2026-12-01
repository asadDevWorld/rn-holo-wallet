


# Holo Wallet

A wallet of event tickets for React Native, built as a showcase. Cards stack like a real wallet; tap one and it springs to the front while the others slide away. The front of the ticket carries a holographic foil, a Skia runtime shader whose rainbow bands and highlight move with the phone's tilt and with your finger. Swipe sideways to flip the card in 3D and reveal the code, gate and seat on the back.


https://github.com/user-attachments/assets/c0a23a88-783d-403d-b419-5a1c799ee99c

_Demo recorded on the iOS Simulator: [docs/demo.mp4](docs/demo.mp4)._

## Run it

```bash
npm install
npx expo start
```

Open it in Expo Go or a development build. Expo SDK 58, React Native 0.88.

## How it works

- **Foil**: `src/HoloFoil.tsx` compiles a small SkSL shader. It takes the card size, a tilt vector and time, draws diagonal rainbow bands offset by the tilt, adds a specular highlight that follows the same vector, and a touch of grain. The canvas sits over the gradient background and under the text.
- **Tilt**: `src/useTilt.ts` reads `DeviceMotion` from expo-sensors at 30 Hz, maps roll and pitch to a -1..1 vector, and smooths it on the UI thread. Reduced motion disables it. Touch position on the card adds to the same vector, so the foil reacts on the simulator too.
- **Flip**: a pan gesture drives `rotateY` with perspective. Release velocity decides the snap to the front or back face. Faces swap at 90 degrees.
- **Stack**: each card is absolutely positioned; the selected index is a shared value, and every card derives its own translate, scale and opacity from it, so selection animates without re-rendering.

## Stack

Expo, Reanimated 4, Gesture Handler 3, React Native Skia 2, expo-sensors, expo-haptics, expo-linear-gradient.

## Credits

Inspired by the holographic ticket demo by Enzo Mangano at reactiive.io. Implemented from scratch for this app.

## License

MIT © Asad Ali
