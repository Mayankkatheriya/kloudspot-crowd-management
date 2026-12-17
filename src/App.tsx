import { lazy, Suspense } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import Login from './pages/Login';

// Charts and sockets are only needed after login, so keep them out of the first load.
const Layout = lazy(() => import('./components/Layout'));
const Overview = lazy(() => import('./pages/Overview'));
const Entries = lazy(() => import('./pages/Entries'));

export default function App() {
  const { token } = useAuth();
  return (
    <Routes>
      <Route path="/login" element={token ? <Navigate to="/" replace /> : <Login />} />
      <Route element={
        token ? (
          <Suspense fallback={<p className="state">Loading…</p>}>
            <Layout />
          </Suspense>
        ) : <Navigate to="/login" replace />
      }>
        <Route
          index
          element={
            <Suspense fallback={<p className="state">Loading…</p>}>
              <Overview />
            </Suspense>
          }
        />
        <Route
          path="entries"
          element={
            <Suspense fallback={<p className="state">Loading…</p>}>
              <Entries />
            </Suspense>
          }
        />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
