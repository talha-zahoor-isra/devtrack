import { Link } from 'react-router-dom';
import { useFetch, State, Chart, Badge } from '../components/ui';
import { date, pct } from '../utils/format';
export default function Dashboard() {
  const stats = useFetch('/dashboard/stats');
  const recent = useFetch('/dashboard/activity');
  const metrics = useFetch('/monitoring/metrics');
  const services = useFetch('/monitoring/services');
  return (
    <>
      <State q={stats}>{(s) => (
        <>
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-3">
            {[['Total projects', s.total], ['Active projects', s.active], ['Successful deployments', s.successful], ['Failed deployments', s.failed], ['Active services (simulated)', s.services], ['Average uptime (simulated)', pct(s.uptime)]].map(([l, v]) => <div key={l} className="card"><p className="text-sm text-slate-400">{l}</p><p className="text-2xl font-semibold">{v}</p></div>)}
          </div>
          <Chart title="Deployments, last 14 days (UTC)" data={s.chart} x="day" keys={['Successful', 'Failed', 'Other']} />
        </>
      )}</State>
      <State q={metrics} empty={(d) => !d.points.length}>{(d) => (
        <div className="grid gap-4 lg:grid-cols-2">
          <Chart title="CPU % (simulated)" data={d.points} keys={['cpu']} />
          <Chart title="Memory % (simulated)" data={d.points} keys={['memory']} />
        </div>
      )}</State>
      <State q={services} empty={(d) => !d.length}>{(d) => <div className="card flex flex-wrap gap-4"><span>Infrastructure health (simulated)</span>{d.map((x) => <span key={x.service}>{x.service} <Badge value={x.status} /></span>)}</div>}</State>
      <State q={recent}>{(d) => (
        <div className="grid gap-4 lg:grid-cols-2">
          <section className="card space-y-2 text-sm"><h2 className="font-medium">Recent deployments</h2>{d.deployments.map((x) => <p key={x._id}><Link className="text-blue-400" to={`/deployments/${x._id}`}>{x.project?.name} {x.version}</Link> <Badge value={x.status} /></p>)}{!d.deployments.length && <p>No deployments yet.</p>}</section>
          <section className="card space-y-2 text-sm"><h2 className="font-medium">Recent events</h2>{d.events.map((x) => <p key={x._id}>{x.description} <span className="text-slate-400">{date(x.createdAt)}</span></p>)}</section>
        </div>
      )}</State>
    </>
  );
}
