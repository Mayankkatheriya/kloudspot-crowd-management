import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { io } from 'socket.io-client';
import { API_URL } from '../api/client';
import type { AlertEvent, LiveOccupancy } from '../api/types';
import { useAuth } from './AuthContext';

const MAX_ALERTS = 200;

interface Live {
  connected: boolean;
  /** Newest first, across all sites. */
  alerts: AlertEvent[];
  /** Latest reading per siteId. */
  occupancy: Record<string, LiveOccupancy>;
}

const LiveContext = createContext<Live | null>(null);

export function LiveProvider({ children }: { children: ReactNode }) {
  const { token } = useAuth();
  const [connected, setConnected] = useState(false);
  const [alerts, setAlerts] = useState<AlertEvent[]>([]);
  const [occupancy, setOccupancy] = useState<Record<string, LiveOccupancy>>({});

  useEffect(() => {
    if (!token) return;
    const socket = io(API_URL, { auth: { token } });
    socket.on('connect', () => setConnected(true));
    socket.on('disconnect', () => setConnected(false));
    socket.on('alert', (alert: AlertEvent) => setAlerts((list) => [alert, ...list].slice(0, MAX_ALERTS)));
    socket.on('live_occupancy', (reading: LiveOccupancy) =>
      setOccupancy((map) => ({ ...map, [reading.siteId]: reading })),
    );
    return () => {
      socket.removeAllListeners();
      socket.disconnect();
    };
  }, [token]);

  const value = useMemo(() => ({ connected, alerts, occupancy }), [connected, alerts, occupancy]);
  return <LiveContext.Provider value={value}>{children}</LiveContext.Provider>;
}

export function useLive() {
  const ctx = useContext(LiveContext);
  if (!ctx) throw new Error('useLive must be used inside LiveProvider');
  return ctx;
}
