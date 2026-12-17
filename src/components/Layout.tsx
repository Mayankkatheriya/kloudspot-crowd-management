import { useEffect, useState } from 'react';
import { NavLink, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { LiveProvider, useLive } from '../context/LiveContext';
import { SiteProvider, useSite } from '../context/SiteContext';
import AlertsDrawer from './AlertsDrawer';
import { BellIcon, EntriesIcon, HomeIcon, LogoutIcon, MenuIcon, PinIcon } from './Icons';

export default function Layout() {
  return (
    <SiteProvider>
      <LiveProvider>
        <Shell />
      </LiveProvider>
    </SiteProvider>
  );
}

const isNarrow = () => window.matchMedia('(max-width: 900px)').matches;

function Shell() {
  const { logout } = useAuth();
  const { sites, site, selectSite } = useSite();
  const { alerts, connected } = useLive();
  const { pathname } = useLocation();
  const [collapsed, setCollapsed] = useState(isNarrow);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [seenTs, setSeenTs] = useState(() => Date.now());

  const siteAlerts = alerts.filter((a) => a.siteId === site.siteId);
  const unread = !drawerOpen && siteAlerts.some((a) => a.ts > seenTs);

  // On small screens the sidebar is an overlay, so close it after navigating.
  useEffect(() => {
    if (isNarrow()) setCollapsed(true);
  }, [pathname]);

  // Collapse when the window shrinks to a phone or tablet width.
  useEffect(() => {
    const query = window.matchMedia('(max-width: 900px)');
    const onChange = () => setCollapsed(query.matches);
    query.addEventListener('change', onChange);
    return () => query.removeEventListener('change', onChange);
  }, []);

  const toggleDrawer = () => {
    setSeenTs(Date.now());
    setDrawerOpen((open) => !open);
  };

  return (
    <div className={`shell${collapsed ? ' collapsed' : ''}`}>
      <aside className="sidebar">
        <div className="brand">
          <img className="logo" src="/logo.svg" alt="kloudspot" width="127" height="40" />
          <button className="icon-btn" onClick={() => setCollapsed((c) => !c)} aria-label="Toggle sidebar">
            <MenuIcon />
          </button>
        </div>
        <nav>
          <NavLink to="/" end title="Overview"><HomeIcon /><span>Overview</span></NavLink>
          <NavLink to="/entries" title="Crowd Entries"><EntriesIcon /><span>Crowd Entries</span></NavLink>
        </nav>
        <button className="logout" onClick={logout} title="Logout"><LogoutIcon /><span>Logout</span></button>
      </aside>

      {!collapsed && <div className="side-backdrop" onClick={() => setCollapsed(true)} />}

      <div className="main">
        <header className="topbar">
          <button className="icon-btn mobile-only" onClick={() => setCollapsed(false)} aria-label="Open menu">
            <MenuIcon />
          </button>
          <h1>Crowd Solutions</h1>
          <label className="site-select">
            <PinIcon />
            <select value={site.siteId} onChange={(e) => selectSite(e.target.value)} aria-label="Site">
              {sites.map((s) => <option key={s.siteId} value={s.siteId}>{s.name}</option>)}
            </select>
          </label>
          <span className={`status${connected ? ' on' : ''}`} role="status">
            {connected ? 'Live' : 'Offline'}
          </span>
          <button className="icon-btn bell" onClick={toggleDrawer} aria-label={unread ? 'Alerts, new' : 'Alerts'}>
            <BellIcon />
            {unread && <i className="dot" />}
          </button>
        </header>
        <main className="content"><Outlet /></main>
      </div>

      {drawerOpen && <AlertsDrawer alerts={siteAlerts} timeZone={site.timezone} onClose={toggleDrawer} />}
    </div>
  );
}
