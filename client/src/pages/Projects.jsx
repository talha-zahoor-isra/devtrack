import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { api } from '../services/api';
import { useApp } from '../context/AuthContext';
import { useFetch, State, Field, Badge, Table, Pager } from '../components/ui';
import { date } from '../utils/format';
const blank = { name: '', description: '', repoUrl: '', language: '', framework: '', environment: 'development', status: 'Active' };
const envs = ['development', 'staging', 'production'];
const statuses = ['Active', 'Inactive', 'Archived'];

function ProjectForm({ initial, onDone }) {
  const { toast } = useApp();
  const [v, setV] = useState(() => Object.fromEntries(Object.keys(blank).map((k) => [k, initial[k] ?? blank[k]])));
  const [busy, setBusy] = useState(false);
  const save = async (e) => {
    e.preventDefault(); setBusy(true);
    try {
      await (initial._id ? api.put(`/projects/${initial._id}`, v) : api.post('/projects', v));
      toast('Project saved'); onDone(true);
    } catch (err) { toast(err.message); setBusy(false); }
  };
  return (
    <form onSubmit={save} className="card grid gap-3 sm:grid-cols-2">
      {Object.keys(blank).map((k) => <Field key={k} name={k === 'repoUrl' ? 'GitHub URL' : k} value={v[k]} onChange={(x) => setV({ ...v, [k]: x })} options={k === 'environment' ? envs : k === 'status' ? statuses : undefined} required={k === 'name'} />)}
      <div className="flex gap-2 sm:col-span-2"><button className="btn" disabled={busy}>Save project</button><button type="button" className="ghost" onClick={() => onDone(false)}>Cancel</button></div>
    </form>
  );
}
export function Projects() {
  const [sp] = useSearchParams();
  const [f, setF] = useState({ q: sp.get('q') || '', status: '', environment: '', page: 1 });
  useEffect(() => setF((old) => ({ ...old, q: sp.get('q') || '', page: 1 })), [sp]);
  const [edit, setEdit] = useState(null);
  const [table, setTable] = useState(false);
  const q = useFetch('/projects', f);
  const { toast } = useApp();
  const set = (k) => (v) => setF({ ...f, page: 1, [k]: v });
  const remove = async (p) => {
    if (!window.confirm(`Delete ${p.name} and its deployments?`)) return;
    try { await api.delete(`/projects/${p._id}`); toast('Project deleted'); setF({ ...f, page: 1 }); q.reload(); } catch (e) { toast(e.message); }
  };
  const actions = (p) => <span className="flex gap-2"><button className="ghost" onClick={() => setEdit(p)}>Edit</button><button className="ghost text-red-400" onClick={() => remove(p)}>Delete</button></span>;
  const name = (p) => <Link className="text-blue-400" to={`/projects/${p._id}`}>{p.name}</Link>;
  return (
    <>
      <div className="flex flex-wrap items-end gap-3">
        <Field name="search" value={f.q} onChange={set('q')} />
        <Field name="status" value={f.status} onChange={set('status')} options={['', ...statuses]} />
        <Field name="environment" value={f.environment} onChange={set('environment')} options={['', ...envs]} />
        <button className="ghost" onClick={() => setTable(!table)}>{table ? 'Card view' : 'Table view'}</button>
        <button className="btn" onClick={() => setEdit({})}>New project</button>
      </div>
      {edit && <ProjectForm key={edit._id || 'new'} initial={edit} onDone={(saved) => { setEdit(null); if (saved) q.reload(); }} />}
      <State q={q} empty={(d) => !d.items.length}>{(d) => (
        <>
          {table
            ? <Table head={['Name', 'Framework', 'Environment', 'Status', 'Updated', '']} rows={d.items.map((p) => [p._id, [name(p), p.framework, p.environment, <Badge value={p.status} />, date(p.updatedAt), actions(p)]])} />
            : <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">{d.items.map((p) => <article key={p._id} className="card space-y-2"><div className="flex justify-between">{name(p)}<Badge value={p.status} /></div><p className="text-sm text-slate-400">{p.description}</p><p className="text-sm">{p.language} {p.framework}, {p.environment}</p>{actions(p)}</article>)}</div>}
          <Pager data={d} set={(page) => setF({ ...f, page })} />
        </>
      )}</State>
    </>
  );
}
export function ProjectDetail() {
  const { id } = useParams();
  const q = useFetch(`/projects/${id}`);
  const go = useNavigate();
  return (
    <State q={q}>{(p) => (
      <div className="card space-y-2">
        <h2 className="text-xl">{p.name} <Badge value={p.status} /></h2>
        <p>{p.description}</p>
        <p>{p.language} {p.framework}, {p.environment}</p>
        {p.repoUrl && <a className="text-blue-400" href={p.repoUrl} target="_blank" rel="noreferrer">{p.repoUrl}</a>}
        <p className="text-sm text-slate-400">Created {date(p.createdAt)}. Updated {date(p.updatedAt)}.</p>
        <button className="ghost" onClick={() => go(`/deployments?project=${p._id}`)}>View deployments</button>
      </div>
    )}</State>
  );
}
