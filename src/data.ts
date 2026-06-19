import { Gamer, Station, MenuItem, Order } from './types';

export const INITIAL_CUSTOMERS: Gamer[] = [
  { id: '1', name: 'Alex Rivera', username: 'CyberNinja', level: 42, status: 'Active', avatarInitials: 'AR', email: 'rivera.alex@gg.com' },
  { id: '2', name: 'Sarah Chen', username: 'PixelQueen', level: 12, status: 'Active', avatarInitials: 'SC', email: 's.chen@proton.me' },
  { id: '3', name: 'Marcus Doe', username: 'GhostWalker', level: 88, status: 'Inactive', avatarInitials: 'MD', email: 'm.doe@gg.com' },
  { id: '4', name: 'Elena Vance', username: 'Alyx01', level: 5, status: 'Active', avatarInitials: 'EV', email: 'vance.elena@gg.com' },
  { id: '5', name: 'Viktor Reznov', username: 'OldSoldier', level: 100, status: 'Inactive', avatarInitials: 'VR', email: 'reznov.v@vorkuta.net' }
];

export const INITIAL_STATIONS: Station[] = [
  { id: 1, name: 'STATION 01', status: 'Available', remainingTime: 0, initialTime: 0, currentUser: null },
  { id: 2, name: 'STATION 02', status: 'Available', remainingTime: 0, initialTime: 0, currentUser: null },
  { id: 3, name: 'STATION 03', status: 'Occupied', remainingTime: 4320, initialTime: 7200, currentUser: 'CyberNinja' },
  { id: 4, name: 'STATION 04', status: 'Available', remainingTime: 0, initialTime: 0, currentUser: null },
  { id: 5, name: 'STATION 05', status: 'Maintenance', remainingTime: 0, initialTime: 0, currentUser: null },
  { id: 6, name: 'STATION 06', status: 'Occupied', remainingTime: 2310, initialTime: 3600, currentUser: 'PixelQueen' },
  { id: 7, name: 'STATION 07', status: 'Available', remainingTime: 0, initialTime: 0, currentUser: null },
  { id: 8, name: 'STATION 08', status: 'Available', remainingTime: 0, initialTime: 0, currentUser: null },
  { id: 9, name: 'STATION 09', status: 'Available', remainingTime: 0, initialTime: 0, currentUser: null },
  { id: 10, name: 'STATION 10', status: 'Available', remainingTime: 0, initialTime: 0, currentUser: null }
];

export const MENU_ITEMS: MenuItem[] = [
  { id: 1, name: 'Tactical Chips', price: 4.50, prepTime: 3, icon: 'Cookie', color: 'bg-primary-container/20 border-primary/20' },
  { id: 2, name: 'Neon Soda', price: 3.00, prepTime: 1, icon: 'GlassWater', color: 'bg-secondary-container/20 border-secondary-container/20' },
  { id: 3, name: 'Boss Burger', price: 12.00, prepTime: 5, icon: 'Beef', color: 'bg-error-container/20 border-error-container/20' },
  { id: 4, name: 'Pixel Pizza', price: 15.00, prepTime: 7, icon: 'Pizza', color: 'bg-tertiary-container/20 border-tertiary-container/20' },
  { id: 5, name: 'Mana Potion', price: 5.50, prepTime: 2, icon: 'Flame', color: 'bg-indigo-950/40 border-indigo-500/20' },
  { id: 6, name: 'Cyber Wings', price: 15.00, prepTime: 8, icon: 'Utensils', color: 'bg-amber-950/40 border-amber-500/20' },
  { id: 7, name: 'Overclock Coffee', price: 3.50, prepTime: 2, icon: 'Coffee', color: 'bg-amber-900/20 border-amber-800/20' }
];

export const INITIAL_ORDERS: Order[] = [
  {
    id: '101',
    user: 'CyberNinja',
    itemsSummary: '2x Neon Soda, 1x Tactical Chips',
    itemsList: [
      { menuItemId: 2, name: 'Neon Soda', price: 3.00, quantity: 2, icon: 'GlassWater' },
      { menuItemId: 1, name: 'Tactical Chips', price: 4.50, quantity: 1, icon: 'Cookie' }
    ],
    status: 'Pending',
    type: 'Pickup',
    time: '14:20',
    timestamp: Date.now() - 1200000,
    totalPrice: 10.50,
    progress: 0
  },
  {
    id: '102',
    user: 'GhostWalker',
    itemsSummary: '1x Boss Burger',
    itemsList: [
      { menuItemId: 3, name: 'Boss Burger', price: 12.00, quantity: 1, icon: 'Beef' }
    ],
    status: 'In Prep',
    type: 'Delivery',
    time: '14:22',
    timestamp: Date.now() - 600000,
    totalPrice: 12.00,
    progress: 40
  },
  {
    id: '103',
    user: 'PixelQueen',
    itemsSummary: '1x Mana Potion',
    itemsList: [
      { menuItemId: 5, name: 'Mana Potion', price: 5.50, quantity: 1, icon: 'Flame' }
    ],
    status: 'Completed',
    type: 'Pickup',
    time: '14:25',
    timestamp: Date.now() - 200000,
    totalPrice: 5.50,
    progress: 100
  }
];

// Hourly Trend Simulation values
export const HOURLY_TREND = [
  { hour: '10 AM', count: 2 },
  { hour: '11 AM', count: 4 },
  { hour: '12 PM', count: 3 },
  { hour: '1 PM', count: 6 },
  { hour: '2 PM', count: 8 },
  { hour: '3 PM', count: 9 },
  { hour: '4 PM', count: 10 },
  { hour: '5 PM', count: 7 },
  { hour: '6 PM', count: 5 },
  { hour: '7 PM', count: 4 }
];
