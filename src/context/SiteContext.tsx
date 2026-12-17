import { createContext, useContext, useState, type ReactNode } from 'react';
import { api } from '../api/client';
import type { Site } from '../api/types';
import { useApi } from '../utils/useApi';
import { dateInZone } from '../utils/time';

interface SiteState {
  sites: Site[];
  site: Site;
  selectSite: (siteId: string) => void;
  /** Selected day at the site, YYYY-MM-DD. */
  date: string;
  today: string;
  setDate: (date: string) => void;
}

const SiteContext = createContext<SiteState | null>(null);
const SITE_KEY = 'crowd.site';

export function SiteProvider({ children }: { children: ReactNode }) {
  const { data: sites, error, reload } = useApi((signal) => api.sites(signal), ['sites']);
  const [siteId, setSiteId] = useState(() => localStorage.getItem(SITE_KEY));
  const [pickedDate, setPickedDate] = useState<string | null>(null);

  if (error) {
    return (
      <div className="state">
        <p>Could not load sites: {error}</p>
        <button className="btn" onClick={reload}>Retry</button>
      </div>
    );
  }
  if (!sites) return <p className="state">Loading sites…</p>;
  const site = sites.find((s) => s.siteId === siteId) ?? sites[0];
  if (!site) return <p className="state">No sites are available for this account.</p>;

  const today = dateInZone(Date.now(), site.timezone);
  const value: SiteState = {
    sites,
    site,
    selectSite: (id) => {
      localStorage.setItem(SITE_KEY, id);
      setSiteId(id);
    },
    date: pickedDate && pickedDate < today ? pickedDate : today,
    today,
    setDate: (d) => setPickedDate(d && d < today ? d : null),
  };
  return <SiteContext.Provider value={value}>{children}</SiteContext.Provider>;
}

export function useSite() {
  const ctx = useContext(SiteContext);
  if (!ctx) throw new Error('useSite must be used inside SiteProvider');
  return ctx;
}
