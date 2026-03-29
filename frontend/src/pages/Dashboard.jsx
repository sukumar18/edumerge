import React, { useEffect, useState } from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import api from '../utils/api';

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload?.length) {
    return (
      <div style={{ background: 'var(--bg3)', border: '1px solid var(--border)', borderRadius: '8px', padding: '10px 14px', fontSize: '12px' }}>
        <p style={{ color: 'var(--text)', fontWeight: 600, marginBottom: 4 }}>{label}</p>
        {payload.map((p, i) => <p key={i} style={{ color: p.fill }}>{p.name}: {p.value}</p>)}
      </div>
    );
  }
  return null;
};

export default function Dashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    try {
      const { data: d } = await api.get('/dashboard');
      setData(d);
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  };

  useEffect(() => { load(); }, []);

  if (loading) return <div className="page-body"><p className="text-muted">Loading dashboard...</p></div>;
  if (!data) return null;

  const { summary, programStats } = data;

  const chartData = programStats.map(p => ({
    name: p.programCode,
    Intake: p.totalIntake,
    Allocated: p.totalAllocated,
    Remaining: p.totalRemaining
  }));

  const quotaChartData = programStats.flatMap(p => [
    { name: `${p.programCode}/KCET`, alloc: p.allocated.KCET, total: p.quotas.KCET },
    { name: `${p.programCode}/COMEDK`, alloc: p.allocated.COMEDK, total: p.quotas.COMEDK },
    { name: `${p.programCode}/Mgmt`, alloc: p.allocated.Management, total: p.quotas.Management }
  ]).filter(d => d.total > 0);

  return (
    <div>
      <div className="page-header">
        <div>
          <h2 className="page-title">Dashboard</h2>
          <p className="page-subtitle">Seat filling & admission overview</p>
        </div>
        <button className="btn btn-outline btn-sm" onClick={load}>↻ Refresh</button>
      </div>

      <div className="page-body">
        <div className="stat-grid">
          <div className="stat-card blue">
            <div className="stat-icon">🏛️</div>
            <div className="stat-value">{summary.totalInstitutions}</div>
            <div className="stat-label">Institutions</div>
          </div>
          <div className="stat-card green">
            <div className="stat-icon">👥</div>
            <div className="stat-value">{summary.totalApplicants}</div>
            <div className="stat-label">Total Applicants</div>
          </div>
          <div className="stat-card green">
            <div className="stat-icon">🎓</div>
            <div className="stat-value">{summary.totalConfirmed}</div>
            <div className="stat-label">Confirmed Admissions</div>
          </div>
          <div className="stat-card orange">
            <div className="stat-icon">📄</div>
            <div className="stat-value">{summary.pendingDocuments}</div>
            <div className="stat-label">Pending Documents</div>
          </div>
          <div className="stat-card red">
            <div className="stat-icon">💳</div>
            <div className="stat-value">{summary.feePending}</div>
            <div className="stat-label">Fee Pending</div>
          </div>
        </div>

        {programStats.length === 0 && (
          <div className="card">
            <div className="empty-state">
              <div className="empty-state-icon">📊</div>
              <h3>No data yet</h3>
              <p>Configure programs and seat matrices from Master Setup to see stats here.</p>
            </div>
          </div>
        )}

        {programStats.length > 0 && (
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20, marginBottom: 20 }}>
            <div className="card">
              <div className="card-header">
                <div>
                  <div className="card-title">Intake vs Allocated</div>
                  <div className="card-subtitle">Per program</div>
                </div>
              </div>
              <ResponsiveContainer width="100%" height={220}>
                <BarChart data={chartData} barGap={4}>
                  <XAxis dataKey="name" tick={{ fill: 'var(--text3)', fontSize: 11 }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fill: 'var(--text3)', fontSize: 11 }} axisLine={false} tickLine={false} />
                  <Tooltip content={<CustomTooltip />} />
                  <Bar dataKey="Intake" fill="var(--border-light)" radius={[4,4,0,0]} name="Intake" />
                  <Bar dataKey="Allocated" fill="var(--accent)" radius={[4,4,0,0]} name="Allocated" />
                </BarChart>
              </ResponsiveContainer>
            </div>

            <div className="card">
              <div className="card-header">
                <div>
                  <div className="card-title">Quota-wise Allocation</div>
                  <div className="card-subtitle">Filled vs total per quota</div>
                </div>
              </div>
              <ResponsiveContainer width="100%" height={220}>
                <BarChart data={quotaChartData} barGap={4}>
                  <XAxis dataKey="name" tick={{ fill: 'var(--text3)', fontSize: 10 }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fill: 'var(--text3)', fontSize: 11 }} axisLine={false} tickLine={false} />
                  <Tooltip content={<CustomTooltip />} />
                  <Bar dataKey="total" fill="var(--border-light)" radius={[4,4,0,0]} name="Total" />
                  <Bar dataKey="alloc" fill="var(--success)" radius={[4,4,0,0]} name="Allocated" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        )}

        {/* Program-wise table */}
        {programStats.length > 0 && (
          <div className="card">
            <div className="card-header">
              <div className="card-title">Program-wise Seat Status</div>
            </div>
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Program</th>
                    <th>Type</th>
                    <th>Total Intake</th>
                    <th>KCET</th>
                    <th>COMEDK</th>
                    <th>Management</th>
                    <th>Allocated</th>
                    <th>Remaining</th>
                    <th>Fill %</th>
                  </tr>
                </thead>
                <tbody>
                  {programStats.map(p => {
                    const pct = p.totalIntake > 0 ? Math.round((p.totalAllocated / p.totalIntake) * 100) : 0;
                    return (
                      <tr key={p.programId}>
                        <td>{p.programName} <span className="text-muted text-sm">({p.programCode})</span></td>
                        <td><span className="badge badge-blue">{p.courseType}</span></td>
                        <td>{p.totalIntake}</td>
                        <td><span className={p.remaining.KCET === 0 ? 'seats-full' : 'seats-available'}>{p.allocated.KCET}/{p.quotas.KCET}</span></td>
                        <td><span className={p.remaining.COMEDK === 0 ? 'seats-full' : 'seats-available'}>{p.allocated.COMEDK}/{p.quotas.COMEDK}</span></td>
                        <td><span className={p.remaining.Management === 0 ? 'seats-full' : 'seats-available'}>{p.allocated.Management}/{p.quotas.Management}</span></td>
                        <td>{p.totalAllocated}</td>
                        <td>{p.totalRemaining}</td>
                        <td style={{ minWidth: 100 }}>
                          <div className="flex-center gap-8">
                            <div className="progress-bar-wrap" style={{ flex: 1 }}>
                              <div className="progress-bar-fill"
                                style={{ width: `${pct}%`, background: pct >= 90 ? 'var(--danger)' : pct >= 60 ? 'var(--warning)' : 'var(--success)' }} />
                            </div>
                            <span className="text-sm" style={{ width: 32 }}>{pct}%</span>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Pending lists */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
          <div className="card">
            <div className="card-header">
              <div className="card-title">⏳ Pending Documents</div>
              <span className="badge badge-orange">{data.pendingDocumentApplicants.length}</span>
            </div>
            {data.pendingDocumentApplicants.length === 0
              ? <p className="text-muted text-sm">No pending documents</p>
              : <div className="table-wrap">
                  <table>
                    <thead><tr><th>Applicant</th><th>Quota</th><th>Status</th></tr></thead>
                    <tbody>
                      {data.pendingDocumentApplicants.map(a => (
                        <tr key={a.id}>
                          <td>{a.firstName} {a.lastName}</td>
                          <td><span className="badge badge-blue">{a.quotaType}</span></td>
                          <td><span className="badge badge-orange">{a.status}</span></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
            }
          </div>
          <div className="card">
            <div className="card-header">
              <div className="card-title">💳 Fee Pending</div>
              <span className="badge badge-red">{data.feePendingApplicants.length}</span>
            </div>
            {data.feePendingApplicants.length === 0
              ? <p className="text-muted text-sm">No pending fees</p>
              : <div className="table-wrap">
                  <table>
                    <thead><tr><th>Applicant</th><th>Quota</th><th>Fee</th></tr></thead>
                    <tbody>
                      {data.feePendingApplicants.map(a => (
                        <tr key={a.id}>
                          <td>{a.firstName} {a.lastName}</td>
                          <td><span className="badge badge-blue">{a.quotaType}</span></td>
                          <td><span className="badge badge-red">{a.feeStatus}</span></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
            }
          </div>
        </div>
      </div>
    </div>
  );
}
