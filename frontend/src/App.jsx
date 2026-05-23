import React, { useState, useEffect } from 'react';
import { io } from 'socket.io-client';
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip, BarChart, Bar, Cell } from 'recharts';

const SOCKET_SERVER_URL = import.meta.env.VITE_SOCKET_URL || "http://localhost:4000";

export default function App() {
  const [logs, setLogs] = useState([]);
  const [metrics, setMetrics] = useState({ 
    active: 0, 
    blocked: 1429, 
    mttr: '4.2m', 
    integrity: '99.98%' 
  });

  // Safe seed data so the charts display visually even before logs load
  const [chartData, setChartData] = useState([
    { time: '00:00', threats: 1 },
    { time: '01:00', threats: 2 },
    { time: '02:00', threats: 1 }
  ]);

  const [distributionData, setDistributionData] = useState([
    { name: 'Critical', value: 1 },
    { name: 'High', value: 2 },
    { name: 'Medium', value: 1 },
    { name: 'Low', value: 3 }
  ]);

  const updateChartMetrics = (currentLogs) => {
    if (!currentLogs || currentLogs.length === 0) return;
    
    // 1. Timeline Area Graph mapping
    const wavePoints = currentLogs.slice(0, 15).reverse().map((log) => ({
      time: log.timestamp || new Date().toLocaleTimeString().slice(0, 5),
      threats: log.severity === 'CRITICAL' || log.severity === 'HIGH' ? 4 : 1
    }));
    setChartData(wavePoints);

    // 2. Bar Chart Distribution mapping
    const counts = { CRITICAL: 0, HIGH: 0, MEDIUM: 0, LOW: 0 };
    currentLogs.forEach(log => {
      const sev = (log.severity || 'LOW').toUpperCase();
      if (counts[sev] !== undefined) counts[sev]++;
    });
    setDistributionData([
      { name: 'Critical', value: counts.CRITICAL || 1 },
      { name: 'High', value: counts.HIGH || 1 },
      { name: 'Medium', value: counts.MEDIUM || 1 },
      { name: 'Low', value: counts.LOW || 1 }
    ]);
  };

  const handleTriage = (id) => {
    setLogs(prev => {
      const updated = prev.filter(log => log.id !== id);
      updateChartMetrics(updated);
      return updated;
    });
    setMetrics(prev => ({ ...prev, active: Math.max(0, prev.active - 1) }));
  };

  useEffect(() => {
    const socket = io(SOCKET_SERVER_URL);

    socket.on('initial-logs', (initialBatch) => {
      if (initialBatch) {
        setLogs(initialBatch);
        setMetrics(prev => ({ ...prev, active: initialBatch.length }));
        updateChartMetrics(initialBatch);
      }
    });

    socket.on('new-threat', (newThreat) => {
      if (newThreat) {
        setLogs(prevLogs => {
          const updated = [newThreat, ...prevLogs].slice(0, 50);
          updateChartMetrics(updated);
          return updated;
        });
        setMetrics(prev => ({ ...prev, active: prev.active + 1 }));
      }
    });

    return () => socket.disconnect();
  }, []);

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 p-6 font-mono">
      {/* Header */}
      <header className="flex justify-between items-center mb-8 border-b border-slate-800 pb-4">
        <div>
          <h1 className="text-xl font-bold tracking-wider text-indigo-400">SEC-OPS // CORE THREAT DESK</h1>
          <p className="text-xs text-slate-500">WebSocket Telemetry Pipeline Active</p>
        </div>
        <div className="flex items-center space-x-2 bg-emerald-950/30 border border-emerald-800/50 px-3 py-1.5 rounded text-xs text-emerald-400">
          <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
          <span>LIVE STREAM SYNCED</span>
        </div>
      </header>

      {/* Metrics Row */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
        <div className="bg-slate-900/50 border border-slate-800 p-4 rounded shadow-lg shadow-black/40">
          <div className="text-xs text-slate-500 uppercase tracking-wider mb-1">Active Threats</div>
          <div className="text-2xl font-bold text-red-500">{metrics.active}</div>
        </div>
        <div className="bg-slate-900/50 border border-slate-800 p-4 rounded shadow-lg shadow-black/40">
          <div className="text-xs text-slate-500 uppercase tracking-wider mb-1">Intercepted IPs</div>
          <div className="text-2xl font-bold text-indigo-400">{metrics.blocked}</div>
        </div>
        <div className="bg-slate-900/50 border border-slate-800 p-4 rounded shadow-lg shadow-black/40">
          <div className="text-xs text-slate-500 uppercase tracking-wider mb-1">Avg Response Time</div>
          <div className="text-2xl font-bold text-amber-400">{metrics.mttr}</div>
        </div>
        <div className="bg-slate-900/50 border border-slate-800 p-4 rounded shadow-lg shadow-black/40">
          <div className="text-xs text-slate-500 uppercase tracking-wider mb-1">System Integrity</div>
          <div className="text-2xl font-bold text-emerald-400">{metrics.integrity}</div>
        </div>
      </div>

      {/* Analytics Panel */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
        <div className="lg:col-span-2 bg-slate-900/40 border border-slate-800/80 rounded-lg p-4">
          <h2 className="text-xs uppercase tracking-wider font-bold text-slate-400 mb-4">Threat Activity Waves</h2>
          <div className="h-64 min-h-[250px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <XAxis dataKey="time" stroke="#475569" fontSize={10} tickLine={false} />
                <YAxis stroke="#475569" fontSize={10} tickLine={false} />
                <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', color: '#f1f5f9' }} />
                <Area type="monotone" dataKey="threats" stroke="#6366f1" fillOpacity={0.2} fill="url(#colorThreat)" strokeWidth={2} />
                <defs>
                  <linearGradient id="colorThreat" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#6366f1" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#6366f1" stopOpacity={0}/>
                  </linearGradient>
                </defs>
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-slate-900/40 border border-slate-800/80 rounded-lg p-4">
          <h2 className="text-xs uppercase tracking-wider font-bold text-slate-400 mb-4">Vector Densities</h2>
          <div className="h-64 min-h-[250px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={distributionData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <XAxis dataKey="name" stroke="#475569" fontSize={10} tickLine={false} />
                <YAxis stroke="#475569" fontSize={10} tickLine={false} />
                <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', color: '#f1f5f9' }} />
                <Bar dataKey="value" radius={[4, 4, 0, 0]}>
                  {distributionData.map((entry, index) => {
                    const colors = { Critical: '#ef4444', High: '#f59e0b', Medium: '#3b82f6', Low: '#eab308' };
                    return <Cell key={`cell-${index}`} fill={colors[entry.name] || '#6366f1'} />;
                  })}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Live Table Feed */}
      <div className="bg-slate-900/40 border border-slate-800/80 rounded-lg overflow-hidden shadow-xl">
        <div className="p-4 border-b border-slate-800 bg-slate-900/60">
          <h2 className="text-xs uppercase tracking-wider font-bold text-slate-400">Live Telemetry Incident Feed</h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-800 bg-slate-900/20 text-xs uppercase tracking-wider text-slate-500">
                <th className="px-4 py-3 font-semibold">Time</th>
                <th className="px-4 py-3 font-semibold">Source Vector IP</th>
                <th className="px-4 py-3 font-semibold">Payload Classification</th>
                <th className="px-4 py-3 font-semibold">Severity</th>
                <th className="px-4 py-3 font-semibold text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 font-mono text-xs">
              {logs.length === 0 ? (
                <tr>
                  <td colSpan="5" className="text-center py-8 text-slate-500">
                    Establishing handshake with telemetry stream...
                  </td>
                </tr>
              ) : (
                logs.map((log, index) => (
                  <tr key={log.id || index} className="hover:bg-slate-900/40 transition-colors duration-150">
                    <td className="px-4 py-3 text-slate-400">{log.timestamp || "Just Now"}</td>
                    <td className="px-4 py-3 text-slate-200 font-semibold">{log.sourceIp || "127.0.0.1"}</td>
                    <td className="px-4 py-3 text-slate-400">{log.vector || "Malicious Packet"}</td>
                    <td className="px-4 py-3">
                      <span className={`px-2 py-0.5 rounded border text-[10px] font-bold ${
                        (log.severity || '').toUpperCase() === 'CRITICAL' 
                          ? 'bg-red-950/40 text-red-400 border-red-900/50' 
                          : (log.severity || '').toUpperCase() === 'HIGH'
                          ? 'bg-amber-950/40 text-amber-400 border-amber-900/50'
                          : (log.severity || '').toUpperCase() === 'MEDIUM'
                          ? 'bg-blue-950/40 text-blue-400 border-blue-900/50'
                          : 'bg-yellow-950/40 text-yellow-400 border-yellow-900/50'
                      }`}>
                        {(log.severity || "LOW").toUpperCase()}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <button
                        onClick={() => handleTriage(log.id)}
                        className="border border-red-500/40 text-red-400 hover:bg-red-500/20 px-3 py-1 rounded text-xs transition duration-150 shadow-[0_0_10px_rgba(239,68,68,0.1)]"
                      >
                        Mitigate
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}