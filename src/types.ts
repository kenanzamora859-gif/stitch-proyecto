export interface Gamer {
  id: string;
  name: string;
  username: string;
  level: number;
  status: 'Active' | 'Inactive';
  avatarInitials: string;
  email: string;
}

export interface Station {
  id: number;
  name: string;
  status: 'Available' | 'Occupied' | 'Maintenance';
  remainingTime: number; // in seconds
  initialTime: number; // in seconds
  currentUser: string | null; // username e.g. "CyberNinja"
}

export interface MenuItem {
  id: number;
  name: string;
  price: number;
  prepTime: number; // in minutes
  icon: string; // lucide icon name
  color: string; // background color class
}

export interface OrderItem {
  menuItemId: number;
  name: string;
  price: number;
  quantity: number;
  icon: string;
}

export interface Order {
  id: string;
  user: string; // username e.g. "CyberNinja"
  itemsSummary: string; // e.g. "2x Neon Soda, 1x Tactical Chips"
  itemsList: OrderItem[];
  status: 'Pending' | 'In Prep' | 'Completed';
  type: 'Pickup' | 'Delivery';
  time: string; // e.g. "14:20"
  timestamp: number;
  totalPrice: number;
  progress: number; // cooking timeline progress (0 - 100)
  stationId?: number; // optionally bound to a station
}

export interface AppState {
  currentView: 'dashboard' | 'consoles' | 'clients' | 'orders' | 'kitchen';
  roleMode: 'operator' | 'client';
  selectedStationId: number | null;
  stations: Station[];
  customers: Gamer[];
  orders: Order[];
  menuItems: MenuItem[];
  revenue: number;
}
