import React from 'react';
import { Station, Order, Gamer } from '../types';
import { Users, ShoppingCart, DollarSign, Clock, LayoutGrid, Terminal } from 'lucide-react';

interface DashboardViewProps {
  stations: Station[];
  orders: Order[];
  customers: Gamer[];
}

export default function DashboardView({ stations, orders, customers }: DashboardViewProps) {
  // Compute numbers dynamically based on application State
  const activeStations = stations.filter(s => s.status === 'Occupied').length;
  const totalStations = stations.length;
  const maintenanceStations = stations.filter(s => s.status === 'Maintenance').length;
  
  // Base values from screenshot + additions from session actions
  const totalClientsToday = 128 + (activeStations * 2);
  const activeOrdersCount = orders.filter(o => o.status === 'Pending' || o.status === 'In Prep').length;
  
  // Calculate revenue dynamically
  const completedOrdersRevenue = orders
    .filter(o => o.status === 'Completed')
    .reduce((sum, o) => sum + o.totalPrice, 0);
  const totalRevenue = 1452.50 + completedOrdersRevenue;

  // Chart data height values
  const chartBars = [
    { label: '10 AM', height: '20%' },
    { label: '11 AM', height: '40%' },
    { label: '12 PM', height: '30%' },
    { label: '1 PM', height: '60%' },
    { label: '2 PM', height: '80%' },
    { label: '3 PM', height: '95%', isPeak: true },
    { label: '4 PM', height: '90%' },
    { label: '5 PM', height: '70%' },
    { label: '6 PM', height: '50%' },
    { label: '7 PM', height: '45%' },
  ];

  return (
    <div className="space-y-6" id="dashboard-container">
      {/* Dynamic Header */}
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-3xl font-extrabold tracking-tight text-white font-headline-lg">Dashboard</h2>
          <p className="text-sm text-on-surface-variant">Live metrics of your cyber sports center</p>
        </div>
        <div className="text-xs bg-surface-container/60 px-3 py-1.5 rounded-full border border-outline-variant/40 font-mono flex items-center gap-1.5 animate-pulse-green">
          <span className="w-2 h-2 rounded-full bg-primary inline-block"></span>
          Live Updates
        </div>
      </div>

      {/* Stats Cards Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Active Stations */}
        <div className="bg-surface-container p-5 rounded-2xl border border-outline-variant/30 glow-green-sm hover:border-primary/40 transition-all duration-300">
          <div className="flex justify-between items-start mb-2">
            <span className="text-on-surface-variant font-mono text-[10px] uppercase tracking-wider">Active Stations</span>
            <span className="text-primary font-mono text-xs">{activeStations} Running</span>
          </div>
          <div className="text-4xl font-extrabold text-primary font-display-lg" id="active-stations-display">
            {activeStations}/{totalStations}
          </div>
          <div className="mt-3 h-1 w-full bg-surface-container-highest rounded-full overflow-hidden">
            <div 
              className="h-full bg-primary rounded-full transition-all duration-500 glow-green" 
              style={{ width: `${(activeStations / totalStations) * 100}%` }}
            ></div>
          </div>
        </div>

        {/* Today's Orders */}
        <div className="bg-surface-container p-5 rounded-2xl border border-outline-variant/30 hover:border-secondary/40 transition-all duration-300">
          <div className="flex justify-between items-start mb-2">
            <span className="text-on-surface-variant font-mono text-[10px] uppercase tracking-wider">Active Orders</span>
            <span className="text-secondary font-mono text-xs">Real-time</span>
          </div>
          <div className="text-4xl font-extrabold text-white font-display-lg">
            {activeOrdersCount}
          </div>
          <div className="text-[12px] text-primary mt-1.5 font-sans">
            +12% from yesterday
          </div>
        </div>

        {/* Daily Revenue */}
        <div className="bg-surface-container p-5 rounded-2xl border border-outline-variant/30 hover:border-primary/40 transition-all duration-300">
          <div className="flex justify-between items-start mb-2">
            <span className="text-on-surface-variant font-mono text-[10px] uppercase tracking-wider">Revenue (Daily)</span>
            <span className="text-primary font-mono text-xs">On track</span>
          </div>
          <div className="text-4xl font-extrabold text-white font-display-lg">
            ${totalRevenue.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </div>
          <div className="text-[12px] text-on-surface-variant mt-1.5 font-mono">
            Target: $2,000.00
          </div>
        </div>

        {/* Avg Session Time */}
        <div className="bg-surface-container p-5 rounded-2xl border border-outline-variant/30 hover:border-slate-500/40 transition-all duration-300">
          <div className="flex justify-between items-start mb-2">
            <span className="text-on-surface-variant font-mono text-[10px] uppercase tracking-wider">Avg Time</span>
            <Clock className="w-4 h-4 text-tertiary-container" />
          </div>
          <div className="text-4xl font-extrabold text-white font-display-lg">
            2.4h
          </div>
          <div className="text-[12px] text-on-surface-variant mt-1.5">
            Per active user session
          </div>
        </div>
      </div>

      {/* Interactive Console Capacity & S01-S10 Grid visualization */}
      <div className="glass-panel rounded-2xl p-6 border border-outline-variant/30">
        <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
          <Terminal className="text-primary w-5 h-5" />
          Console Station Live Capacity
        </h3>
        <div className="flex flex-col gap-3">
          <div className="flex justify-between text-xs font-mono">
            <span className="text-on-surface-variant tracking-wider uppercase">Station Utilization</span>
            <span className="text-primary font-semibold">{activeStations}/{totalStations} Stations Occupied</span>
          </div>
          <div className="w-full h-3.5 bg-surface-container-highest rounded-full overflow-hidden">
            <div 
              className="h-full bg-primary glow-green transition-all duration-700 ease-in-out" 
              style={{ width: `${(activeStations / totalStations) * 100}%` }}
            ></div>
          </div>
          
          {/* S01-S10 Mini Box Grid */}
          <div className="grid grid-cols-5 md:grid-cols-10 gap-2 mt-4">
            {stations.map(station => {
              const numStr = String(station.id).padStart(2, '0');
              let statusClasses = "border-outline-variant/30 opacity-40 hover:opacity-75 text-on-surface bg-surface-container";
              
              if (station.status === 'Occupied') {
                statusClasses = "bg-primary/20 border-primary text-primary glow-green-sm active:scale-95";
              } else if (station.status === 'Maintenance') {
                statusClasses = "bg-error-container/20 border-error/40 text-error opacity-70 active:scale-95";
              }
              
              return (
                <div 
                  key={station.id} 
                  className={`h-11 border rounded transition-all duration-300 flex flex-col items-center justify-center cursor-default ${statusClasses}`}
                  title={`${station.name} (${station.status})`}
                  id={`live-grid-chip-s${station.id}`}
                >
                  <span className="text-[10px] font-bold font-mono">S{numStr}</span>
                  <span className="text-[8px] font-mono tracking-tighter scale-90">
                    {station.status === 'Occupied' ? 'LIVE' : station.status === 'Maintenance' ? 'OFF' : 'FREE'}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Hourly Occupancy Trend Chart */}
      <div className="bg-surface-container p-6 rounded-2xl border border-outline-variant/30">
        <div className="flex justify-between items-center mb-6">
          <h3 className="text-lg font-bold text-white flex items-center gap-2">
            <LayoutGrid className="text-primary w-5 h-5" />
            Hourly Occupancy Trend
          </h3>
          <span className="text-xs text-on-surface-variant font-mono">Based on average load</span>
        </div>
        
        {/* Custom CSS Bar Chart */}
        <div className="relative h-48 flex items-end justify-between gap-1.5 md:gap-3 px-2 md:px-6 border-b border-l border-outline-variant/30 pt-4 pb-0.5">
          {chartBars.map((bar, idx) => (
            <div key={idx} className="flex-1 flex flex-col justify-end items-center h-full group">
              {/* Tooltip on hover */}
              <div className="absolute opacity-0 group-hover:opacity-100 mb-2 transition-opacity bg-surface-container-highest border border-outline-variant/60 text-[10px] text-white px-1.5 py-0.5 rounded pointer-events-none transform -translate-y-12">
                {idx + 2} Station Loads
              </div>
              
              {/* Bar itself */}
              <div 
                className={`w-full rounded-t transition-all duration-500 ease-out-back ${
                  bar.isPeak 
                    ? 'bg-primary/90 glow-green' 
                    : 'bg-primary/40 group-hover:bg-primary/70'
                }`}
                style={{ height: bar.height }}
              ></div>
            </div>
          ))}
        </div>
        
        {/* Hour designations */}
        <div className="flex justify-between mt-3 text-[9px] md:text-[10px] text-on-surface-variant uppercase tracking-widest px-2 md:px-6 font-mono">
          <span>10 AM</span>
          <span>1 PM</span>
          <span>4 PM</span>
          <span>7 PM</span>
        </div>
      </div>
    </div>
  );
}
