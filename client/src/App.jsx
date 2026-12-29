import { Routes, Route, Navigate } from 'react-router-dom';
import { useApp } from './context/AuthContext';
import Layout from './layouts/Layout';
import Auth from './pages/Auth';
import Dashboard from './pages/Dashboard';
import { Projects, ProjectDetail } from './pages/Projects';
import { Deployments, DeploymentDetail } from './pages/Deployments';
import Monitoring from './pages/Monitoring';
import ActivityPage from './pages/Activity';
import Settings from './pages/Settings';
export default function App() {
  const { user, ready } = useApp();
  if (!ready) return <p className="p-8">Loading…</p>;
  if (!user) return <Routes><Route path="/login" element={<Auth />} /><Route path="*" element={<Navigate to="/login" replace />} /></Routes>;
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Dashboard />} />
        <Route path="projects" element={<Projects />} />
        <Route path="projects/:id" element={<ProjectDetail />} />
        <Route path="deployments" element={<Deployments />} />
        <Route path="deployments/:id" element={<DeploymentDetail />} />
        <Route path="infrastructure" element={<Monitoring key="i" infra />} />
        <Route path="monitoring" element={<Monitoring key="m" />} />
        <Route path="activity" element={<ActivityPage />} />
        <Route path="settings" element={<Settings />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  );
}
