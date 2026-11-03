export interface Ticket {
  id: string;
  event: string;
  date: string;
  venue: string;
  holder: string;
  seat: string;
  gate: string;
  tint: [string, string];
  code: string;
}

export const TICKETS: Ticket[] = [
  { id: 't1', event: 'Neon Nights', date: 'Fri 12 Dec · 21:00', venue: 'Expo Centre, Lahore', holder: 'Asad Ali', seat: 'A 14', gate: 'North 2', tint: ['#2E1065', '#7C3AED'], code: 'NN-2612-A14' },
  { id: 't2', event: 'Design Summit', date: 'Sat 20 Dec · 09:30', venue: 'Pearl Continental', holder: 'Asad Ali', seat: 'Row C 7', gate: 'Main', tint: ['#0C4A6E', '#0EA5E9'], code: 'DS-2012-C07' },
  { id: 't3', event: 'Rooftop Jazz', date: 'Thu 8 Jan · 20:00', venue: 'Sky Lounge, Karachi', holder: 'Asad Ali', seat: 'Table 9', gate: 'Lift B', tint: ['#7C2D12', '#F97316'], code: 'RJ-0801-T09' },
  { id: 't4', event: 'Football Final', date: 'Sun 25 Jan · 18:00', venue: 'National Stadium', holder: 'Asad Ali', seat: 'Block 12 · 212', gate: 'Gate 6', tint: ['#064E3B', '#10B981'], code: 'FF-2501-212' },
];
