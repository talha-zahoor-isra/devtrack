import { useCallback, useEffect, useState } from 'react';
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';
import { api } from '../services/api';

export function useFetch(url, params) {
  const [state, setState] = useState({ loading: true });
  const key = JSON.stringify(params);
  const load = useCallback(() => {
    let live = true;
    setState({ loading: true });
    api.get(url, { params }).then((r) => live && setState({ data: r.data })).catch((e) => live && setState({ error: e.message }));
    return () => { live = false; };
  }, [url, key]);
  useEffect(load, [load]);
  return { ...state, reload: load };
}
export function State({ q, empty, children }) {
  if (q.loading) return <p className="card text-slate-400">Loading…</p>;
  if (q.error) return <p className="card text-red-400">{q.error} <button className="ghost ml-2" onClick={q.reload}>Try again</button></p>;
  if (empty?.(q.data)) return <p className="card text-slate-400">No records yet. Add one or adjust your filters.</p>;
  return children(q.data);
}
const colors = { Successful: 'text-green-500', Active: 'text-green-500', Healthy: 'text-green-500', Failed: 'text-red-500', Down: 'text-red-500', error: 'text-red-500', Running: 'text-blue-400', Pending: 'text-amber-500', Degraded: 'text-amber-500', warning: 'text-amber-500', 'Rolled Back': 'text-amber-500' };
export const Badge = ({ value }) => <span className={`rounded-full border border-current px-2 py-0.5 text-xs ${colors[value] || 'text-slate-400'}`}>{value}</span>;

export const Table = ({ head, rows }) => (
  <div className="card overflow-x-auto">
    <table className="w-full whitespace-nowrap text-left text-sm">
      <thead className="text-slate-400"><tr>{head.map((h) => <th key={h} className="p-2 font-medium">{h}</th>)}</tr></thead>
      <tbody>{rows.map(([key, cells]) => <tr key={key} className="border-t border-[#263449]">{cells.map((c, i) => <td key={i} className="p-2">{c}</td>)}</tr>)}</tbody>
    </table>
  </div>
);
export const Pager = ({ data, set }) => (
  <div className="flex items-center gap-3 text-sm text-slate-400">
    <button className="ghost" disabled={data.page <= 1} onClick={() => set(data.page - 1)}>Previous</button>
    Page {data.page} of {data.pages}
    <button className="ghost" disabled={data.page >= data.pages} onClick={() => set(data.page + 1)}>Next</button>
  </div>
);
export const Field = ({ name, options, value, onChange, ...rest }) => (
  <label className="block text-sm capitalize text-slate-400">{name}
    {options
      ? <select className="input mt-1 text-slate-100" value={value} onChange={(e) => onChange(e.target.value)}>{options.map((o) => { const [v, l] = Array.isArray(o) ? o : [o, o || 'All']; return <option key={v} value={v}>{l}</option>; })}</select>
      : <input className="input mt-1 text-slate-100" value={value} onChange={(e) => onChange(e.target.value)} {...rest} />}
  </label>
);
export const Chart = ({ title, data, keys, x = 'at' }) => (
  <section className="card">
    <h2 className="mb-3 font-medium">{title}</h2>
    <ResponsiveContainer width="100%" height={220}>
      <AreaChart data={data}>
        <CartesianGrid stroke="#263449" vertical={false} />
        <XAxis dataKey={x} fontSize={11} minTickGap={30} tickFormatter={(v) => (x === 'at' ? new Date(v).toLocaleString([], { day: 'numeric', hour: 'numeric' }) : v)} />
        <YAxis fontSize={11} width={38} />
        <Tooltip contentStyle={{ background: '#101827', border: '1px solid #263449' }} labelFormatter={(v) => (x === 'at' ? new Date(v).toLocaleString() : v)} />
        {keys.map((k, i) => <Area key={k} dataKey={k} stroke={colors[k] ? (k === 'Failed' ? '#EF4444' : '#22C55E') : ['#3B82F6', '#60A5FA'][i % 2]} fill="#3B82F6" fillOpacity={0.1} />)}
      </AreaChart>
    </ResponsiveContainer>
  </section>
);
