import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchApplicants, fetchMasterData } from '../store';
import api from '../utils/api';

const DOC_KEYS = ['tenthMarksheet', 'twelfthMarksheet', 'transferCertificate', 'casteCertificate', 'allotmentLetter'];
const DOC_LABELS = {
  tenthMarksheet: '10th Marksheet',
  twelfthMarksheet: '12th Marksheet',
  transferCertificate: 'Transfer Certificate',
  casteCertificate: 'Caste Certificate',
  allotmentLetter: 'Allotment Letter'
};

const STATUS_BADGE = { applied: 'badge-blue', allocated: 'badge-orange', confirmed: 'badge-green', rejected: 'badge-red' };
const FEE_BADGE = { pending: 'badge-red', paid: 'badge-green' };
const DOC_BADGE = { pending: 'badge-red', submitted: 'badge-orange', verified: 'badge-green' };

export default function Applicants() {
  const dispatch = useDispatch();
  const { list: applicants, loading } = useSelector(s => s.applicants);
  const { programs, academicYears } = useSelector(s => s.master);
  const { user } = useSelector(s => s.auth);
  const canEdit = user?.role !== 'management';

  const [showAdd, setShowAdd] = useState(false);
  const [showDetail, setShowDetail] = useState(null);
  const [form, setForm] = useState({});
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const [search, setSearch] = useState('');
  const [filterStatus, setFilterStatus] = useState('');
  const [filterQuota, setFilterQuota] = useState('');

  useEffect(() => {
    dispatch(fetchApplicants());
    dispatch(fetchMasterData());
  }, [dispatch]);

  const filtered = applicants.filter(a => {
    const name = `${a.firstName} ${a.lastName}`.toLowerCase();
    const matchSearch = !search || name.includes(search.toLowerCase()) || a.email?.includes(search.toLowerCase());
    const matchStatus = !filterStatus || a.status === filterStatus;
    const matchQuota = !filterQuota || a.quotaType === filterQuota;
    return matchSearch && matchStatus && matchQuota;
  });

  const handleAdd = async () => {
    setSaving(true); setError('');
    try {
      await api.post('/applicants', form);
      dispatch(fetchApplicants());
      setShowAdd(false);
      setForm({});
    } catch (e) { setError(e.response?.data?.error || 'Failed to create applicant'); }
    finally { setSaving(false); }
  };

  const handleDocUpdate = async (applicantId, key, value) => {
    try {
      await api.patch(`/applicants/${applicantId}/documents`, { documents: { [key]: value } });
      dispatch(fetchApplicants());
      // refresh detail if open
      if (showDetail?.id === applicantId) {
        const updated = { ...showDetail, documents: { ...showDetail.documents, [key]: value } };
        setShowDetail(updated);
      }
    } catch (e) { alert(e.response?.data?.error || 'Update failed'); }
  };

  const handleFeeUpdate = async (applicantId, feeStatus) => {
    try {
      await api.patch(`/applicants/${applicantId}/fee`, { feeStatus });
      dispatch(fetchApplicants());
      if (showDetail?.id === applicantId) setShowDetail({ ...showDetail, feeStatus });
    } catch (e) { alert(e.response?.data?.error || 'Update failed'); }
  };

  const getProgramName = id => programs.find(p => p.id === id)?.name || id;

  return (
    <div>
      <div className="page-header">
        <div>
          <h2 className="page-title">Applicants</h2>
          <p className="page-subtitle">{applicants.length} total · {filtered.length} shown</p>
        </div>
        {canEdit && <button className="btn btn-primary" onClick={() => { setError(''); setForm({}); setShowAdd(true); }}>+ New Applicant</button>}
      </div>

      <div className="page-body">
        {/* Filters */}
        <div className="card" style={{ padding: '14px 20px', marginBottom: 16 }}>
          <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
            <input className="form-control" placeholder="Search by name or email..." style={{ flex: 2, minWidth: 200 }}
              value={search} onChange={e => setSearch(e.target.value)} />
            <select className="form-control" style={{ flex: 1, minWidth: 140 }} value={filterStatus} onChange={e => setFilterStatus(e.target.value)}>
              <option value="">All Status</option>
              <option value="applied">Applied</option>
              <option value="allocated">Allocated</option>
              <option value="confirmed">Confirmed</option>
            </select>
            <select className="form-control" style={{ flex: 1, minWidth: 140 }} value={filterQuota} onChange={e => setFilterQuota(e.target.value)}>
              <option value="">All Quotas</option>
              <option value="KCET">KCET</option>
              <option value="COMEDK">COMEDK</option>
              <option value="Management">Management</option>
            </select>
          </div>
        </div>

        <div className="card" style={{ padding: 0 }}>
          <div className="table-wrap">
            {loading ? <p style={{ padding: 20 }} className="text-muted">Loading...</p>
              : filtered.length === 0
                ? <div className="empty-state"><div className="empty-state-icon">👥</div><h3>No applicants found</h3></div>
                : (
                  <table>
                    <thead>
                      <tr>
                        <th>Name</th>
                        <th>Program</th>
                        <th>Quota</th>
                        <th>Category</th>
                        <th>Documents</th>
                        <th>Fee</th>
                        <th>Status</th>
                        <th>Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filtered.map(a => {
                        const docPending = Object.values(a.documents || {}).filter(v => v === 'pending').length;
                        return (
                          <tr key={a.id}>
                            <td>
                              <div style={{ fontWeight: 600 }}>{a.firstName} {a.lastName}</div>
                              <div style={{ fontSize: 11, color: 'var(--text3)' }}>{a.email}</div>
                            </td>
                            <td className="text-muted" style={{ maxWidth: 140, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                              {getProgramName(a.programId)}
                            </td>
                            <td><span className="badge badge-blue">{a.quotaType}</span></td>
                            <td><span className="badge badge-gray">{a.category}</span></td>
                            <td>
                              {docPending > 0
                                ? <span className="badge badge-red">{docPending} pending</span>
                                : <span className="badge badge-green">✓ Complete</span>}
                            </td>
                            <td><span className={`badge ${FEE_BADGE[a.feeStatus]}`}>{a.feeStatus}</span></td>
                            <td><span className={`badge ${STATUS_BADGE[a.status]}`}>{a.status}</span></td>
                            <td>
                              <button className="btn btn-outline btn-xs" onClick={() => setShowDetail(a)}>View</button>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                )}
          </div>
        </div>
      </div>

      {/* Add Applicant Modal */}
      {showAdd && (
        <div className="modal-overlay" onClick={e => e.target === e.currentTarget && setShowAdd(false)}>
          <div className="modal" style={{ maxWidth: 680 }}>
            <div className="modal-header">
              <span className="modal-title">New Applicant</span>
              <button className="btn-close" onClick={() => setShowAdd(false)}>×</button>
            </div>
            <div className="modal-body">
              {error && <div className="alert alert-error">⚠ {error}</div>}
              <div className="form-grid" style={{ marginBottom: 16 }}>
                <div className="form-group">
                  <label>First Name *</label>
                  <input className="form-control" value={form.firstName || ''} onChange={e => setForm(f => ({ ...f, firstName: e.target.value }))} />
                </div>
                <div className="form-group">
                  <label>Last Name *</label>
                  <input className="form-control" value={form.lastName || ''} onChange={e => setForm(f => ({ ...f, lastName: e.target.value }))} />
                </div>
                <div className="form-group">
                  <label>Email *</label>
                  <input className="form-control" type="email" value={form.email || ''} onChange={e => setForm(f => ({ ...f, email: e.target.value }))} />
                </div>
                <div className="form-group">
                  <label>Phone *</label>
                  <input className="form-control" value={form.phone || ''} onChange={e => setForm(f => ({ ...f, phone: e.target.value }))} />
                </div>
                <div className="form-group">
                  <label>Date of Birth</label>
                  <input className="form-control" type="date" value={form.dob || ''} onChange={e => setForm(f => ({ ...f, dob: e.target.value }))} />
                </div>
                <div className="form-group">
                  <label>Gender</label>
                  <select className="form-control" value={form.gender || ''} onChange={e => setForm(f => ({ ...f, gender: e.target.value }))}>
                    <option value="">Select</option>
                    <option>Male</option><option>Female</option><option>Other</option>
                  </select>
                </div>
                <div className="form-group">
                  <label>Category *</label>
                  <select className="form-control" value={form.category || ''} onChange={e => setForm(f => ({ ...f, category: e.target.value }))}>
                    <option value="">Select</option>
                    <option value="GM">GM</option><option value="SC">SC</option><option value="ST">ST</option>
                    <option value="OBC">OBC</option><option value="EWS">EWS</option>
                  </select>
                </div>
                <div className="form-group">
                  <label>Entry Type *</label>
                  <select className="form-control" value={form.entryType || ''} onChange={e => setForm(f => ({ ...f, entryType: e.target.value }))}>
                    <option value="">Select</option>
                    <option value="Regular">Regular</option><option value="Lateral">Lateral</option>
                  </select>
                </div>
                <div className="form-group">
                  <label>Quota Type *</label>
                  <select className="form-control" value={form.quotaType || ''} onChange={e => setForm(f => ({ ...f, quotaType: e.target.value }))}>
                    <option value="">Select</option>
                    <option value="KCET">KCET</option><option value="COMEDK">COMEDK</option><option value="Management">Management</option>
                  </select>
                </div>
                <div className="form-group">
                  <label>Program *</label>
                  <select className="form-control" value={form.programId || ''} onChange={e => setForm(f => ({ ...f, programId: e.target.value }))}>
                    <option value="">Select Program</option>
                    {programs.map(p => <option key={p.id} value={p.id}>{p.name} ({p.code})</option>)}
                  </select>
                </div>
                <div className="form-group">
                  <label>Academic Year *</label>
                  <select className="form-control" value={form.academicYear || ''} onChange={e => setForm(f => ({ ...f, academicYear: e.target.value }))}>
                    <option value="">Select Year</option>
                    {academicYears.map(a => <option key={a.id} value={a.year}>{a.year}</option>)}
                  </select>
                </div>
                {(form.quotaType === 'KCET' || form.quotaType === 'COMEDK') && (
                  <div className="form-group">
                    <label>Allotment Number *</label>
                    <input className="form-control" placeholder="Govt allotment number" value={form.allotmentNumber || ''} onChange={e => setForm(f => ({ ...f, allotmentNumber: e.target.value }))} />
                  </div>
                )}
                <div className="form-group">
                  <label>Qualifying Exam</label>
                  <input className="form-control" placeholder="e.g. KCET 2026" value={form.qualifyingExam || ''} onChange={e => setForm(f => ({ ...f, qualifyingExam: e.target.value }))} />
                </div>
                <div className="form-group">
                  <label>Marks / Score</label>
                  <input className="form-control" placeholder="e.g. 180" value={form.marks || ''} onChange={e => setForm(f => ({ ...f, marks: e.target.value }))} />
                </div>
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn btn-outline" onClick={() => setShowAdd(false)}>Cancel</button>
              <button className="btn btn-primary" onClick={handleAdd} disabled={saving}>
                {saving ? 'Creating...' : 'Create Applicant'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Detail Modal */}
      {showDetail && (
        <div className="modal-overlay" onClick={e => e.target === e.currentTarget && setShowDetail(null)}>
          <div className="modal" style={{ maxWidth: 620 }}>
            <div className="modal-header">
              <span className="modal-title">{showDetail.firstName} {showDetail.lastName}</span>
              <button className="btn-close" onClick={() => setShowDetail(null)}>×</button>
            </div>
            <div className="modal-body">
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '6px 20px', marginBottom: 20 }}>
                {[
                  ['Email', showDetail.email], ['Phone', showDetail.phone],
                  ['Category', showDetail.category], ['Entry Type', showDetail.entryType],
                  ['Quota', showDetail.quotaType], ['Program', getProgramName(showDetail.programId)],
                  ['AY', showDetail.academicYear], ['Allotment #', showDetail.allotmentNumber || '-'],
                  ['Marks', showDetail.marks || '-'], ['Qualifying Exam', showDetail.qualifyingExam || '-']
                ].map(([k, v]) => (
                  <div key={k}>
                    <div style={{ fontSize: 10, color: 'var(--text3)', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.05em' }}>{k}</div>
                    <div style={{ fontSize: 13, color: 'var(--text)' }}>{v}</div>
                  </div>
                ))}
              </div>

              <div className="section-divider" />

              {/* Documents */}
              <div style={{ marginBottom: 16 }}>
                <div className="card-title" style={{ marginBottom: 12, fontSize: 13 }}>📄 Document Checklist</div>
                {DOC_KEYS.map(key => (
                  <div key={key} className="flex-between" style={{ padding: '8px 0', borderBottom: '1px solid var(--border)' }}>
                    <span style={{ fontSize: 13 }}>{DOC_LABELS[key]}</span>
                    {canEdit
                      ? (
                        <select
                          className="form-control"
                          style={{ width: 130 }}
                          value={showDetail.documents?.[key] || 'pending'}
                          onChange={e => handleDocUpdate(showDetail.id, key, e.target.value)}
                        >
                          <option value="pending">Pending</option>
                          <option value="submitted">Submitted</option>
                          <option value="verified">Verified</option>
                        </select>
                      )
                      : <span className={`badge ${DOC_BADGE[showDetail.documents?.[key] || 'pending']}`}>{showDetail.documents?.[key] || 'pending'}</span>
                    }
                  </div>
                ))}
              </div>

              {/* Fee Status */}
              <div className="flex-between" style={{ padding: '10px 0' }}>
                <span style={{ fontWeight: 600 }}>💳 Fee Status</span>
                {canEdit
                  ? (
                    <select
                      className="form-control"
                      style={{ width: 130 }}
                      value={showDetail.feeStatus}
                      onChange={e => handleFeeUpdate(showDetail.id, e.target.value)}
                    >
                      <option value="pending">Pending</option>
                      <option value="paid">Paid</option>
                    </select>
                  )
                  : <span className={`badge ${FEE_BADGE[showDetail.feeStatus]}`}>{showDetail.feeStatus}</span>
                }
              </div>

              <div className="section-divider" />
              <div className="flex-center gap-8">
                <span style={{ fontSize: 12, color: 'var(--text3)' }}>Status:</span>
                <span className={`badge ${STATUS_BADGE[showDetail.status]}`}>{showDetail.status}</span>
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn btn-outline" onClick={() => setShowDetail(null)}>Close</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
