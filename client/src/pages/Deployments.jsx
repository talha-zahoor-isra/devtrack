import { useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { api } from '../services/api';
import { useApp } from '../context/AuthContext';
import { useFetch, State, Field, Badge, Table, Pager } from '../components/ui';
import { date } from '../utils/format';
const statuses = ['Pending', 'Running', 'Successful', 'Failed', 'Rolled Back'];
const envs = ['development', 'staging', 'production'];

function NewDeployment({ onDone }) {
  const { toast } = useApp();
  const projects = useFetch('/projects');
  const [v, setV] = useState({ project: '', version: '', commit: '', environment: 'development', status: 'Pending', duration: 0, description: '' });
  const save = async (e) => {
    e.preventDefault();
    try { await api.post('/deployments', v); toast('Deployment recorded'); onDone(); } catch (err) { toast(err.message); }
  };
  const options = { environment: envs, status: statuses, project: [['', 'Choose a project'], ...(projects.data?.items || []).map((p) => [p._id, p.name])] };
  return (
    <form onSubmit={save} className="card grid gap-3 sm:grid-cols-2">
      {Object.keys(v).map((k) => <Field key={k} name={k === 'duration' ? 'duration (seconds)' : k} value={v[k]} options={options[k]} onChange={(x) => setV({ ...v, [k]: x })} required={['version', 'commit'].includes(k)} />)}
      <button className="btn">Record deployment</button>
    </form>
  );
}
export function Deployments() {
  const [sp] = useSearchParams();
  const [f, setF] = useState({ q: '', status: '', environment: '', project: sp.get('project') || '', page: 1 });
  const [adding, setAdding] = useState(false);
  const q = useFetch('/deployments', f);
  const set = (k) => (v) => setF({ ...f, page: 1, [k]: v });
  return (
    <>
      <div className="flex flex-wrap items-end gap-3">
        <Field name="version" value={f.q} onChange={set('q')} />
        <Field name="status" value={f.status} onChange={set('status')} options={['', ...statuses]} />
        <Field name="environment" value={f.environment} onChange={set('environment')} options={['', ...envs]} />
        <button className="btn" onClick={() => setAdding(!adding)}>{adding ? 'Close form' : 'New deployment'}</button>
      </div>
      {adding && <NewDeployment onDone={() => { setAdding(false); q.reload(); }} />}
      <State q={q} empty={(d) => !d.items.length}>{(d) => (
        <>
          <p className="text-sm text-slate-400">{d.total} matching deployments</p>
          <Table head={['Project', 'Version', 'Commit', 'Environment', 'Status', 'Date', 'Duration']} rows={d.items.map((x) => [x._id, [x.project?.name, <Link className="text-blue-400" to={`/deployments/${x._id}`}>{x.version}</Link>, x.commit.slice(0, 7), x.environment, <Badge value={x.status} />, date(x.deployedAt), `${x.duration}s`]])} />
          <Pager data={d} set={(page) => setF({ ...f, page })} />
        </>
      )}</State>
    </>
  );
}
export function DeploymentDetail() {
  const { id } = useParams();
  const q = useFetch(`/deployments/${id}`);
  return (
    <State q={q}>{(x) => (
      <dl className="card grid gap-2 sm:grid-cols-[180px_1fr]">
        {Object.entries({ 'Deployment ID': x._id, Project: x.project?.name, Version: x.version, Commit: x.commit, Environment: x.environment, Status: <Badge value={x.status} />, Date: date(x.deployedAt), Duration: `${x.duration}s`, Description: x.description, Source: x.source === 'demo' ? 'Demonstration data' : x.source }).map(([k, v]) => [<dt key={k} className="text-slate-400">{k}</dt>, <dd key={`${k}v`} className="break-all">{v}</dd>])}
      </dl>
    )}</State>
  );
}
