import { describe, expect, it } from '@jest/globals';
import { render, screen } from '@testing-library/react-native';
import type { ReactNode } from 'react';
import { Text } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { HoloCard, TicketWallet, type Ticket } from '../index';

const tickets: Ticket[] = [
  {
    id: 'a',
    event: 'Neon Nights',
    date: 'Fri 12 Dec',
    venue: 'Expo Centre',
    holder: 'Asad Ali',
    seat: 'A 14',
    gate: 'North 2',
    tint: ['#2E1065', '#7C3AED'],
    code: 'NN-2612-A14',
  },
  {
    id: 'b',
    event: 'Design Summit',
    date: 'Sat 20 Dec',
    venue: 'Pearl Continental',
    holder: 'Asad Ali',
    seat: 'Row C 7',
    gate: 'Main',
    tint: ['#0C4A6E', '#0EA5E9'],
    code: 'DS-2012-C07',
  },
];

const wrapper = ({ children }: { children: ReactNode }) => (
  <GestureHandlerRootView>{children}</GestureHandlerRootView>
);

describe('TicketWallet', () => {
  it('renders a ticket card per item', () => {
    render(<TicketWallet data={tickets} />, { wrapper });
    expect(screen.getByLabelText('Neon Nights ticket')).toBeTruthy();
    expect(screen.getByLabelText('Design Summit ticket')).toBeTruthy();
    expect(screen.getAllByText('North 2')).toHaveLength(1);
  });

  it('uses renderCard when given', () => {
    render(
      <TicketWallet
        data={[{ id: 'x', title: 'Gold' }]}
        renderCard={({ item, active, onPress }) => (
          <HoloCard
            active={active}
            onPress={onPress}
            accessibilityLabel={item.title}
            renderFront={() => <Text>{item.title} front</Text>}
            renderBack={() => <Text>{item.title} back</Text>}
          />
        )}
      />,
      { wrapper }
    );
    expect(screen.getByLabelText('Gold')).toBeTruthy();
    expect(screen.getByText('Gold front')).toBeTruthy();
    expect(screen.getByText('Gold back')).toBeTruthy();
  });
});
