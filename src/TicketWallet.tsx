import { useCallback, useEffect, type ReactNode } from 'react';
import { StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import Animated, {
  useAnimatedStyle,
  useDerivedValue,
  useSharedValue,
  withSpring,
  withTiming,
  type DerivedValue,
  type SharedValue,
} from 'react-native-reanimated';
import { TicketCard } from './TicketCard';
import type { HoloHapticEvent, Ticket, Tilt } from './types';
import { useDeviceTilt } from './useDeviceTilt';
import { stackPosition } from './utils';

const SPRING = { damping: 22, stiffness: 240, mass: 1 };

export interface WalletCardInfo<T> {
  item: T;
  index: number;
  /** True while this card is the selected one. Pass it to `HoloCard`'s `active`. */
  active: DerivedValue<boolean>;
  tilt: Tilt;
  /** Toggles the selection of this card. Pass it to `HoloCard`'s `onPress`. */
  onPress: () => void;
  haptics?: (event: HoloHapticEvent) => void;
}

export interface TicketWalletProps<T> {
  data: readonly T[];
  /** Renders one card. Defaults to `TicketCard`, which expects `Ticket` items. */
  renderCard?: (info: WalletCardInfo<T>) => ReactNode;
  /** Defaults to `item.id`, then the index. */
  keyExtractor?: (item: T, index: number) => string;
  /** Selected index as a shared value (-1 for none). Pass one to read or change it from outside. */
  selected?: SharedValue<number>;
  /** Selected index as a plain prop (-1 for none). Applied whenever it changes. */
  selectedIndex?: number;
  /** Called after a tap with the new selected index (-1 when the card was put back). */
  onSelect?: (index: number) => void;
  /** Tilt for the foil and the lean of the open card. Defaults to the device tilt. */
  tilt?: Tilt;
  /** Called with 'select' on a tap and 'flip' when a card flips. */
  haptics?: (event: HoloHapticEvent) => void;
  /** Vertical step between cards while none is selected. Default 64. */
  spacing?: number;
  /** Where the other cards start while one is open. Default 470. */
  peekOffset?: number;
  /** Vertical step between the other cards while one is open. Default 56. */
  peekSpacing?: number;
  style?: StyleProp<ViewStyle>;
}

/** A wallet stack: cards peek under each other; tap one and it springs to the front. */
export function TicketWallet<T = Ticket>({
  data,
  renderCard,
  keyExtractor,
  selected,
  selectedIndex,
  onSelect,
  tilt,
  haptics,
  spacing = 64,
  peekOffset = 470,
  peekSpacing = 56,
  style,
}: TicketWalletProps<T>) {
  const ownSelected = useSharedValue(selectedIndex ?? -1);
  const selection = selected ?? ownSelected;
  useEffect(() => {
    if (selectedIndex !== undefined) {
      selection.value = selectedIndex;
    }
  }, [selectedIndex, selection]);

  const deviceTilt = useDeviceTilt({ enabled: !tilt });
  const lean = tilt ?? deviceTilt;

  const select = useCallback(
    (index: number) => {
      haptics?.('select');
      const next = selection.value === index ? -1 : index;
      selection.value = next;
      onSelect?.(next);
    },
    [haptics, onSelect, selection]
  );

  return (
    <View style={[styles.stack, style]}>
      {data.map((item, i) => (
        <WalletItem
          key={keyExtractor ? keyExtractor(item, i) : defaultKey(item, i)}
          item={item}
          index={i}
          selected={selection}
          tilt={lean}
          onSelect={select}
          haptics={haptics}
          renderCard={renderCard}
          spacing={spacing}
          peekOffset={peekOffset}
          peekSpacing={peekSpacing}
        />
      ))}
    </View>
  );
}

function defaultKey(item: unknown, index: number) {
  const id = (item as { id?: unknown } | null)?.id;
  return typeof id === 'string' || typeof id === 'number'
    ? String(id)
    : String(index);
}

interface WalletItemProps<T> {
  item: T;
  index: number;
  selected: SharedValue<number>;
  tilt: Tilt;
  onSelect: (index: number) => void;
  haptics?: (event: HoloHapticEvent) => void;
  renderCard?: (info: WalletCardInfo<T>) => ReactNode;
  spacing: number;
  peekOffset: number;
  peekSpacing: number;
}

function WalletItem<T>({
  item,
  index,
  selected,
  tilt,
  onSelect,
  haptics,
  renderCard,
  spacing,
  peekOffset,
  peekSpacing,
}: WalletItemProps<T>) {
  const active = useDerivedValue(() => selected.value === index);
  const onPress = useCallback(() => onSelect(index), [onSelect, index]);

  const itemStyle = useAnimatedStyle(() => {
    const p = stackPosition(index, selected.value, {
      spacing,
      peekOffset,
      peekSpacing,
    });
    return {
      zIndex: p.zIndex,
      opacity: withTiming(p.opacity, { duration: 240 }),
      transform: [
        { translateY: withSpring(p.y, SPRING) },
        { scale: withSpring(p.scale, SPRING) },
      ],
    };
  });

  return (
    <Animated.View style={[styles.item, itemStyle]}>
      {renderCard ? (
        renderCard({ item, index, active, tilt, onPress, haptics })
      ) : (
        <TicketCard
          ticket={item as Ticket}
          active={active}
          tilt={tilt}
          onPress={onPress}
          haptics={haptics}
        />
      )}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  stack: { flex: 1, alignItems: 'center', width: '100%' },
  item: { position: 'absolute' },
});
