import { useState } from 'react';
import { useApp } from '../context/AuthContext';
import { Field } from '../components/ui';
export default function Auth() {
  const { signIn, toast } = useApp();
  const [mode, setMode] = useState('login');
  const [v, setV] = useState({ name: '', email: '', password: '' });
  const [busy, setBusy] = useState(false);
  const submit = async (e) => {
    e.preventDefault(); setBusy(true);
    try { await signIn(mode, v); } catch (err) { toast(err.message); setBusy(false); }
  };
  const field = (name, props) => <Field name={name} value={v[name]} onChange={(x) => setV({ ...v, [name]: x })} required {...props} />;
  return (
    <form onSubmit={submit} className="card mx-auto mt-20 max-w-sm space-y-3">
      <h1 className="text-2xl font-semibold text-blue-400">DevTrack</h1>
      {mode === 'register' && field('name')}
      {field('email', { type: 'email' })}
      {field('password', { type: 'password', minLength: 8 })}
      <button className="btn w-full" disabled={busy}>{mode === 'login' ? 'Sign in' : 'Create account'}</button>
      <button type="button" className="text-sm text-blue-400" onClick={() => setMode(mode === 'login' ? 'register' : 'login')}>{mode === 'login' ? 'Create an account' : 'I already have an account'}</button>
    </form>
  );
}
