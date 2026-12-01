# rn-holo-wallet

[![npm](https://img.shields.io/npm/v/@asaddevworld/holo-wallet)](https://www.npmjs.com/package/@asaddevworld/holo-wallet)

A wallet of event tickets for React Native. Cards stack like a real wallet; tap one and it springs to the front while the others slide away. The front of the ticket carries a holographic foil, a Skia runtime shader whose rainbow bands and highlight move with the phone's tilt and with your finger. Swipe sideways to flip the card in 3D and reveal the code, gate and seat on the back. Use the whole wallet, a single flippable card with your own faces, or just the foil.

<a href="https://github.com/asadDevWorld/rn-holo-wallet/blob/main/docs/demo.mp4"><img src="https://raw.githubusercontent.com/asadDevWorld/rn-holo-wallet/main/docs/demo.gif" width="300" alt="rn-holo-wallet demo" /></a>

_Demo recorded on the iOS Simulator from the example app, shown at 2x speed. Full video: [docs/demo.mp4](docs/demo.mp4)._

## Install

```bash
npm install @asaddevworld/holo-wallet @shopify/react-native-skia react-native-reanimated react-native-worklets react-native-gesture-handler expo-sensors
```

With Expo:

```bash
npx expo install @asaddevworld/holo-wallet @shopify/react-native-skia react-native-reanimated react-native-worklets react-native-gesture-handler expo-sensors
```

Requires React Native 0.76 or newer, Skia 2, Reanimated 4, Gesture Handler 3 and expo-sensors. In a bare React Native app, set up Expo modules once (`npx install-expo-modules`) so expo-sensors can load. Follow the Reanimated and Gesture Handler installation guides once (Babel plugin for Worklets, `GestureHandlerRootView` at the root).

## Setup

Wrap the app once so the cards can receive gestures:

```tsx
import { GestureHandlerRootView } from 'react-native-gesture-handler';

export default function App() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <Root />
    </GestureHandlerRootView>
  );
}
```

## Usage

### Wallet

```tsx
import { TicketWallet, type Ticket } from '@asaddevworld/holo-wallet';
import * as Haptics from 'expo-haptics';

const tickets: Ticket[] = [
  {
    id: 't1',
    event: 'Neon Nights',
    date: 'Fri 12 Dec · 21:00',
    venue: 'Expo Centre, Lahore',
    holder: 'Asad Ali',
    seat: 'A 14',
    gate: 'North 2',
    tint: ['#2E1065', '#7C3AED'],
    code: 'NN-2612-A14',
  },
  // ...
];

<TicketWallet
  data={tickets}
  onSelect={(index) => console.log('open', index)}
  haptics={(event) =>
    Haptics.impactAsync(
      event === 'select'
        ? Haptics.ImpactFeedbackStyle.Medium
        : Haptics.ImpactFeedbackStyle.Light
    )
  }
/>;
```

To show UI that reacts to the selection without re-rendering (a "Done" button, a hint), pass your own shared value:

```tsx
const selected = useSharedValue(-1);

<TicketWallet data={tickets} selected={selected} />
<Pressable onPress={() => (selected.value = -1)}>
  <Text>Done</Text>
</Pressable>
```

### Your own cards

`renderCard` gets the item plus everything a `HoloCard` needs to take part in the stack:

```tsx
import { HoloCard, TicketWallet } from '@asaddevworld/holo-wallet';

<TicketWallet
  data={passes}
  renderCard={({ item, active, tilt, onPress, haptics }) => (
    <HoloCard
      colors={item.colors}
      active={active}
      tilt={tilt}
      onPress={onPress}
      haptics={haptics}
      renderFront={() => <PassFront pass={item} />}
      renderBack={() => <PassBack pass={item} />}
    />
  )}
/>;
```

### A single card

```tsx
import { HoloCard } from '@asaddevworld/holo-wallet';

<HoloCard
  width={320}
  height={200}
  colors={['#0C4A6E', '#0EA5E9']}
  renderFront={() => <Text style={styles.title}>Member</Text>}
  renderBack={() => <Text>No. 0042</Text>}
/>;
```

### Just the foil

```tsx
import { HoloFoil, useDeviceTilt } from '@asaddevworld/holo-wallet';

const tilt = useDeviceTilt();

<View style={{ width: 300, height: 180, borderRadius: 20, overflow: 'hidden' }}>
  <HoloFoil width={300} height={180} tilt={tilt} colors={['#2E1065', '#7C3AED']} />
</View>;
```

The ticket back shows a deterministic pseudo QR block that does not scan. Pass a real one with `renderCode`, for example from [`@asaddevworld/styled-qr`](https://www.npmjs.com/package/@asaddevworld/styled-qr):

```tsx
<TicketCard
  ticket={ticket}
  renderCode={(t, size) => <StyledQR value={t.code} size={size} />}
/>
```

## API

### `TicketWallet`

| prop | type | default | description |
|---|---|---|---|
| `data` | `T[]` | required | Items to stack, top to bottom. |
| `renderCard` | `(info) => ReactNode` | `TicketCard` | Renders one card. `info` has `item`, `index`, `active`, `tilt`, `onPress`, `haptics`. Required when items are not `Ticket`s. |
| `keyExtractor` | `(item, index) => string` | `item.id`, then index | Key of each card. |
| `selected` | `SharedValue<number>` | internal | Selected index (-1 for none). Pass one to read or change the selection from outside. |
| `selectedIndex` | `number` | | Selected index as a plain prop, applied whenever it changes. |
| `onSelect` | `(index) => void` | | Called after a tap with the new index (-1 when the card was put back). |
| `tilt` | `Tilt` | device tilt | Tilt for the foil and the lean of the open card. |
| `haptics` | `(event: 'select' \| 'flip') => void` | | Hook up your haptics library here. |
| `spacing` | `number` | `64` | Vertical step between cards while none is open. |
| `peekOffset` | `number` | `470` | Where the other cards start while one is open. |
| `peekSpacing` | `number` | `56` | Vertical step between the other cards while one is open. |
| `style` | `ViewStyle` | | Style of the stack container. |

### `HoloCard`

| prop | type | default | description |
|---|---|---|---|
| `renderFront` | `() => ReactNode` | required | Front content, drawn over the gradient and the foil. |
| `renderBack` | `() => ReactNode` | required | Back content, revealed by a sideways swipe. |
| `colors` | `string[]` | | Front background gradient, top-left to bottom-right. One colour fills solid. |
| `width` / `height` | `number` | `340` / `200` | Card size. |
| `borderRadius` | `number` | `22` | Corner radius of both faces. |
| `tilt` | `Tilt` | device tilt | Moves the foil and leans the card. |
| `active` | `boolean \| SharedValue<boolean>` | `true` | When false the card ignores flips, does not lean, and turns back to the front. |
| `onPress` | `() => void` | | Called on a tap. |
| `haptics` | `(event: 'flip') => void` | | Called when a swipe settles on the other face. |
| `accessibilityLabel` | `string` | | Read by screen readers; the card is a button. |
| `style` | `ViewStyle` | shadow | Card style. |

### `TicketCard`

All `HoloCard` props except the faces, colours and label, plus:

| prop | type | default | description |
|---|---|---|---|
| `ticket` | `Ticket` | required | `id`, `event`, `date`, `venue`, `holder`, `seat`, `gate`, `tint` (gradient colours), `code`, optional `terms`. |
| `renderCode` | `(ticket, size) => ReactNode` | pseudo QR | Code on the back, 132 pt square. |

### `HoloFoil`

| prop | type | default | description |
|---|---|---|---|
| `width` / `height` | `number` | required | Canvas size. |
| `tilt` | `Tilt` | required | `{ x, y }` shared or derived values in -1..1. |
| `time` | `SharedValue<number>` | frame clock | Seconds; drives the slow drift of the bands. |
| `colors` | `string[]` | | Base gradient drawn under the foil in the same canvas. |
| `style` | `ViewStyle` | | Canvas style. |

### `useDeviceTilt(options?)`

Returns `{ x, y }` shared values in about -1..1 from `DeviceMotion`, smoothed on the UI thread. Options: `enabled` (default `true`) and `interval` in ms (default `33`). Stays at zero when the OS reduce-motion setting is on.

### Also exported

`QRBlock` (`seed`, `size`), `CARD_WIDTH`, `CARD_HEIGHT`, and the types `Ticket`, `Tilt`, `HoloHapticEvent`, `WalletCardInfo`.

## How it works

- **Foil**: `HoloFoil` compiles a small SkSL shader. It takes the card size, a tilt vector and time, draws diagonal rainbow bands offset by the tilt, adds a specular highlight that follows the same vector, and a touch of grain. The base gradient is drawn in the same canvas, under the foil and the text.
- **Tilt**: `useDeviceTilt` reads `DeviceMotion` from expo-sensors at 30 Hz, maps roll and pitch to a -1..1 vector, and smooths it on the UI thread. Reduced motion disables it. Touch position on the card adds to the same vector, so the foil reacts on the simulator too.
- **Flip**: a pan gesture drives `rotateY` with perspective. Release velocity decides the snap to the front or back face. Faces swap at 90 degrees.
- **Stack**: each card is absolutely positioned; the selected index is a shared value, and every card derives its own translate, scale and opacity from it, so selection animates without re-rendering.

## Run the example

```bash
yarn
yarn example ios
```

The example is the original Holo Wallet showcase: four tickets, device tilt, haptics from expo-haptics.

## Credits

Inspired by the holographic ticket demo by Enzo Mangano at reactiive.io. Implemented from scratch for this package.

## License

MIT © Asad Ali
