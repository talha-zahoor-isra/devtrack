import { useState } from 'react';
import { useFetch, State, Chart, Field, Badge, Table } from '../components/ui';
import { pct } from '../utils/format';
const infraCharts = [['CPU %', ['cpu']], ['Memory %', ['memory']], ['Disk %', ['disk']], ['Network in and out (MB/s)', ['netIn', 'netOut']], ['Throughput (MB/s)', ['throughput']]];
const appCharts = [['Uptime %', ['uptime']], ['Response time (ms)', ['responseMs']], ['Requests per hour', ['requests']], ['Error rate %', ['errorRate']]];
export default function Monitoring({ infra }) {
  const [range, setRange] = useState('24h');
  const metrics = useFetch('/monitoring/metrics', { range });
  const services = useFetch('/monitoring/services');
  return (
    <>
      <p className="card text-amber-500">Simulated monitoring data. These are not real AWS metrics.</p>
      <div className="w-40"><Field name="time range" value={range} onChange={setRange} options={['6h', '24h', '7d']} /></div>
      <State q={services} empty={(d) => !d.length}>{(d) => <Table head={['Service', 'Status', 'Availability', 'CPU', 'Memory']} rows={d.map((s) => [s.service, [s.service, <Badge value={s.status} />, pct(s.uptime), pct(s.cpu), pct(s.memory)]])} />}</State>
      <State q={metrics} empty={(d) => !d.points.length}>{(d) => <div className="grid gap-4 xl:grid-cols-2">{(infra ? infraCharts : appCharts).map(([t, k]) => <Chart key={t} title={t} keys={k} data={d.points} />)}</div>}</State>
    </>
  );
}
