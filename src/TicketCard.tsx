import type { ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { HoloCard, type HoloCardProps } from './HoloCard';
import { QRBlock } from './QRBlock';
import type { Ticket } from './types';

const DEFAULT_TERMS =
  'Present this code at the gate. Non-transferable. Swipe to flip back.';

export interface TicketCardProps extends Omit<
  HoloCardProps,
  'renderFront' | 'renderBack' | 'colors' | 'accessibilityLabel'
> {
  ticket: Ticket;
  /** Code on the back. Defaults to a pseudo QR block seeded by `ticket.code`; pass a real QR here. */
  renderCode?: (ticket: Ticket, size: number) => ReactNode;
}

/** A ready-made event ticket on a HoloCard: event details on the front, code, gate and seat on the back. */
export function TicketCard({ ticket, renderCode, ...card }: TicketCardProps) {
  return (
    <HoloCard
      {...card}
      colors={ticket.tint}
      accessibilityLabel={`${ticket.event} ticket`}
      renderFront={() => (
        <View style={styles.frontContent}>
          <Text style={styles.event}>{ticket.event}</Text>
          <Text style={styles.meta}>{ticket.date}</Text>
          <Text style={styles.meta}>{ticket.venue}</Text>
          <View style={styles.bottomRow}>
            <View>
              <Text style={styles.label}>Holder</Text>
              <Text style={styles.value}>{ticket.holder}</Text>
            </View>
            <View>
              <Text style={styles.label}>Seat</Text>
              <Text style={styles.value}>{ticket.seat}</Text>
            </View>
          </View>
        </View>
      )}
      renderBack={() => (
        <View style={styles.back}>
          <View style={styles.backRow}>
            {renderCode ? (
              renderCode(ticket, 132)
            ) : (
              <QRBlock seed={ticket.code} size={132} />
            )}
            <View style={styles.backInfo}>
              <Text style={styles.backEvent}>{ticket.event}</Text>
              <Text style={styles.backLabel}>Gate</Text>
              <Text style={styles.backValue}>{ticket.gate}</Text>
              <Text style={styles.backLabel}>Seat</Text>
              <Text style={styles.backValue}>{ticket.seat}</Text>
              <Text style={styles.backCode}>{ticket.code}</Text>
            </View>
          </View>
          <Text style={styles.terms}>{ticket.terms ?? DEFAULT_TERMS}</Text>
        </View>
      )}
    />
  );
}

const styles = StyleSheet.create({
  frontContent: { flex: 1, padding: 20, justifyContent: 'space-between' },
  event: {
    color: '#FFFFFF',
    fontSize: 24,
    fontWeight: '800',
    letterSpacing: -0.3,
  },
  meta: { color: 'rgba(255,255,255,0.85)', fontSize: 13, marginTop: 2 },
  bottomRow: { flexDirection: 'row', justifyContent: 'space-between' },
  label: {
    color: 'rgba(255,255,255,0.65)',
    fontSize: 11,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  value: { color: '#FFFFFF', fontSize: 15, fontWeight: '700', marginTop: 2 },
  back: {
    flex: 1,
    backgroundColor: '#F3F4F6',
    padding: 18,
    justifyContent: 'space-between',
  },
  backRow: { flexDirection: 'row', gap: 16 },
  backInfo: { flex: 1 },
  backEvent: { color: '#111318', fontSize: 17, fontWeight: '800' },
  backLabel: {
    color: '#6B7280',
    fontSize: 11,
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginTop: 8,
  },
  backValue: { color: '#111318', fontSize: 15, fontWeight: '700' },
  backCode: {
    color: '#6B7280',
    fontSize: 12,
    marginTop: 8,
    fontVariant: ['tabular-nums'],
  },
  terms: { color: '#6B7280', fontSize: 11 },
});
