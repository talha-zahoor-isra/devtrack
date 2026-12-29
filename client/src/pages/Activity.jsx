import { useState } from 'react';
import { useFetch, State, Field, Badge, Table, Pager } from '../components/ui';
import { date } from '../utils/format';
export default function ActivityPage() {
  const [f, setF] = useState({ q: '', category: '', severity: '', page: 1 });
  const q = useFetch('/activity', f);
  const set = (k) => (v) => setF({ ...f, page: 1, [k]: v });
  return (
    <>
      <div className="flex flex-wrap gap-3">
        <Field name="search" value={f.q} onChange={set('q')} />
        <Field name="category" value={f.category} onChange={set('category')} options={['', 'auth', 'project', 'deployment', 'infrastructure']} />
        <Field name="severity" value={f.severity} onChange={set('severity')} options={['', 'info', 'warning', 'error']} />
      </div>
      <State q={q} empty={(d) => !d.items.length}>{(d) => (
        <>
          <Table head={['Time', 'Category', 'Description', 'User', 'Severity']} rows={d.items.map((a) => [a._id, [date(a.createdAt), a.category, a.description, a.owner?.name, <Badge value={a.severity} />]])} />
          <Pager data={d} set={(page) => setF({ ...f, page })} />
        </>
      )}</State>
    </>
  );
}
