import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchMasterData, fetchSeatMatrices } from '../store';
import api from '../utils/api';

export default function SeatMatrix() {
  const dispatch = useDispatch();
  const { programs, academicYears } = useSelector(s => s.master);
  const { list: matrices } = useSelector(s => s.seatMatrix);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({ programId: '', academicYear: '', totalIntake: '', kcet: '', comedk: '', management: '' });
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const [quotaError, setQuotaError] = useState('');

  useEffect(() => {
    dispatch(fetchMasterData());
    dispatch(fetchSeatMatrices());
  }, [dispatch]);

  const quotaSum = Number(form.kcet || 0) + Number(form.comedk || 0) + Number(form.management || 0);
  const intakeNum = Number(form.totalIntake || 0);

  useEffect(() => {
    if (intakeNum > 0 && quotaSum !== intakeNum) {
      setQuotaError(`Quota sum (${quotaSum}) must equal total intake (${intakeNum})`);
    } else {
      setQuotaError('');
    }
  }, [quotaSum, intakeNum]);

  const handleSave = async () => {
    if (quotaError) return;
    setSaving(true); setError('');
    try {
      await api.post('/seat-matrix', {
        programId: form.programId,
        academicYear: form.academicYear,
        totalIntake: Number(form.totalIntake),
        quotas: { KCET: Number(form.kcet), COMEDK: Number(form.comedk), Management: Number(form.management) }
      });
      dispatch(fetchSeatMatrices());
      setShowModal(false);
      setForm({ programId: '', academicYear: '', totalIntake: '', kcet: '', comedk: '', management: '' });
    } catch (e) { setError(e.response?.data?.error || 'Save failed'); }
    finally { setSaving(false); }
  };

  const getProgramName = (id) => programs.find(p => p.id === id)?.name || id;
  const getProgramCode = (id) => programs.find(p => p.id === id)?.code || '';

  return (
    <div>
      <div className="page-header">
        <div>
          <h2 className="page-title">Seat Matrix & Quota</h2>
          <p className="page-subtitle">Configure intake and quota distribution per program</p>
        </div>
        <button className="btn btn-primary" onClick={() => { setError(''); setShowModal(true); }}>+ Configure Seats</button>
      </div>

      <div className="page-body">
        {matrices.length === 0 ? (
          <div className="card">
            <div className="empty-state">
              <div className="empty-state-icon">💺</div>
              <h3>No seat matrix configured yet</h3>
              <p style={{ color: 'var(--text3)', fontSize: 13 }}>Add programs first from Master Setup, then configure seats here.</p>
            </div>
          </div>
        ) : (
          matrices.map(m => {
            const kcetPct = m.quotas.KCET > 0 ? Math.round((m.allocated.KCET / m.quotas.KCET) * 100) : 0;
            const comedkPct = m.quotas.COMEDK > 0 ? Math.round((m.allocated.COMEDK / m.quotas.COMEDK) * 100) : 0;
            const mgmtPct = m.quotas.Management > 0 ? Math.round((m.allocated.Management / m.quotas.Management) * 100) : 0;
            const totalAllocated = m.allocated.KCET + m.allocated.COMEDK + m.allocated.Management;
            const totalPct = m.totalIntake > 0 ? Math.round((totalAllocated / m.totalIntake) * 100) : 0;

            return (
              <div className="card" key={m.id} style={{ marginBottom: 16 }}>
                <div className="card-header">
                  <div>
                    <div className="card-title">
                      {getProgramName(m.programId)}
                      <span className="badge badge-blue" style={{ marginLeft: 8 }}>{getProgramCode(m.programId)}</span>
                    </div>
                    <div className="card-subtitle">AY: {m.academicYear} · Total Intake: {m.totalIntake}</div>
                  </div>
                  <div className="flex-center gap-8">
                    <span style={{ fontSize: 13, color: 'var(--text3)' }}>{totalAllocated}/{m.totalIntake} filled</span>
                    <div style={{ width: 80 }}>
                      <div className="progress-bar-wrap">
                        <div className="progress-bar-fill" style={{
                          width: `${totalPct}%`,
                          background: totalPct >= 90 ? 'var(--danger)' : totalPct >= 60 ? 'var(--warning)' : 'var(--success)'
                        }} />
                      </div>
                    </div>
                    <span style={{ fontSize: 12, color: 'var(--text3)', width: 32 }}>{totalPct}%</span>
                  </div>
                </div>

                <div className="quota-row">
                  {/* KCET */}
                  <div className="quota-pill">
                    <div className="quota-pill-label">KCET</div>
                    <div className={`quota-pill-value ${m.allocated.KCET >= m.quotas.KCET ? 'seats-full' : 'seats-available'}`}>
                      {m.allocated.KCET}
                    </div>
                    <div className="quota-pill-sub">of {m.quotas.KCET} seats</div>
                    <div className="progress-bar-wrap" style={{ marginTop: 6 }}>
                      <div className="progress-bar-fill" style={{
                        width: `${kcetPct}%`,
                        background: kcetPct >= 100 ? 'var(--danger)' : 'var(--accent)'
                      }} />
                    </div>
                    <div style={{ fontSize: 10, color: 'var(--text3)', marginTop: 4 }}>
                      {m.quotas.KCET - m.allocated.KCET} remaining
                    </div>
                  </div>

                  {/* COMEDK */}
                  <div className="quota-pill">
                    <div className="quota-pill-label">COMEDK</div>
                    <div className={`quota-pill-value ${m.allocated.COMEDK >= m.quotas.COMEDK ? 'seats-full' : 'seats-available'}`}>
                      {m.allocated.COMEDK}
                    </div>
                    <div className="quota-pill-sub">of {m.quotas.COMEDK} seats</div>
                    <div className="progress-bar-wrap" style={{ marginTop: 6 }}>
                      <div className="progress-bar-fill" style={{
                        width: `${comedkPct}%`,
                        background: comedkPct >= 100 ? 'var(--danger)' : 'var(--success)'
                      }} />
                    </div>
                    <div style={{ fontSize: 10, color: 'var(--text3)', marginTop: 4 }}>
                      {m.quotas.COMEDK - m.allocated.COMEDK} remaining
                    </div>
                  </div>

                  {/* Management */}
                  <div className="quota-pill">
                    <div className="quota-pill-label">Management</div>
                    <div className={`quota-pill-value ${m.allocated.Management >= m.quotas.Management ? 'seats-full' : 'seats-available'}`}>
                      {m.allocated.Management}
                    </div>
                    <div className="quota-pill-sub">of {m.quotas.Management} seats</div>
                    <div className="progress-bar-wrap" style={{ marginTop: 6 }}>
                      <div className="progress-bar-fill" style={{
                        width: `${mgmtPct}%`,
                        background: mgmtPct >= 100 ? 'var(--danger)' : 'var(--warning)'
                      }} />
                    </div>
                    <div style={{ fontSize: 10, color: 'var(--text3)', marginTop: 4 }}>
                      {m.quotas.Management - m.allocated.Management} remaining
                    </div>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      {showModal && (
        <div className="modal-overlay" onClick={e => e.target === e.currentTarget && setShowModal(false)}>
          <div className="modal">
            <div className="modal-header">
              <span className="modal-title">Configure Seat Matrix</span>
              <button className="btn-close" onClick={() => setShowModal(false)}>×</button>
            </div>
            <div className="modal-body">
              {error && <div className="alert alert-error">⚠ {error}</div>}

              <div className="form-grid mb-16">
                <div className="form-group">
                  <label>Program *</label>
                  <select className="form-control" value={form.programId} onChange={e => setForm(f => ({ ...f, programId: e.target.value }))}>
                    <option value="">Select Program</option>
                    {programs.map(p => <option key={p.id} value={p.id}>{p.name} ({p.code})</option>)}
                  </select>
                </div>
                <div className="form-group">
                  <label>Academic Year *</label>
                  <select className="form-control" value={form.academicYear} onChange={e => setForm(f => ({ ...f, academicYear: e.target.value }))}>
                    <option value="">Select Year</option>
                    {academicYears.map(a => <option key={a.id} value={a.year}>{a.year}</option>)}
                  </select>
                </div>
                <div className="form-group" style={{ gridColumn: '1/-1' }}>
                  <label>Total Intake *</label>
                  <input className="form-control" type="number" min="1" placeholder="e.g. 100" value={form.totalIntake}
                    onChange={e => setForm(f => ({ ...f, totalIntake: e.target.value }))} />
                </div>
              </div>

              <div className="card" style={{ background: 'var(--bg3)', marginBottom: 0 }}>
                <div className="card-header" style={{ marginBottom: 12 }}>
                  <div className="card-title" style={{ fontSize: 13 }}>Quota Distribution</div>
                  <div className={`badge ${quotaError ? 'badge-red' : quotaSum === intakeNum && intakeNum > 0 ? 'badge-green' : 'badge-gray'}`}>
                    Sum: {quotaSum} / {intakeNum || '?'}
                  </div>
                </div>
                {quotaError && <div className="alert alert-warning" style={{ marginBottom: 12 }}>⚠ {quotaError}</div>}
                <div className="form-grid">
                  <div className="form-group">
                    <label>KCET Seats</label>
                    <input className="form-control" type="number" min="0" placeholder="0" value={form.kcet}
                      onChange={e => setForm(f => ({ ...f, kcet: e.target.value }))} />
                  </div>
                  <div className="form-group">
                    <label>COMEDK Seats</label>
                    <input className="form-control" type="number" min="0" placeholder="0" value={form.comedk}
                      onChange={e => setForm(f => ({ ...f, comedk: e.target.value }))} />
                  </div>
                  <div className="form-group">
                    <label>Management Seats</label>
                    <input className="form-control" type="number" min="0" placeholder="0" value={form.management}
                      onChange={e => setForm(f => ({ ...f, management: e.target.value }))} />
                  </div>
                </div>
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn btn-outline" onClick={() => setShowModal(false)}>Cancel</button>
              <button className="btn btn-primary" onClick={handleSave} disabled={saving || !!quotaError || !form.programId || !form.academicYear || !form.totalIntake}>
                {saving ? 'Saving...' : 'Save Matrix'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
