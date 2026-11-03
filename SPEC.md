# holo-wallet: behaviour spec

Written from the behaviour of an earlier holographic ticket demo (a flippable ticket with a glossy
shader) and from what a wallet-style showcase needs. Built from this document.

## Goal

A wallet of event tickets. Cards stack like Apple Wallet; tap one to bring it forward; the front card
has a holographic foil that shifts with the phone's tilt (device motion) and with the finger; drag to
flip it and reveal a QR and seat details on the back; swipe down to return it to the stack.

## Screens

1. Wallet: a vertical stack of ticket cards, each peeking under the next. Tap a card: it springs to the
   top of the screen, others slide down and fade.
2. Ticket (front): event name, date, venue, holder, a holographic band whose highlight moves with tilt
   (expo-sensors DeviceMotion) and with touch; rotating the phone changes the reflection.
3. Ticket (back): drag horizontally past 40 percent of the width to flip (3D rotateY with perspective);
   the back shows a QR (Skia), seat, gate, terms.

## Effects

Holographic foil: a Skia shader (runtime effect) mixing a rainbow gradient with noise, offset by the
tilt vector (x, y) and the finger position; a specular highlight follows the same vector.
Flip: rotateY driven by a pan, snapping to 0 or 180 with a spring; back side hidden until 90 degrees.
Stack: translateY per index, scale per depth, selected card animated with a spring.

Haptics on select and on flip. Reduced motion skips the tilt effect.

## Not in scope

Real ticket data, barcodes that scan, persistence.
