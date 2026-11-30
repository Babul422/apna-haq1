import { Agreement, OtherWorker, PaymentTransaction, WorkRecord } from '../types';

export const ASSETS = {
  welcomeHero: '/src/assets/images/welcome_hero_1796030490122.jpg',
  avatarRamesh: '/src/assets/images/avatar_ramesh_1796030490546.jpg',
  avatarSuresh: '/src/assets/images/avatar_suresh_1796030491527.jpg',
};

export const INITIAL_AGREEMENT: Agreement = {
  id: 'AH-2026-0412',
  title: 'Ramesh & Suresh Contractors',
  workerName: 'Ramesh Kumar',
  employerName: 'Suresh Contractors',
  dailyWage: 850,
  employerReportedWage: 750,
  agreedDays: 10,
  paymentSchedule: 'At end of work',
  conditions:
    'Site masonry & plastering work. 8:30 AM – 5:30 PM with 1 hour lunch break.',
  acknowledgedDate: 'Nov 24, 2026',
  workerConfirmed: true,
  employerConfirmed: true,
};

export const INITIAL_WORK_RECORDS: WorkRecord[] = [
  {
    id: 'rec-5',
    dayNumber: 5,
    dateLabel: 'Nov 29, 2026',
    timeLabel: 'Logged 5:30 PM',
    wage: 850,
    status: 'Worker Reported',
  },
  {
    id: 'rec-4',
    dayNumber: 4,
    dateLabel: 'Nov 28, 2026',
    timeLabel: 'Confirmed 6:10 PM',
    wage: 850,
    status: 'Employer Confirmed',
  },
  {
    id: 'rec-3',
    dayNumber: 3,
    dateLabel: 'Nov 27, 2026',
    timeLabel: 'Confirmed 6:05 PM',
    wage: 850,
    status: 'Employer Confirmed',
  },
  {
    id: 'rec-2',
    dayNumber: 2,
    dateLabel: 'Nov 26, 2026',
    timeLabel: 'Confirmed 5:50 PM',
    wage: 850,
    status: 'Employer Confirmed',
  },
  {
    id: 'rec-1',
    dayNumber: 1,
    dateLabel: 'Nov 25, 2026',
    timeLabel: 'Confirmed 6:15 PM',
    wage: 850,
    status: 'Employer Confirmed',
  },
];

export const INITIAL_TRANSACTIONS: PaymentTransaction[] = [
  {
    id: 'tx-1',
    title: 'Payment received',
    subtitle: 'Nov 27 • Suresh Contractors',
    amount: 2000,
    type: 'payment',
    status: 'Confirmed',
    dateLabel: 'Nov 27',
  },
  {
    id: 'tx-2',
    title: 'Advance received',
    subtitle: 'Nov 25 • Suresh Contractors',
    amount: 500,
    type: 'advance',
    status: 'Confirmed',
    dateLabel: 'Nov 25',
  },
  {
    id: 'tx-3',
    title: 'Daily wage recorded',
    subtitle: 'Nov 29 • Day 5',
    amount: 850,
    type: 'wage',
    status: 'Worker Reported',
    dateLabel: 'Nov 29',
  },
];

export const INITIAL_OTHER_WORKERS: OtherWorker[] = [
  {
    id: 'w-mahesh',
    name: 'Mahesh Yadav',
    dailyWage: 750,
    confirmedDays: 6,
    statusLabel: 'Up to date',
  },
  {
    id: 'w-anita',
    name: 'Anita Devi',
    dailyWage: 700,
    confirmedDays: 4,
    statusLabel: 'Up to date',
  },
];
