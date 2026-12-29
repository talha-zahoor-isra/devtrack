import { useState } from 'react';
import { NavLink, Outlet, Link, useLocation, useNavigate } from 'react-router-dom';
import { LayoutDashboard, FolderGit2, Rocket, Server, Activity, ScrollText, Settings, Menu, Bell, LogOut } from 'lucide-react';
import { useApp } from '../context/AuthContext';
const nav = [['', 'Overview', LayoutDashboard], ['projects', 'Projects', FolderGit2], ['deployments', 'Deployments', Rocket], ['infrastructure', 'Infrastructure', Server], ['monitoring', 'Monitoring', Activity], ['activity', 'Activity Logs', ScrollText], ['settings', 'Settings', Settings]];
export default function Layout() {
  const { user, logout } = useApp();
  const [open, setOpen] = useState(false);
  const go = useNavigate();
  const section = useLocation().pathname.split('/')[1];
  const title = nav.find(([p]) => p === section)?.[1] || 'Overview';
  return (
    <div className="min-h-screen md:flex">
      <aside className={`${open ? 'block' : 'hidden'} border-r border-[#263449] bg-[#101827] p-4 md:block md:w-56 md:shrink-0`}>
        <p className="mb-6 text-xl font-semibold text-blue-400">DevTrack</p>
        {nav.map(([path, label, Icon]) => (
          <NavLink key={path} end={!path} to={`/${path}`} onClick={() => setOpen(false)} className={({ isActive }) => `mb-1 flex gap-3 rounded-lg px-3 py-2 text-sm ${isActive ? 'bg-blue-500/15 text-blue-400' : 'text-slate-400 hover:text-white'}`}><Icon size={18} />{label}</NavLink>
        ))}
      </aside>
      <div className="min-w-0 flex-1">
        <header className="flex items-center gap-3 border-b border-[#263449] p-3">
          <button className="ghost md:hidden" aria-label="Menu" onClick={() => setOpen(!open)}><Menu size={16} /></button>
          <form className="max-w-sm flex-1" onSubmit={(e) => { e.preventDefault(); go(`/projects?q=${encodeURIComponent(e.target.q.value)}`); }}><input name="q" className="input" placeholder="Search projects" aria-label="Search projects" /></form>
          <Link to="/activity" className="ghost ml-auto" aria-label="Activity notifications"><Bell size={16} /></Link>
          <Link to="/settings" className="grid size-8 place-items-center rounded-full bg-blue-500" aria-label="Profile">{user.name[0]}</Link>
          <button className="ghost" aria-label="Sign out" onClick={logout}><LogOut size={16} /></button>
        </header>
        <main className="space-y-4 p-4 md:p-6">
          <p className="text-sm text-slate-400"><Link to="/">Home</Link> / {title}</p>
          <h1 className="text-2xl font-semibold">{title}</h1>
          <Outlet />
        </main>
      </div>
    </div>
  );
}
