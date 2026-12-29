import { useState } from 'react';
import { api } from '../services/api';
import { useApp } from '../context/AuthContext';
import { Field } from '../components/ui';
export default function Settings() {
  const { user, setUser, toast } = useApp();
  const [name, setName] = useState(user.name);
  const [p, setP] = useState({ current: '', password: '' });
  const run = (fn) => async (e) => { e.preventDefault(); try { await fn(); } catch (err) { toast(err.message); } };
  return (
    <div className="grid max-w-3xl gap-4 md:grid-cols-2">
      <form className="card space-y-3" onSubmit={run(async () => { setUser((await api.put('/auth/me', { name })).data); toast('Profile saved'); })}>
        <h2 className="font-medium">Profile</h2><p className="text-sm text-slate-400">{user.email}</p>
        <Field name="name" value={name} onChange={setName} required /><button className="btn">Save profile</button>
      </form>
      <form className="card space-y-3" onSubmit={run(async () => { await api.put('/auth/password', p); setP({ current: '', password: '' }); toast('Password changed'); })}>
        <h2 className="font-medium">Security</h2>
        <Field name="current password" type="password" value={p.current} onChange={(current) => setP({ ...p, current })} required />
        <Field name="new password" type="password" minLength={8} value={p.password} onChange={(password) => setP({ ...p, password })} required />
        <button className="btn">Change password</button>
      </form>
    </div>
  );
}
