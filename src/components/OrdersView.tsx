import React, { useState } from 'react';
import { MenuItem, Order, Gamer, Station, OrderItem } from '../types';
import { 
  ShoppingBag, 
  Trash2, 
  Send, 
  CheckCircle, 
  Loader2, 
  Search, 
  Sparkles, 
  ChevronRight,
  Clock, 
  X, 
  UtensilsCrossed, 
  ChevronDown,
  ShoppingBasket
} from 'lucide-react';
import * as Icons from 'lucide-react';

// Safe utility to render Lucide icon dynamically with a fallback
function SafeIcon({ name, className = "w-5 h-5" }: { name: string, className?: string }) {
  // @ts-ignore
  const IconComponent = Icons[name];
  if (IconComponent) {
    return <IconComponent className={className} />;
  }
  return <Icons.Utensils className={className} />;
}

interface OrdersViewProps {
  menuItems: MenuItem[];
  orders: Order[];
  customers: Gamer[];
  stations: Station[];
  roleMode: 'operator' | 'client';
  onPlaceOrder: (items: OrderItem[], user: string, type: 'Pickup' | 'Delivery', stationId?: number) => void;
  onSendToKitchen: (orderId: string) => void;
  onClearOrder: (orderId: string) => void;
}

export default function OrdersView({
  menuItems,
  orders,
  customers,
  stations,
  roleMode,
  onPlaceOrder,
  onSendToKitchen,
  onClearOrder
}: OrdersViewProps) {
  // POS Cart State
  const [cart, setCart] = useState<{ item: MenuItem; quantity: number }[]>([]);
  const [burgerSearch, setBurgerSearch] = useState('');
  const [selectedUser, setSelectedUser] = useState('');
  const [selectedStation, setSelectedStation] = useState<number | undefined>(undefined);
  const [orderType, setOrderType] = useState<'Pickup' | 'Delivery'>('Pickup');
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [ordersFilter, setOrdersFilter] = useState<'all' | 'pending' | 'prep' | 'completed'>('all');

  // Add Item to cart
  const addToCart = (item: MenuItem) => {
    setCart(prev => {
      const existing = prev.find(i => i.item.id === item.id);
      if (existing) {
        return prev.map(i => i.item.id === item.id ? { ...i, quantity: i.quantity + 1 } : i);
      }
      return [...prev, { item, quantity: 1 }];
    });
    // Feedback notification glow
    setIsCartOpen(true);
  };

  // Modify quantity
  const updateQuantity = (itemId: number, delta: number) => {
    setCart(prev => {
      return prev.map(i => {
        if (i.item.id === itemId) {
          const newQty = i.quantity + delta;
          return { ...i, quantity: newQty < 1 ? 1 : newQty };
        }
        return i;
      }).filter(i => i.quantity > 0);
    });
  };

  // Remove completely
  const removeFromCart = (itemId: number) => {
    setCart(prev => prev.filter(i => i.item.id !== itemId));
  };

  // Calculate cart total
  const cartTotal = cart.reduce((sum, item) => sum + (item.item.price * item.quantity), 0);
  const totalCartCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  // Submit order checkout
  const handleSubmitOrder = (e: React.FormEvent) => {
    e.preventDefault();
    if (cart.length === 0) return;

    // Pick user
    const finalUser = selectedUser || (roleMode === 'client' ? 'Alex Rivera' : 'Walk-in Gamer');
    
    // Transform cart representation
    const itemsList: OrderItem[] = cart.map(c => ({
      menuItemId: c.item.id,
      name: c.item.name,
      price: c.item.price,
      quantity: c.quantity,
      icon: c.item.icon
    }));

    onPlaceOrder(itemsList, finalUser, orderType, selectedStation);

    // Reset status
    setCart([]);
    setSelectedUser('');
    setSelectedStation(undefined);
    setIsCartOpen(false);
  };

  // Filter food list
  const filteredMenuItems = menuItems.filter(item => 
    item.name.toLowerCase().includes(burgerSearch.toLowerCase())
  );

  // Filter orders queues based on filter active state
  const displayedOrders = orders.filter(order => {
    if (ordersFilter === 'pending') return order.status === 'Pending';
    if (ordersFilter === 'prep') return order.status === 'In Prep';
    if (ordersFilter === 'completed') return order.status === 'Completed';
    return true; // ‘all’
  });

  const pendingOrdersCount = orders.filter(o => o.status === 'Pending').length;

  return (
    <div className="space-y-8" id="orders-section-container">
      {/* Visual Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h2 className="text-3xl font-extrabold tracking-tight text-white font-headline-lg">POS &amp; Order Stream</h2>
          <p className="text-sm text-on-surface-variant">Order gaming fuels and dispatch orders directly to players</p>
        </div>
        
        {/* Toggle between Menu and Orders for mobile ergonomics */}
        <div className="bg-surface-container p-1 rounded-xl border border-outline-variant/30 flex gap-1">
          <button 
            type="button"
            className={`text-xs font-semibold px-3 py-1.5 rounded-lg transition-all ${
              ordersFilter === 'all' ? 'bg-primary text-on-primary' : 'text-on-surface-variant hover:text-white'
            }`}
            onClick={() => setOrdersFilter('all')}
          >
            All Stream
          </button>
          <button 
            type="button"
            className={`text-xs font-semibold px-3 py-1.5 rounded-lg transition-all relative ${
              ordersFilter === 'pending' ? 'bg-primary text-on-primary' : 'text-on-surface-variant hover:text-white'
            }`}
            onClick={() => setOrdersFilter('pending')}
          >
            Pending
            {pendingOrdersCount > 0 && (
              <span className="absolute -top-1 right-0 bg-red-500 text-white font-bold text-[8px] px-1 rounded-full animate-bounce">
                {pendingOrdersCount}
              </span>
            )}
          </button>
          <button 
            type="button"
            className={`text-xs font-semibold px-3 py-1.5 rounded-lg transition-all ${
              ordersFilter === 'prep' ? 'bg-primary text-on-primary' : 'text-on-surface-variant hover:text-white'
            }`}
            onClick={() => setOrdersFilter('prep')}
          >
            In Kitchen
          </button>
          <button 
            type="button"
            className={`text-xs font-semibold px-3 py-1.5 rounded-lg transition-all ${
              ordersFilter === 'completed' ? 'bg-primary text-on-primary' : 'text-on-surface-variant hover:text-white'
            }`}
            onClick={() => setOrdersFilter('completed')}
          >
            Ready
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* LEFT COLUMN: Food Catalog (Active POS) – spans 7 cols on lg */}
        <div className="lg:col-span-7 space-y-4">
          <div className="flex justify-between items-center bg-surface-container p-4 rounded-2xl border border-outline-variant/20">
            <h3 className="font-bold text-white flex items-center gap-2 text-sm font-mono tracking-widest uppercase">
              <Sparkles className="text-primary w-4 h-4" />
              Gaming Fuel Catalog
            </h3>
            
            {/* Search items bar */}
            <div className="relative w-40 md:w-56">
              <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 text-on-surface-variant w-3.5 h-3.5" />
              <input 
                type="text"
                placeholder="Search food..."
                value={burgerSearch}
                onChange={(e) => setBurgerSearch(e.target.value)}
                className="w-full bg-surface-container-low border border-outline-variant/40 rounded-lg pl-8 pr-3 py-1 text-xs focus:ring-1 focus:ring-primary focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-2 xl:grid-cols-3 gap-4" id="pose-food-grid">
            {filteredMenuItems.map(item => (
              <div 
                key={item.id} 
                className="bg-surface-container border border-outline-variant/20 p-4 rounded-xl flex flex-col gap-3 group hover:border-primary/40 transition-all duration-300 relative overflow-hidden"
              >
                {/* Background asset icon decoration */}
                <div className={`w-14 h-14 rounded-xl flex items-center justify-center self-start ${item.color} text-white transition-all group-hover:scale-105 group-hover:glow-green-sm`}>
                  <SafeIcon name={item.icon} className="w-8 h-8" />
                </div>

                <div className="flex-1">
                  <h4 className="font-bold text-white text-sm group-hover:text-primary transition-colors truncate">{item.name}</h4>
                  <p className="text-xs text-on-surface-variant font-mono mt-0.5">${item.price.toFixed(2)}</p>
                  <p className="text-[10px] text-on-surface-variant/70 mt-1 flex items-center gap-1 font-mono">
                    <Clock className="w-2.5 h-2.5" /> Prep Time: {item.prepTime} min
                  </p>
                </div>

                <button 
                  onClick={() => addToCart(item)}
                  className="w-full py-2 bg-surface-container-highest border border-outline-variant/40 hover:bg-primary hover:text-on-primary text-white rounded-lg text-xs font-semibold font-mono active:scale-95 transition-all text-center flex items-center justify-center gap-1 mt-auto"
                >
                  <Icons.Plus className="w-3.5 h-3.5" /> Add to Order
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* RIGHT COLUMN: Active Orders Stream Flow – spans 5 cols */}
        <div className="lg:col-span-5 space-y-6">
          <div className="bg-surface-container p-4 rounded-2xl border border-outline-variant/20">
            <h3 className="font-bold text-white text-sm font-mono tracking-widest uppercase flex items-center gap-2">
              <UtensilsCrossed className="text-primary w-4 h-4" />
              Live Orders Pipeline
            </h3>
          </div>

          <div className="space-y-4 max-h-[500px] overflow-y-auto pr-2" id="orders-stream-list">
            {displayedOrders.length === 0 ? (
              <div className="py-20 text-center text-on-surface-variant italic border border-dashed border-outline-variant/30 rounded-2xl">
                <Icons.Inbox className="w-8 h-8 mx-auto mb-2 text-on-surface-variant/50" />
                No custom orders currently in this category.
              </div>
            ) : (
              displayedOrders.map(order => (
                <div 
                  key={order.id} 
                  className={`bg-surface-container/60 border p-4 rounded-2xl space-y-3 transition-all hover:border-primary/30 relative ${
                    order.status === 'Pending' 
                      ? 'border-outline-variant/40' 
                      : order.status === 'In Prep' 
                      ? 'border-secondary-container/30' 
                      : 'border-primary/30'
                  }`}
                  id={`order-card-pipeline-${order.id}`}
                >
                  <div className="flex justify-between items-start">
                    <div>
                      <div className="text-[10px] text-on-surface-variant font-mono uppercase tracking-widest">Order #{order.id}</div>
                      <div className="font-bold text-primary hover:underline cursor-pointer">{order.user}</div>
                    </div>
                    <div className="text-right">
                      <div className="text-[10px] text-on-surface-variant font-mono">{order.time}</div>
                      <span className={`inline-block text-[8px] font-bold px-1.5 py-0.5 rounded uppercase mt-1 ${
                        order.type === 'Pickup' 
                          ? 'bg-surface-container-highest text-white' 
                          : 'bg-primary-container/20 text-primary'
                      }`}>
                        {order.type}
                      </span>
                    </div>
                  </div>

                  {/* Items Summary Details list */}
                  <div className="bg-surface-container px-3 py-2 rounded-xl text-xs text-on-surface-variant border-l-2 border-outline-variant font-mono space-y-1">
                    {order.itemsList.map((it, idx) => (
                      <div key={idx} className="flex justify-between">
                        <span>{it.quantity}x {it.name}</span>
                        <span>${(it.price * it.quantity).toFixed(2)}</span>
                      </div>
                    ))}
                    <div className="border-t border-outline-variant/20 pt-1 mt-1 font-bold text-white flex justify-between">
                      <span>Total</span>
                      <span>${order.totalPrice.toFixed(2)}</span>
                    </div>
                  </div>

                  {/* Interactive Status & action trigger inside orders list */}
                  <div className="flex items-center gap-3">
                    {order.status === 'Pending' ? (
                      <button 
                        onClick={() => onSendToKitchen(order.id)}
                        className="w-full py-2 bg-primary text-on-primary font-bold text-xs rounded-xl active:scale-95 transition-all flex items-center justify-center gap-2 hover:brightness-110 shadow-sm"
                        id={`btn-send-kitchen-${order.id}`}
                      >
                        <Send className="w-3.5 h-3.5" />
                        SEND TO KITCHEN
                      </button>
                    ) : order.status === 'In Prep' ? (
                      <div className="w-full flex flex-col gap-1.5">
                        <div className="flex justify-between text-[10px] font-mono">
                          <span className="text-secondary flex items-center gap-1">
                            <Loader2 className="w-3 h-3 animate-spin" />
                            PREPARING IN KITCHEN...
                          </span>
                          <span className="text-secondary">{Math.floor(order.progress)}%</span>
                        </div>
                        <div className="h-1.5 w-full bg-surface-container rounded-full overflow-hidden">
                          <div 
                            className="h-full bg-secondary-container rounded-full transition-all duration-500" 
                            style={{ width: `${order.progress}%` }}
                          ></div>
                        </div>
                      </div>
                    ) : (
                      <div className="w-full flex items-center justify-between gap-2">
                        <div className="text-primary text-xs flex items-center gap-1.5 font-bold font-mono">
                          <CheckCircle className="w-4 h-4 text-primary" /> READY FOR COLLECT
                        </div>
                        <button 
                          onClick={() => onClearOrder(order.id)}
                          className="px-3 py-1.5 bg-primary/15 text-primary hover:bg-primary hover:text-on-primary transition-all text-xs font-bold rounded-lg font-mono flex items-center gap-1"
                        >
                          Collect
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

      </div>

      {/* FLOATING ACTION BASKET DOCK WIDGET AT BOTTOM */}
      {totalCartCount > 0 && (
        <button 
          onClick={() => setIsCartOpen(true)}
          className="fixed bottom-24 right-6 w-14 h-14 bg-primary text-on-primary rounded-full shadow-2xl flex items-center justify-center active:scale-90 transition-all z-40 hover:brightness-110 animate-bounce"
          id="btn-floating-cart-toggler"
          title="Open Cart checkout summary"
        >
          <ShoppingBasket className="w-6 h-6 text-on-primary" />
          <span className="absolute -top-1.5 -right-1.5 bg-secondary-container border border-neutral-800 text-white text-[10.5px] w-6 h-6 flex items-center justify-center rounded-full font-extrabold shadow-md">
            {totalCartCount}
          </span>
        </button>
      )}

      {/* FLOATING SLIDE-UP DOCK / CART MODAL SUMMARY */}
      {isCartOpen && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-xs z-50 flex items-end justify-center animate-slideUp">
          <div className="bg-surface-container border border-outline-variant/60 rounded-t-3xl max-w-xl w-full p-6 space-y-4 shadow-2xl max-h-[90%] overflow-y-auto">
            
            {/* Modal Header */}
            <div className="flex justify-between items-center mb-1">
              <h3 className="text-xl font-bold text-white flex items-center gap-2">
                <ShoppingBag className="text-primary w-5 h-5 animate-pulse" />
                Gamer Fuel Checkout Summary
              </h3>
              <button 
                onClick={() => setIsCartOpen(false)}
                className="text-on-surface-variant hover:text-white p-1 rounded-full hover:bg-surface-container-high transition-colors"
                id="btn-cart-close"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Cart item catalog list */}
            {cart.length === 0 ? (
              <div className="py-12 text-center text-on-surface-variant italic font-mono">
                Your basket is completely empty. Add some gaming fuel!
              </div>
            ) : (
              <div className="space-y-4">
                <div className="max-h-40 overflow-y-auto space-y-2 pr-1 border-b border-outline-variant/20 pb-4">
                  {cart.map(c => (
                    <div key={c.item.id} className="flex justify-between items-center bg-surface p-3 rounded-xl border border-outline-variant/10">
                      <div className="flex items-center gap-2">
                        <SafeIcon name={c.item.icon} className="w-4 h-4 text-primary" />
                        <span className="text-sm font-bold text-white font-sans">{c.item.name}</span>
                      </div>
                      
                      {/* Quantity Controls */}
                      <div className="flex items-center gap-3">
                        <div className="flex items-center gap-1.5 bg-surface-container px-2 py-1 rounded-lg border border-outline-variant/30">
                          <button 
                            onClick={() => updateQuantity(c.item.id, -1)}
                            className="text-on-surface-variant hover:text-white font-bold px-1"
                          >
                            -
                          </button>
                          <span className="text-xs font-mono font-bold text-white w-4 text-center">{c.quantity}</span>
                          <button 
                            onClick={() => updateQuantity(c.item.id, 1)}
                            className="text-on-surface-variant hover:text-white font-bold px-1"
                          >
                            +
                          </button>
                        </div>
                        
                        <span className="text-sm font-mono text-white text-right w-16">${(c.item.price * c.quantity).toFixed(2)}</span>
                        <button 
                          onClick={() => removeFromCart(c.item.id)}
                          className="text-red-400 hover:text-red-500 hover:bg-red-500/10 p-1 rounded-lg"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>

                <form onSubmit={handleSubmitOrder} className="space-y-4 pt-1">
                  
                  {/* Select billing gamer and Bind station */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    {/* Choose Gamer */}
                    <div className="space-y-1">
                      <label className="text-xs font-mono uppercase tracking-wider text-on-surface-variant flex items-center gap-1">
                        Charge Account
                      </label>
                      <select 
                        required
                        value={selectedUser}
                        onChange={(e) => {
                          const val = e.target.value;
                          setSelectedUser(val);
                          // Try auto-docking to gamer's station if occupied!
                          const matchingStation = stations.find(s => s.currentUser === val && s.status === 'Occupied');
                          if (matchingStation) {
                            setSelectedStation(matchingStation.id);
                          }
                        }}
                        className="w-full bg-surface border border-outline-variant/30 rounded-xl px-3 py-2.5 text-sm text-white focus:outline-none focus:border-primary font-sans"
                        id="select-gamer-billing"
                      >
                        <option value="">Select account/Walk-in</option>
                        {customers.map(c => (
                          <option key={c.id} value={c.username}>
                            {c.name} (@{c.username})
                          </option>
                        ))}
                      </select>
                    </div>

                    {/* Bind Station Console */}
                    <div className="space-y-1">
                      <label className="text-xs font-mono uppercase tracking-wider text-on-surface-variant">
                        Route to Station
                      </label>
                      <select 
                        value={selectedStation || ''}
                        onChange={(e) => setSelectedStation(e.target.value ? Number(e.target.value) : undefined)}
                        className="w-full bg-surface border border-outline-variant/30 rounded-xl px-3 py-2.5 text-sm text-white focus:outline-none focus:border-primary font-sans"
                        id="select-station-routing"
                      >
                        <option value="">No Station (Pickup / Walk-in)</option>
                        {stations.map(s => (
                          <option key={s.id} value={s.id} disabled={s.status !== 'Occupied'}>
                            {s.name} {s.status === 'Occupied' ? `(${s.currentUser})` : '(Free)'}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  {/* Delivery Type & Total */}
                  <div className="flex justify-between items-center bg-surface p-3 rounded-xl border border-outline-variant/20">
                    <div className="flex gap-2">
                      <button 
                        type="button"
                        onClick={() => setOrderType('Pickup')}
                        className={`px-3 py-1 text-xs font-bold rounded-lg font-mono tracking-wider ${
                          orderType === 'Pickup' ? 'bg-primary text-on-primary' : 'bg-surface-container text-on-surface-variant'
                        }`}
                      >
                        Pickup
                      </button>
                      <button 
                        type="button"
                        onClick={() => setOrderType('Delivery')}
                        className={`px-3 py-1 text-xs font-bold rounded-lg font-mono tracking-wider ${
                          orderType === 'Delivery' ? 'bg-primary text-on-primary' : 'bg-surface-container text-on-surface-variant'
                        }`}
                      >
                        Deliver to Station
                      </button>
                    </div>

                    <div className="text-right">
                      <div className="text-[10px] font-mono text-on-surface-variant uppercase tracking-widest">Grand Total</div>
                      <div className="text-2xl font-extrabold text-primary font-mono">${cartTotal.toFixed(2)}</div>
                    </div>
                  </div>

                  {/* Confirm Order checkout button */}
                  <button 
                    type="submit"
                    className="w-full py-3.5 bg-primary hover:brightness-110 text-on-primary font-bold rounded-xl active:scale-95 transition-all text-sm tracking-wider font-sans glow-green text-center flex items-center justify-center gap-2"
                    id="btn-confirm-checkout"
                  >
                    <Icons.Check className="w-5 h-5 text-on-primary inline-block" />
                    CONFIRM &amp; DISPATCH TO KITCHEN
                  </button>

                </form>
              </div>
            )}

          </div>
        </div>
      )}
    </div>
  );
}
