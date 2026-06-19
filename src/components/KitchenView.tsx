import React from 'react';
import { Order } from '../types';
import { ChefHat, CheckCircle2, FlameKindling, Loader2, Compass, Check } from 'lucide-react';

interface KitchenViewProps {
  orders: Order[];
  onCompleteOrder: (orderId: string) => void;
  onClearOrder: (orderId: string) => void;
}

export default function KitchenView({ orders, onCompleteOrder, onClearOrder }: KitchenViewProps) {
  // Filter order queues
  const preparingOrders = orders.filter(o => o.status === 'In Prep');
  const completedOrders = orders.filter(o => o.status === 'Completed');

  return (
    <div className="space-y-6" id="kitchen-view-container">
      {/* Header section banner */}
      <div>
        <h2 className="text-3xl font-extrabold tracking-tight text-white font-headline-lg flex items-center gap-2">
          <ChefHat className="text-primary w-8 h-8 animate-bounce-custom" />
          Kitchen Live Monitor
        </h2>
        <p className="text-sm text-on-surface-variant">Real-time status of food prep and snack assembly</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        
        {/* COLUMN 1: Preparing Column */}
        <div className="space-y-4">
          <div className="flex items-center gap-2 pb-2.5 border-b border-secondary-container/30">
            <span className="w-3 h-3 bg-secondary-container rounded-full animate-pulse"></span>
            <FlameKindling className="text-secondary w-5 h-5" />
            <h3 className="text-lg font-bold text-white font-sans">En Preparación / In Cook</h3>
            <span className="ml-auto font-mono text-xs bg-surface-container px-2 py-0.5 rounded border border-outline-variant/30 text-on-surface-variant">
              {preparingOrders.length} Cooking
            </span>
          </div>

          <div className="space-y-4 min-h-[400px] bg-surface-container/20 p-4 rounded-2xl border border-outline-variant/10" id="kitchen-prep-column">
            {preparingOrders.length === 0 ? (
              <div className="py-24 text-center text-on-surface-variant/60 italic font-mono flex flex-col items-center justify-center gap-2">
                <Loader2 className="w-8 h-8 opacity-40 animate-spin text-secondary" />
                <span>Waiting for new orders...</span>
              </div>
            ) : (
              preparingOrders.map(order => (
                <div 
                  key={order.id} 
                  className="bg-surface-container p-4 rounded-2xl border border-secondary-container/20 space-y-3 shadow-md hover:border-secondary transition-all"
                  id={`prep-kitchen-card-${order.id}`}
                >
                  <div className="flex justify-between items-center">
                    <span className="font-bold text-white font-mono text-xs">#{order.id} - @{order.user}</span>
                    <span className="text-xs text-secondary font-mono font-bold">{Math.floor(order.progress)}%</span>
                  </div>

                  <div className="text-sm text-on-surface-variant border-l-2 border-outline-variant pl-3 italic">
                    {order.itemsSummary}
                  </div>

                  <div className="space-y-1 pt-1">
                    <div className="h-2 w-full bg-surface-container-highest rounded-full overflow-hidden">
                      <div 
                        className="h-full bg-secondary-container rounded-full transition-all duration-300 shadow-sm" 
                        style={{ width: `${order.progress}%` }}
                      ></div>
                    </div>
                  </div>

                  {/* Complete Action once reached 100 */}
                  {order.progress >= 100 && (
                    <button 
                      onClick={() => onCompleteOrder(order.id)}
                      className="w-full py-2 bg-secondary text-white rounded-xl text-xs font-bold active:scale-95 transition-all text-center flex items-center justify-center gap-1 glow-blue mt-2"
                    >
                      <Check className="w-3.5 h-3.5" /> MARK AS READY
                    </button>
                  )}
                </div>
              ))
            )}
          </div>
        </div>

        {/* COLUMN 2: Completed Column */}
        <div className="space-y-4">
          <div className="flex items-center gap-2 pb-2.5 border-b border-primary/30">
            <span className="w-3 h-3 bg-primary rounded-full animate-pulse-green"></span>
            <CheckCircle2 className="text-primary w-5 h-5" />
            <h3 className="text-lg font-bold text-white font-sans">Completado / Finished</h3>
            <span className="ml-auto font-mono text-xs bg-surface-container px-2 py-0.5 rounded border border-outline-variant/30 text-on-surface-variant">
              {completedOrders.length} Ready
            </span>
          </div>

          <div className="space-y-4 min-h-[400px] bg-surface-container/20 p-4 rounded-2xl border border-outline-variant/10" id="kitchen-done-column">
            {completedOrders.length === 0 ? (
              <div className="py-24 text-center text-on-surface-variant/60 italic font-mono flex flex-col items-center justify-center gap-2">
                <Compass className="w-8 h-8 opacity-40 text-on-surface-variant/55" />
                <span>No recent completions in the queue.</span>
              </div>
            ) : (
              completedOrders.map(order => (
                <div 
                  key={order.id} 
                  className="bg-surface-container p-4 rounded-2xl border border-primary/20 flex justify-between items-center group hover:border-primary transition-all shadow-md"
                  id={`done-kitchen-card-${order.id}`}
                >
                  <div className="space-y-1">
                    <div className="font-bold text-primary font-mono text-xs">#{order.id} - @{order.user}</div>
                    <div className="text-xs text-on-surface-variant">{order.itemsSummary}</div>
                  </div>

                  <button 
                    onClick={() => onClearOrder(order.id)}
                    className="w-10 h-10 rounded-full bg-primary/10 text-primary flex items-center justify-center transition-all hover:bg-primary hover:text-on-primary border border-primary/20 hover:scale-105 active:scale-95"
                    title="Dismiss / Collect items"
                  >
                    <Check className="w-5 h-5" />
                  </button>
                </div>
              ))
            )}
          </div>
        </div>

      </div>
    </div>
  );
}
