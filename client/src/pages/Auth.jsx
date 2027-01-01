
import { useState } from 'react';
import { useApp } from '../context/AuthContext';
import { Field } from '../components/ui';

export default function Auth() {
  const { signIn, toast } = useApp();

  const [mode, setMode] = useState('login');
  const [v, setV] = useState({
    name: '',
    email: '',
    password: '',
  });
  const [busy, setBusy] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);

    try {
      await signIn(mode, v);
    } catch (err) {
      toast(err.message);
    } finally {
      setBusy(false);
    }
  };

  const field = (name, props) => (
    <Field
      name={name}
      value={v[name]}
      onChange={(x) => setV({ ...v, [name]: x })}
      required
      {...props}
    />
  );

  return (
    <form
      onSubmit={submit}
      className="card mx-auto mt-20 max-w-sm space-y-3"
    >
      <h1 className="text-2xl font-semibold text-blue-400">
        DevTrack
      </h1>

      {mode === 'register' && field('name')}

      {field('email', {
        type: 'email',
        autoComplete: 'email',
      })}

      <label className="block text-sm capitalize text-slate-400">
        Password

        <div className="relative mt-1">
          <input
            className="input pr-16 text-slate-100"
            type={showPassword ? 'text' : 'password'}
            value={v.password}
            onChange={(e) =>
              setV({ ...v, password: e.target.value })
            }
            minLength={mode === 'register' ? 8 : undefined}
            required
            autoComplete={
              mode === 'login'
                ? 'current-password'
                : 'new-password'
            }
          />

          <button
            type="button"
            className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-blue-400"
            onClick={() => setShowPassword(!showPassword)}
            aria-label={
              showPassword ? 'Hide password' : 'Show password'
            }
          >
            {showPassword ? 'Hide' : 'Show'}
          </button>
        </div>
      </label>

      <button className="btn w-full" disabled={busy}>
        {busy
          ? 'Please wait...'
          : mode === 'login'
            ? 'Sign in'
            : 'Create account'}
      </button>

      <button
        type="button"
        className="text-sm text-blue-400"
        onClick={() => {
          setMode(mode === 'login' ? 'register' : 'login');
          setShowPassword(false);
        }}
      >
        {mode === 'login'
          ? 'Create an account'
          : 'I already have an account'}
      </button>
    </form>
  );
}
