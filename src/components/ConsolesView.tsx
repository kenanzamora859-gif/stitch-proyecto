import React, { useState } from 'react';
import { Station, Gamer } from '../types';
import { Play, Square, AlertCircle, Clock, User, Timer, ShieldAlert, MonitorPlay } from 'lucide-react';

interface ConsolesViewProps {
  stations: Station[];
  customers: Gamer[];
  onStartStation: (stationId: number, seconds: number, username: string) => void;
  onStopStation: (stationId: number) => void;
}

export default function ConsolesView({ stations, customers, onStartStation, onStopStation }: ConsolesViewProps) {
  // Input tracking states keyed by stationId
  const [sessionHours, setSessionHours] = useState<{ [id: number]: string }>({});
  const [sessionMinutes, setSessionMinutes] = useState<{ [id: number]: string }>({});
  const [selectedUsernames, setSelectedUsernames] = useState<{ [id: number]: string }>({});

  const formatTime = (totalSeconds: number) => {
    if (totalSeconds <= 0) return "00:00:00";
    const h = Math.floor(totalSeconds / 3600);
    const m = Math.floor((totalSeconds % 3600) / 60);
    const s = totalSeconds % 60;
    return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
  };

  const handleStart = (id: number) => {
    const h = parseInt(sessionHours[id] || '0') || 0;
    const m = parseInt(sessionMinutes[id] || '0') || 0;
    const username = selectedUsernames[id] || 'Walk-in Gamer';
    
    const totalSeconds = (h * 3600) + (m * 60);
    if (totalSeconds <= 0) return;

    onStartStation(id, totalSeconds, username);

    // Clear inputs for this station
    setSessionHours(prev => ({ ...prev, [id]: '' }));
    setSessionMinutes(prev => ({ ...prev, [id]: '' }));
    setSelectedUsernames(prev => ({ ...prev, [id]: '' }));
  };

  // Preset click helpers for fast start
  const applyPreset = (id: number, hours: number, mins: number) => {
    setSessionHours(prev => ({ ...prev, [id]: String(hours) }));
    setSessionMinutes(prev => ({ ...prev, [id]: String(mins) }));
  };

  const activeOccupied = stations.filter(s => s.status === 'Occupied').length;
  const activeStationsCount = stations.length;

  return (
    <div className="space-y-6" id="consoles-view-container">
      {/* Header occupant bar */}
      <div className="bg-surface-container rounded-2xl p-5 border border-outline-variant/30">
        <div className="flex justify-between items-end mb-3">
          <div>
            <h2 className="text-xl font-bold text-white flex items-center gap-2">
              <MonitorPlay className="text-primary w-5 h-5 animate-pulse-green" />
              Center Occupancy status
            </h2>
            <p className="text-xs text-on-surface-variant">Setup console limits or release systems</p>
          </div>
          <span className="font-mono text-xs text-primary font-bold" id="occupancy-percentage">
            {activeOccupied}/{activeStationsCount} Stations Running
          </span>
        </div>
        <div className="h-3 w-full bg-surface-container-highest rounded-full overflow-hidden">
          <div 
            className="h-full bg-primary transition-all duration-500 glow-green" 
            style={{ width: `${(activeOccupied / activeStationsCount) * 100}%` }}
          ></div>
        </div>
      </div>

      {/* Rigs grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4" id="consoles-rigs-grid">
        {stations.map(station => {
          const isOccupied = station.status === 'Occupied';
          const isMaintenance = station.status === 'Maintenance';
          const isExpired = isOccupied && station.remainingTime <= 0;
          
          return (
            <div 
              key={station.id} 
              className={`station-card bg-surface-container-low p-5 rounded-2xl border transition-all duration-300 flex flex-col gap-4 ${
                isExpired 
                  ? 'timer-alert border-red-500/80' 
                  : isOccupied 
                  ? 'border-primary glow-green-sm' 
                  : isMaintenance
                  ? 'border-error-container/30 opacity-60'
                  : 'border-outline-variant/30 hover:border-primary/40'
              }`}
              id={`console-rig-card-${station.id}`}
            >
              <div className="flex justify-between items-start">
                <div>
                  <h3 className="text-sm font-bold font-mono text-on-surface-variant">{station.name}</h3>
                  <span className={`inline-block text-[9px] px-2 py-0.5 rounded-full border uppercase tracking-wider font-bold mt-1 ${
                    isExpired 
                      ? 'bg-red-500/20 text-red-400 border-red-500/30 font-mono tracking-normal animate-pulse'
                      : isOccupied 
                      ? 'bg-primary/5 text-primary border-primary/30' 
                      : isMaintenance
                      ? 'bg-error-container/10 text-error border-error-container/20'
                      : 'bg-surface-container text-on-surface-variant border-outline-variant/30'
                  }`}>
                    {isExpired ? 'TIME EXPIRED' : station.status}
                  </span>
                </div>

                {/* Clock indicator */}
                <div className={`font-mono text-lg font-bold text-right ${
                  isExpired 
                    ? 'text-red-400' 
                    : isOccupied 
                    ? 'text-primary' 
                    : 'text-on-surface-variant/40'
                }`}>
                  {isOccupied ? formatTime(station.remainingTime) : "00:00:00"}
                  {isOccupied && (
                    <div className="text-[10px] text-on-surface-variant/70 font-sans tracking-tight font-normal">
                      @{station.currentUser}
                    </div>
                  )}
                </div>
              </div>

              {/* Station Body control forms */}
              {isMaintenance ? (
                <div className="flex-1 flex flex-col items-center justify-center py-6 text-center text-error">
                  <ShieldAlert className="w-8 h-8 mb-1 opacity-70" />
                  <span className="text-xs font-mono uppercase tracking-wider">HARDWARE OFFLINE</span>
                  <span className="text-[10px] text-on-surface-variant/70">Scheduled for tech update</span>
                </div>
              ) : isOccupied ? (
                <div className="flex-1 flex flex-col justify-end">
                  <button 
                    onClick={() => onStopStation(station.id)}
                    className="w-full py-2 bg-red-950/20 border border-red-500/30 text-red-400 rounded-xl hover:bg-red-500 hover:text-white transition-all text-xs font-bold font-mono flex items-center justify-center gap-1 mt-4"
                  >
                    <Square className="w-3.5 h-3.5" />
                    END GAME SESSION
                  </button>
                </div>
              ) : (
                <div className="flex-1 space-y-3 flex flex-col justify-end">
                  {/* Select gamer to assign */}
                  <div className="space-y-1">
                    <label className="text-[10px] font-mono uppercase text-on-surface-variant tracking-wider">Gamer Profile</label>
                    <select 
                      value={selectedUsernames[station.id] || ''}
                      onChange={(e) => setSelectedUsernames(prev => ({ ...prev, [station.id]: e.target.value }))}
                      className="w-full bg-surface-container border border-outline-variant/40 rounded-lg p-2 text-xs text-white focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary"
                    >
                      <option value="">Select account/Walk-in</option>
                      {customers
                        .filter(c => !stations.some(s => s.currentUser === c.username)) // only free customers
                        .map(c => (
                          <option key={c.id} value={c.username}>
                            @{c.username} ({c.name})
                          </option>
                        ))
                      }
                      <option value="Guest Gamer">Guest Gamer (Temporary)</option>
                    </select>
                  </div>

                  {/* Preset Quick Limiters */}
                  <div className="flex gap-1">
                    <button 
                      onClick={() => applyPreset(station.id, 1, 0)}
                      className="flex-1 py-1 text-[9px] font-mono uppercase text-on-surface-variant bg-surface-container hover:bg-primary hover:text-on-primary rounded border border-outline-variant/30 transition-all font-bold"
                    >
                      1 Hour
                    </button>
                    <button 
                      onClick={() => applyPreset(station.id, 2, 0)}
                      className="flex-1 py-1 text-[9px] font-mono uppercase text-on-surface-variant bg-surface-container hover:bg-primary hover:text-on-primary rounded border border-outline-variant/30 transition-all font-bold"
                    >
                      2 Hours
                    </button>
                    <button 
                      onClick={() => applyPreset(station.id, 4, 0)}
                      className="flex-1 py-1 text-[9px] font-mono uppercase text-on-surface-variant bg-surface-container hover:bg-primary hover:text-on-primary rounded border border-outline-variant/30 transition-all font-bold"
                    >
                      4 Hours
                    </button>
                  </div>

                  {/* Text entry parameters */}
                  <div className="flex items-center gap-1">
                    <div className="flex-1 relative">
                      <input 
                        type="number"
                        placeholder="H"
                        min="0"
                        max="12"
                        value={sessionHours[station.id] || ''}
                        onChange={(e) => setSessionHours(prev => ({ ...prev, [station.id]: e.target.value }))}
                        className="w-full bg-surface-container border border-outline-variant/40 rounded-lg text-center p-2 text-xs focus:ring-1 focus:ring-primary focus:outline-none font-mono text-white"
                      />
                    </div>
                    <span className="text-on-surface-variant font-bold">:</span>
                    <div className="flex-1 relative">
                      <input 
                        type="number"
                        placeholder="M"
                        min="0"
                        max="59"
                        value={sessionMinutes[station.id] || ''}
                        onChange={(e) => setSessionMinutes(prev => ({ ...prev, [station.id]: e.target.value }))}
                        className="w-full bg-surface-container border border-outline-variant/40 rounded-lg text-center p-2 text-xs focus:ring-1 focus:ring-primary focus:outline-none font-mono text-white"
                      />
                    </div>
                    <button 
                      onClick={() => handleStart(station.id)}
                      className="p-2.5 bg-primary text-on-primary rounded-lg flex items-center justify-center hover:brightness-110 active:scale-95 transition-all text-sm glow-green-sm ml-1"
                      title="Launch Station Power Timer"
                    >
                      <Play className="w-3.5 h-3.5 text-on-primary fill-on-primary" />
                    </button>
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
