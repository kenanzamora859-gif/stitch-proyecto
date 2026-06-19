import React, { useState, useEffect, useRef } from 'react';
import { Station, Gamer, Order, OrderItem, MenuItem } from './types';
import { 
  INITIAL_STATIONS, 
  INITIAL_CUSTOMERS, 
  INITIAL_ORDERS, 
  MENU_ITEMS 
} from './data';
import DashboardView from './components/DashboardView';
import ConsolesView from './components/ConsolesView';
import CustomersView from './components/CustomersView';
import OrdersView from './components/OrdersView';
import KitchenView from './components/KitchenView';
import { 
  Terminal, 
  Users, 
  ShoppingCart, 
  MonitorPlay, 
  ChefHat, 
  Cpu, 
  Settings, 
  Bell, 
  LogOut, 
  Play, 
  User, 
  Volume2, 
  Info,
  Layers,
  Sparkles,
  Gamepad2,
  Bookmark,
  X
} from 'lucide-react';

export default function App() {
  // Navigation & Role states
  const [currentTab, setCurrentTab] = useState<'dashboard' | 'consoles' | 'customers' | 'orders' | 'kitchen'>('dashboard');
  const [perspectiveMode, setPerspectiveMode] = useState<'operator' | 'player'>('operator');
  const [selectedRigPlayerId, setSelectedRigPlayerId] = useState<number>(3); // S03 default for player view

  // Core global collections
  const [stations, setStations] = useState<Station[]>([]);
  const [customers, setCustomers] = useState<Gamer[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [notificationMsg, setNotificationMsg] = useState<string | null>(null);

  // Audio helper trigger
  const playAlertSound = (url: string = "https://assets.mixkit.co/active_storage/sfx/2869/2869-preview.mp3") => {
    try {
      const sfx = new Audio(url);
      sfx.volume = 0.45;
      sfx.play();
    } catch (e) {
      console.log("SFX play block by user gesture", e);
    }
  };

  // 1. Initial State mount & localStorage load
  useEffect(() => {
    const savedStations = localStorage.getItem('gamerhq_stations');
    const savedCustomers = localStorage.getItem('gamerhq_customers');
    const savedOrders = localStorage.getItem('gamerhq_orders');

    if (savedStations) {
      setStations(JSON.parse(savedStations));
    } else {
      setStations(INITIAL_STATIONS);
    }

    if (savedCustomers) {
      setCustomers(JSON.parse(savedCustomers));
    } else {
      setCustomers(INITIAL_CUSTOMERS);
    }

    if (savedOrders) {
      setOrders(JSON.parse(savedOrders));
    } else {
      setOrders(INITIAL_ORDERS);
    }
  }, []);

  // 2. Synchronize localStorage on state mutation
  useEffect(() => {
    if (stations.length > 0) {
      localStorage.setItem('gamerhq_stations', JSON.stringify(stations));
    }
  }, [stations]);

  useEffect(() => {
    if (customers.length > 0) {
      localStorage.setItem('gamerhq_customers', JSON.stringify(customers));
    }
  }, [customers]);

  useEffect(() => {
    if (orders.length > 0) {
      localStorage.setItem('gamerhq_orders', JSON.stringify(orders));
    }
  }, [orders]);

  // 3. One second clock simulation interval
  useEffect(() => {
    const timer = setInterval(() => {
      // Tick stations remaining times
      setStations(prevStations => {
        let changed = false;
        const updated = prevStations.map(stat => {
          if (stat.status === 'Occupied' && stat.remainingTime > 0) {
            changed = true;
            const newTime = stat.remainingTime - 1;
            
            // Played expired alarm sfx
            if (newTime === 0) {
              setNotificationMsg(`🚨 System Session finished on ${stat.name}!`);
              playAlertSound();
            }
            return { ...stat, remainingTime: newTime };
          }
          return stat;
        });
        return changed ? updated : prevStations;
      });

      // Simulates prep processes in the Kitchen (for orders labeled "In Prep")
      setOrders(prevOrders => {
        let changed = false;
        const updated = prevOrders.map(order => {
          if (order.status === 'In Prep' && order.progress < 100) {
            changed = true;
            const step = 100 / (60 * 0.25); // Scaling simulation speed so items finish in ~15 seconds to look alive
            const nextProgress = Math.min(100, order.progress + step);
            
            if (nextProgress === 100) {
              playAlertSound("https://assets.mixkit.co/active_storage/sfx/1435/1435-preview.mp3"); // distinct ring for cook done
              setNotificationMsg(`🍳 @${order.user}'s ${order.itemsSummary} is ready for pickup!`);
            }
            return { ...order, progress: nextProgress };
          }
          return order;
        });
        return changed ? updated : prevOrders;
      });

    }, 1000);

    return () => clearInterval(timer);
  }, []);

  // Action methods:
  
  // A. Trigger start controller on station Rig S01-S10
  const handleStartStation = (stationId: number, seconds: number, username: string) => {
    setStations(prev => prev.map(s => {
      if (s.id === stationId) {
        return {
          ...s,
          status: 'Occupied',
          remainingTime: seconds,
          initialTime: seconds,
          currentUser: username || 'Walk-in Gamer'
        };
      }
      return s;
    }));
    playAlertSound();
    setNotificationMsg(`🎮 Station ${stationId} booted for @${username}`);
  };

  // B. Shutdown countdown session on Rig
  const handleStopStation = (stationId: number) => {
    setStations(prev => prev.map(s => {
      if (s.id === stationId) {
        return {
          ...s,
          status: 'Available',
          remainingTime: 0,
          initialTime: 0,
          currentUser: null
        };
      }
      return s;
    }));
    playAlertSound("https://assets.mixkit.co/active_storage/sfx/2568/2568-preview.mp3");
  };

  // C. Save new custom Gamer profile
  const handleAddCustomer = (newGamer: Omit<Gamer, 'id'>) => {
    const fresh: Gamer = {
      id: String(Date.now()),
      ...newGamer
    };
    setCustomers(prev => [...prev, fresh]);
    setNotificationMsg(`👤 Gamer @${newGamer.username} registered with LVL ${newGamer.level}!`);
  };

  // D. Alter Gamer statuses
  const handleToggleCustomerStatus = (id: string) => {
    setCustomers(prev => prev.map(c => {
      if (c.id === id) {
        const nextStatus = c.status === 'Active' ? 'Inactive' : 'Active';
        return { ...c, status: nextStatus };
      }
      return c;
    }));
  };

  // E. Checkout POS Food items order
  const handlePlaceOrder = (items: OrderItem[], user: string, type: 'Pickup' | 'Delivery', stationId?: number) => {
    const summaryStr = items.map(i => `${i.quantity}x ${i.name}`).join(', ');
    const grandPrice = items.reduce((sum, i) => sum + (i.price * i.quantity), 0);
    
    const now = new Date();
    const formattedTime = `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;

    const newOrder: Order = {
      id: String(Math.floor(100 + Math.random() * 900)),
      user,
      itemsSummary: summaryStr,
      itemsList: items,
      status: 'Pending',
      type,
      time: formattedTime,
      timestamp: Date.now(),
      totalPrice: grandPrice,
      progress: 0,
      stationId
    };

    setOrders(prev => [newOrder, ...prev]);
    playAlertSound();
    setNotificationMsg(`🛍️ Order #${newOrder.id} dispatched for @${user}!`);
  };

  // F. Move order from Pending queue to "In Prep" (Cook queue)
  const handleSendToKitchen = (orderId: string) => {
    setOrders(prev => prev.map(o => {
      if (o.id === orderId) {
        return { ...o, status: 'In Prep', progress: 5 };
      }
      return o;
    }));
    playAlertSound();
  };

  // G. Advance order to completed
  const handleCompleteOrder = (orderId: string) => {
    setOrders(prev => prev.map(o => {
      if (o.id === orderId) {
        return { ...o, status: 'Completed', progress: 100 };
      }
      return o;
    }));
  };

  // H. Pick-up / clear order from list
  const handleClearOrder = (orderId: string) => {
    setOrders(prev => prev.filter(o => o.id !== orderId));
  };

  // Auto-clear notification toast banner after 4 seconds
  useEffect(() => {
    if (notificationMsg) {
      const bannerTimer = setTimeout(() => {
        setNotificationMsg(null);
      }, 4000);
      return () => clearTimeout(bannerTimer);
    }
  }, [notificationMsg]);

  // Client Station Specific selection values
  const activeClientPlayerStation = stations.find(s => s.id === selectedRigPlayerId);
  const matchedGamerProfile = activeClientPlayerStation ? customers.find(c => c.username === activeClientPlayerStation.currentUser) : null;

  return (
    <div className="min-h-screen text-on-surface bg-surface flex flex-col md:pl-64">
      
      {/* 1. TOP HEADER APP BAR */}
      <header className="fixed top-0 left-0 right-0 h-16 bg-surface/85 backdrop-blur-xl border-b border-outline-variant/30 px-6 flex items-center justify-between z-40 md:pl-70">
        <div className="flex items-center gap-3">
          <Terminal className="text-primary w-6 h-6 animate-pulse" />
          <h1 className="font-extrabold text-lg text-primary tracking-tight font-sans">
            GamerHQ Control <span className="text-white/40 text-xs font-normal">Command Center</span>
          </h1>
        </div>

        {/* PERSPECTIVE SWITCHER CAPSEL */}
        <div className="flex items-center gap-4">
          <div className="bg-surface-container-low p-1 rounded-xl border border-outline-variant/30 flex gap-0.5 shadow-inner">
            <button 
              onClick={() => setPerspectiveMode('operator')}
              className={`text-[10px] uppercase font-bold tracking-wider px-2.5 py-1.5 rounded-lg transition-all ${
                perspectiveMode === 'operator' 
                  ? 'bg-primary text-on-primary font-extrabold glow-green-sm' 
                  : 'text-on-surface-variant hover:text-white'
              }`}
              title="Switch to Management Operator console view"
            >
              💻 Operator Console
            </button>
            <button 
              onClick={() => setPerspectiveMode('player')}
              className={`text-[10px] uppercase font-bold tracking-wider px-2.5 py-1.5 rounded-lg transition-all ${
                perspectiveMode === 'player' 
                  ? 'bg-primary text-on-primary font-extrabold glow-green-sm' 
                  : 'text-on-surface-variant hover:text-white'
              }`}
              title="Switch to Client Station rig view"
            >
              🎮 Client rig View
            </button>
          </div>

          {/* Quick status dots */}
          <button 
            type="button" 
            onClick={() => {
              playAlertSound();
              setNotificationMsg("🔔 System Connection check: Status optimal.");
            }}
            className="w-9 h-9 items-center justify-center rounded-full bg-surface-container hover:bg-surface-container-highest transition-colors flex text-on-surface-variant relative active:scale-90"
          >
            <Bell className="w-4 h-4 text-on-surface-variant" />
            <span className="absolute top-2 right-2 w-2 h-2 bg-primary rounded-full animate-pulse"></span>
          </button>
        </div>
      </header>

      {/* 2. DESKTOP SYSTEM SIDEBAR PANEL (Spans left side) */}
      <aside className="hidden md:flex flex-col w-64 fixed left-0 top-0 bottom-0 pt-20 p-4 bg-surface-container-low/75 border-r border-outline-variant/20 z-30 justify-between">
        <div className="space-y-6">
          
          {/* Admin Profiler overview */}
          <div className="p-4 bg-surface-container rounded-2xl border border-outline-variant/30 flex items-center gap-3 shadow-inner">
            <img 
              className="w-10 h-10 rounded-full bg-surface-container-highest object-cover" 
              src="https://lh3.googleusercontent.com/aida-public/AB6AXuD-UZBEog2psRcay9LpeE9Aou588-WyxFq9hySrb640q3H_ONuiqpyXtLlldfxg_jpIo8QnxhOIKoDVKvBVpSCWhNRGCPlnK4GMgLzgasXiazHQGhXPkVD-fZ6-nQlOG64kUxiEFGMX-F418I6Ta0bjk5w084-qXYrLilvVEtdwdEDyYu-uaAro-px9ta1e22kF18Ae8sly0d-WkGeeMu8e92pXTFGlkQ-2mNNH5DaJm7ZrBUywZX_DRf8udpXcewgGMjagTpu2Mlo" 
              alt="Center Admin Profile"
            />
            <div>
              <p className="text-xs font-extrabold text-white">VGC-01</p>
              <span className="text-[10px] text-primary bg-primary/10 border border-primary/20 px-1.5 py-0.5 rounded font-mono font-bold uppercase tracking-widest scale-90 inline-block mt-0.5">Admin</span>
            </div>
          </div>

          {/* Nav buttons for Operator perspective */}
          {perspectiveMode === 'operator' ? (
            <div className="flex flex-col gap-1.5" id="operator-nav-side">
              <button 
                onClick={() => setCurrentTab('dashboard')}
                className={`flex items-center gap-3.5 px-4 py-3 text-sm rounded-xl transition-all ${
                  currentTab === 'dashboard' 
                    ? 'bg-primary text-on-primary font-bold shadow glow-green' 
                    : 'text-on-surface-variant hover:bg-surface-variant/30 hover:text-white'
                }`}
              >
                <Cpu className="w-5 h-5" />
                Dashboard Metrics
              </button>

              <button 
                onClick={() => setCurrentTab('consoles')}
                className={`flex items-center gap-3.5 px-4 py-3 text-sm rounded-xl transition-all ${
                  currentTab === 'consoles' 
                    ? 'bg-primary text-on-primary font-bold shadow glow-green' 
                    : 'text-on-surface-variant hover:bg-surface-variant/30 hover:text-white'
                }`}
              >
                <MonitorPlay className="w-5 h-5" />
                Consoles rigs
              </button>

              <button 
                onClick={() => setCurrentTab('customers')}
                className={`flex items-center gap-3.5 px-4 py-3 text-sm rounded-xl transition-all ${
                  currentTab === 'customers' 
                    ? 'bg-primary text-on-primary font-bold shadow glow-green' 
                    : 'text-on-surface-variant hover:bg-surface-variant/30 hover:text-white'
                }`}
              >
                <Users className="w-5 h-5" />
                Gamers Management
              </button>

              <button 
                onClick={() => setCurrentTab('orders')}
                className={`flex items-center gap-3.5 px-4 py-3 text-sm rounded-xl transition-all ${
                  currentTab === 'orders' 
                    ? 'bg-primary text-on-primary font-bold shadow glow-green' 
                    : 'text-on-surface-variant hover:bg-surface-variant/30 hover:text-white'
                }`}
              >
                <ShoppingCart className="w-5 h-5" />
                POS Shop &amp; Orders
              </button>

              <button 
                onClick={() => setCurrentTab('kitchen')}
                className={`flex items-center gap-3.5 px-4 py-3 text-sm rounded-xl transition-all ${
                  currentTab === 'kitchen' 
                    ? 'bg-primary text-on-primary font-bold shadow glow-green' 
                    : 'text-on-surface-variant hover:bg-surface-variant/30 hover:text-white'
                }`}
              >
                <ChefHat className="w-5 h-5" />
                Kitchen Monitor
              </button>
            </div>
          ) : (
            // Sidebar buttons for client terminal setup helper
            <div className="space-y-4">
              <div className="text-[10px] font-mono uppercase text-on-surface-variant/70 tracking-widest px-2">
                🎮 Play rig selector
              </div>
              <div className="grid grid-cols-2 gap-2">
                {stations.map(st => (
                  <button 
                    key={st.id}
                    onClick={() => setSelectedRigPlayerId(st.id)}
                    className={`p-2 rounded-xl text-center border text-xs font-mono font-bold transition-all ${
                      selectedRigPlayerId === st.id 
                        ? 'bg-primary text-on-primary border-primary glow-green-sm' 
                        : 'bg-surface-container border-outline-variant/30 text-on-surface-variant hover:text-white'
                    }`}
                  >
                    S{String(st.id).padStart(2, '0')}
                  </button>
                ))}
              </div>
            </div>
          )}

        </div>

        {/* System branding details footer inside sidebar */}
        <div className="p-3 bg-surface-container-lowest rounded-xl border border-outline-variant/10">
          <p className="text-[9px] font-mono text-on-surface-variant uppercase tracking-widest text-center">GamerHQ Console v2.0</p>
        </div>
      </aside>

      {/* 3. MAIN COMPONENT CONTAINER STAGE */}
      <main className="flex-1 pt-24 pb-28 px-4 md:px-8 max-w-7xl mx-auto w-full">
        
        {/* VIEW PERSPECTIVE 1: OPERATOR CONTROL MODE */}
        {perspectiveMode === 'operator' && (
          <div id="operator-perspective-stage">
            {currentTab === 'dashboard' && (
              <DashboardView stations={stations} orders={orders} customers={customers} />
            )}
            {currentTab === 'consoles' && (
              <ConsolesView 
                stations={stations} 
                customers={customers} 
                onStartStation={handleStartStation} 
                onStopStation={handleStopStation} 
              />
            )}
            {currentTab === 'customers' && (
              <CustomersView 
                customers={customers} 
                onAddCustomer={handleAddCustomer} 
                onToggleCustomerStatus={handleToggleCustomerStatus} 
              />
            )}
            {currentTab === 'orders' && (
              <OrdersView 
                menuItems={MENU_ITEMS} 
                orders={orders} 
                customers={customers} 
                stations={stations}
                roleMode="operator"
                onPlaceOrder={handlePlaceOrder}
                onSendToKitchen={handleSendToKitchen}
                onClearOrder={handleClearOrder}
              />
            )}
            {currentTab === 'kitchen' && (
              <KitchenView 
                orders={orders} 
                onCompleteOrder={handleCompleteOrder} 
                onClearOrder={handleClearOrder} 
              />
            )}
          </div>
        )}

        {/* VIEW PERSPECTIVE 2: CLIENT PORTABLE HARDWARE RIG TERMINAL */}
        {perspectiveMode === 'player' && (
          <div id="player-perspective-stage" className="space-y-6">
            
            {/* Rig specs panel details */}
            <div className="bg-surface-container rounded-2xl p-6 border border-outline-variant/30">
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div>
                  <div className="text-[10px] font-mono bg-primary/20 text-primary border border-primary/20 px-2.5 py-1 rounded-md font-bold uppercase tracking-widest w-fit mb-2 animate-pulse-green">
                    Active Station Rig System
                  </div>
                  <h2 className="text-3xl font-extrabold text-white font-sans tracking-tight">
                    {activeClientPlayerStation?.name || `STATION ${selectedRigPlayerId}`}
                  </h2>
                  <p className="text-sm text-on-surface-variant">Client interactive play terminal</p>
                </div>

                {/* Switcher selector rig selector inside mobile */}
                <div className="flex items-center gap-2">
                  <span className="text-xs text-on-surface-variant font-mono">Select Rig:</span>
                  <select 
                    value={selectedRigPlayerId}
                    onChange={(e) => setSelectedRigPlayerId(Number(e.target.value))}
                    className="bg-surface border border-outline-variant/40 rounded-xl px-3 py-1.5 text-xs text-white focus:outline-none focus:border-primary font-mono font-bold"
                  >
                    {stations.map(st => (
                      <option key={st.id} value={st.id}>Station {String(st.id).padStart(2, '0')}</option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Status details segment */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-6 pt-6 border-t border-outline-variant/20">
                {/* Station status */}
                <div className="space-y-1">
                  <span className="text-[10px] font-mono text-on-surface-variant uppercase tracking-widest">Active Player</span>
                  <div className="text-lg font-bold text-white flex items-center gap-1">
                    <User className="text-primary w-5 h-5 inline-block" />
                    {activeClientPlayerStation?.status === 'Occupied' 
                      ? `@${activeClientPlayerStation.currentUser}` 
                      : 'Rig Available (Guest)'}
                  </div>
                  {matchedGamerProfile && (
                    <div className="text-xs text-primary font-mono font-bold animate-pulse-green">
                      Gamer Level: LVL {matchedGamerProfile.level} Active
                    </div>
                  )}
                </div>

                {/* Session countdown timer */}
                <div className="space-y-1">
                  <span className="text-[10px] font-mono text-on-surface-variant uppercase tracking-widest">Session Time Remaining</span>
                  <div className="text-2xl font-black font-mono text-primary">
                    {activeClientPlayerStation?.status === 'Occupied' 
                      ? `${Math.floor(activeClientPlayerStation.remainingTime / 3600)}h ${Math.floor((activeClientPlayerStation.remainingTime % 3600) / 60)}m ${activeClientPlayerStation.remainingTime % 60}s`
                      : 'Unassigned session'}
                  </div>
                  {activeClientPlayerStation?.status === 'Occupied' && (
                    <div className="h-1.5 w-full bg-surface rounded-full overflow-hidden mt-1.5 max-w-xs">
                      <div 
                        className="h-full bg-primary glow-green"
                        style={{ width: `${(activeClientPlayerStation.remainingTime / activeClientPlayerStation.initialTime) * 100}%` }}
                      ></div>
                    </div>
                  )}
                </div>

                {/* Simulation controls for Rig */}
                <div className="space-y-2">
                  <span className="text-[10px] font-mono text-on-surface-variant uppercase tracking-widest block">Quick Terminal command</span>
                  {activeClientPlayerStation?.status === 'Occupied' ? (
                    <button 
                      onClick={() => handleStopStation(selectedRigPlayerId)}
                      className="px-4 py-2 bg-red-950/20 border border-red-500/30 text-red-400 hover:bg-red-500 hover:text-white rounded-xl transition-all text-xs font-bold font-mono active:scale-95 flex items-center gap-1.5"
                    >
                      <LogOut className="w-4 h-4" /> Reset Station
                    </button>
                  ) : (
                    <button 
                      onClick={() => handleStartStation(selectedRigPlayerId, 7200, "Walk-in Gamer")}
                      className="px-4 py-2 bg-primary text-on-primary rounded-xl font-bold transition-all active:scale-95 text-xs flex items-center gap-1.5 glow-green-sm"
                    >
                      <Play className="w-4 h-4 text-on-primary fill-on-primary" /> Start 2h Session
                    </button>
                  )}
                </div>
              </div>
            </div>

            {/* Embed Catalog / Shop directly under player rig terminal */}
            <div className="space-y-3">
              <div className="flex items-center gap-1 bg-surface-container px-4 py-2 rounded-2xl border border-outline-variant/30">
                <Gamepad2 className="text-primary w-5 h-5 animate-pulse-green" />
                <h3 className="text-sm font-bold text-white font-mono uppercase tracking-wider">Order Fuel directly to this PC</h3>
              </div>
              <OrdersView 
                menuItems={MENU_ITEMS} 
                orders={orders} 
                customers={customers} 
                stations={stations}
                roleMode="client"
                onPlaceOrder={(items, user, type) => {
                  // Lock station to current station 
                  handlePlaceOrder(items, user, 'Delivery', selectedRigPlayerId);
                  setCurrentTab('orders'); // Jump to tab
                }}
                onSendToKitchen={handleSendToKitchen}
                onClearOrder={handleClearOrder}
              />
            </div>

          </div>
        )}

      </main>

      {/* 4. NOTIFICATION BANNER TOAST (Gives high-fidelity operational response) */}
      {notificationMsg && (
        <div className="fixed bottom-24 left-4 right-4 md:left-auto md:right-6 md:max-w-md bg-surface-container border border-primary/40 p-4 rounded-xl flex items-start gap-3 shadow-2xl z-50 animate-slideUp animate-fadeOut duration-300">
          <Sparkles className="text-primary w-5 h-5 shrink-0 animate-spin-custom" />
          <div className="flex-1">
            <div className="text-xs font-mono uppercase tracking-wider text-primary font-bold">HQ ALERT SYSTEM</div>
            <p className="text-xs text-white mt-1 font-sans">{notificationMsg}</p>
          </div>
          <button 
            onClick={() => setNotificationMsg(null)}
            className="text-on-surface-variant hover:text-white"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* 5. BOTTOM NAVIGATION HUB (For mobile viewport) */}
      <nav className="fixed bottom-0 left-0 right-0 h-20 bg-surface-container/90 backdrop-blur-2xl border-t border-outline-variant/20 shadow-2xl flex justify-around items-center px-4 z-40 md:hidden">
        {perspectiveMode === 'operator' ? (
          <>
            <button 
              onClick={() => setCurrentTab('dashboard')}
              className={`flex flex-col items-center justify-center transition-all ${
                currentTab === 'dashboard' ? 'text-primary scale-110 font-bold' : 'text-on-surface-variant opacity-75'
              }`}
            >
              <Cpu className="w-5 h-5" />
              <span className="text-[9px] uppercase font-bold tracking-tighter mt-1">Dash</span>
            </button>

            <button 
              onClick={() => setCurrentTab('consoles')}
              className={`flex flex-col items-center justify-center transition-all ${
                currentTab === 'consoles' ? 'text-primary scale-110 font-bold' : 'text-on-surface-variant opacity-75'
              }`}
            >
              <MonitorPlay className="w-5 h-5" />
              <span className="text-[9px] uppercase font-bold tracking-tighter mt-1">Rigs</span>
            </button>

            <button 
              onClick={() => setCurrentTab('customers')}
              className={`flex flex-col items-center justify-center transition-all ${
                currentTab === 'customers' ? 'text-primary scale-110 font-bold' : 'text-on-surface-variant opacity-75'
              }`}
            >
              <Users className="w-5 h-5" />
              <span className="text-[9px] uppercase font-bold tracking-tighter mt-1">Gamers</span>
            </button>

            <button 
              onClick={() => setCurrentTab('orders')}
              className={`flex flex-col items-center justify-center transition-all ${
                currentTab === 'orders' ? 'text-primary scale-110 font-bold' : 'text-on-surface-variant opacity-75'
              }`}
            >
              <ShoppingCart className="w-5 h-5" />
              <span className="text-[9px] uppercase font-bold tracking-tighter mt-1">POS</span>
            </button>

            <button 
              onClick={() => setCurrentTab('kitchen')}
              className={`flex flex-col items-center justify-center transition-all ${
                currentTab === 'kitchen' ? 'text-primary scale-110 font-bold' : 'text-on-surface-variant opacity-75'
              }`}
            >
              <ChefHat className="w-5 h-5" />
              <span className="text-[9px] uppercase font-bold tracking-tighter mt-1">Kit</span>
            </button>
          </>
        ) : (
          <div className="flex w-full justify-around items-center font-mono text-xs">
            <span className="text-on-surface-variant font-bold uppercase tracking-wider">
              🎮 Playing Rig {selectedRigPlayerId} Terminal
            </span>
            <span className="text-primary bg-primary/10 border border-primary/20 px-2.5 py-1 rounded-full font-bold">
              Countdown Live
            </span>
          </div>
        )}
      </nav>

    </div>
  );
}
