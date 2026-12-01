/* global jest */
// Gesture Handler's Jest mock asks Worklets for the UI runtime, which the web build used
// under Jest does not provide. Returning undefined keeps the rest of the mock working.
jest.mock('react-native-worklets', () => {
  const actual = jest.requireActual('react-native-worklets');
  return { ...actual, getUIRuntimeHolder: () => undefined };
});
// Skia needs a native module under Jest; components render as Views and the shader compiles
// to a placeholder, which is enough to check the React tree.
jest.mock('@shopify/react-native-skia', () => {
  const { View } = jest.requireActual('react-native');
  return new Proxy(
    {
      Skia: { RuntimeEffect: { Make: () => ({}) } },
      vec: (x, y) => ({ x, y }),
    },
    { get: (target, prop) => (prop in target ? target[prop] : View) }
  );
});
jest.mock('expo-sensors', () => ({
  DeviceMotion: {
    setUpdateInterval: () => undefined,
    addListener: () => ({ remove: () => undefined }),
  },
}));
require('react-native-reanimated').setUpTests();
require('react-native-gesture-handler/jestSetup');
