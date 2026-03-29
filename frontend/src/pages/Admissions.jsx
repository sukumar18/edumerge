import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchAdmissions, fetchApplicants, fetchMasterData, fetchSeatMatrices } from '../store';
import api from '../utils/api';

export default function Admissions() {
  const dispatch = useDispatch();
  const { list: admissions } = useSelector(s => s.admissions);
  const { list: applicants } = useSelector(s => s.applicants);
  const { programs, academicYears } = useSelector(s => s.master);
  const { list: matrices } = useSelector(s => s.seatMatrix);
  const { user } = useSelector(s => s.auth);
  const canEdit = user?.role !== 'management';

  const [activeTab, setActiveTab] = useState('allocate');
  const [selectedApplicant, setSelectedApplicant] = useState('');
  const [allocError, setAllocError] = useState('');
  const [allocSuccess, setAllocSuccess] = useState('');
  const [allocating, setAllocating] = useState(false);
  const [confirmingId, setConfirmingId] = useState('');
  const [confirmMsg, setConfirmMsg] = useState({});
  const [seatCheck, setSeatCheck] = useState(null);

  useEffect(() => {
    dispatch(fetchAdmissions());
    dispatch(fetchApplicants());
    dispatch(fetchMasterData());
    dispatch(fetchSeatMatrices());
  }, [dispatch]);

  // Applicants eligible for allocation (status = applied)
  const eligibleApplicants = applicants.filter(a => a.status === 'applied');

  const selected = applicants.find(a => a.id === selectedApplicant);

  // Live seat check when applicant selected
  useEffect(() => {
    if (!selected) { setSeatCheck(null); return; }
    const matrix = matrices.find(m => m.programId === selected.programId && m.academicYear === selected.academicYear);
    if (!matrix) { setSeatCheck(null); return; }
    const q = selected.quotaType;
    const available = matrix.quotas[q] - matrix.allocated[q];
    setSeatCheck({ quota: q, total: matrix.quotas[q], allocated: matrix.allocated[q], available, isAvailable: available > 0 });
  }, [selected, matrices]);

  const getProgramName = id => programs.find(p => p.id === id)?.name || id;

  const handleAllocate = async () => {
    if (!selectedApplicant) return;
    setAllocating(true); setAllocError(''); setAllocSuccess('');
    try {
      const { data } = await api.post('/admissions/allocate', { applicantId: selectedApplicant });
      setAllocSuccess(`Seat allocated successfully! Allocation ID: ${data.allocation.id}`);
      setSelectedApplicant('');
      dispatch(fetchAdmissions());
      dispatch(fetchApplicants());
      dispatch(fetchSeatMatrices());
    } catch (e) { setAllocError(e.response?.data?.error || 'Allocation failed'); }
    finally { setAllocating(false); }
  };

  const handleConfirm = async (allocationId) => {
    setConfirmingId(allocationId);
    setConfirmMsg({});
    try {
      const { data } = await api.post(`/admissions/confirm/${allocationId}`);
      setConfirmMsg({ [allocationId]: { type: 'success', msg: `✓ Confirmed! Admission No: ${data.admissionNumber}` } });
      dispatch(fetchAdmissions());
      dispatch(fetchApplicants());
    } catch (e) {
      setConfirmMsg({ [allocationId]: { type: 'error', msg: e.response?.data?.error || 'Confirmation failed' } });
    }
    finally { setConfirmingId(''); }
  };

  const enrichedAdmissions = admissions.map(a => {
    const applicant = applicants.find(ap => ap.id === a.applicantId);
    const program = programs.find(p => p.id === a.programId);
    return { ...a, applicant, program };
  });

  const allocated = enrichedAdmissions.filter(a => a.status === 'allocated');
  const confirmed = enrichedAdmissions.filter(a => a.status === 'confirmed');

  return (
    <div>
      <div className="page-header">
        <div>
          <h2 className="page-title">Admissions</h2>
          <p className="page-subtitle">Seat allocation & admission confirmation</p>
        </div>
        <div className="flex-center gap-8">
          <span className="badge badge-orange">{allocated.length} pending</span>
          <span className="badge badge-green">{confirmed.length} confirmed</span>
        </div>
      </div>

      <div className="page-body">
        <div className="tabs">
          {canEdit && <button className={`tab-btn ${activeTab === 'allocate' ? 'active' : ''}`} onClick={() => setActiveTab('allocate')}>🪑 Allocate Seat</button>}
          <button className={`tab-btn ${activeTab === 'pending' ? 'active' : ''}`} onClick={() => setActiveTab('pending')}>⏳ Pending Confirmation ({allocated.length})</button>
          <button className={`tab-btn ${activeTab === 'confirmed' ? 'active' : ''}`} onClick={() => setActiveTab('confirmed')}>✅ Confirmed ({confirmed.length})</button>
        </div>

        {/* Allocate Seat */}
        {activeTab === 'allocate' && canEdit && (
          <div className="card" style={{ maxWidth: 560 }}>
            <div className="card-header">
              <div className="card-title">Allocate Seat to Applicant</div>
            </div>

            {allocError && <div className="alert alert-error">⚠ {allocError}</div>}
            {allocSuccess && <div className="alert alert-success">{allocSuccess}</div>}

            <div className="form-group mb-16">
              <label>Select Applicant (status: applied)</label>
              <select className="form-control" value={selectedApplicant} onChange={e => { setSelectedApplicant(e.target.value); setAllocError(''); setAllocSuccess(''); }}>
                <option value="">— Choose applicant —</option>
                {eligibleApplicants.map(a => (
                  <option key={a.id} value={a.id}>
                    {a.firstName} {a.lastName} — {a.quotaType} — {getProgramName(a.programId)}
                  </option>
                ))}
              </select>
              {eligibleApplicants.length === 0 && <p className="text-muted text-sm" style={{ marginTop: 6 }}>No applicants with "applied" status.</p>}
            </div>

            {selected && (
              <div className="card" style={{ background: 'var(--bg3)', marginBottom: 16 }}>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '6px 20px', marginBottom: 12 }}>
                  {[
                    ['Name', `${selected.firstName} ${selected.lastName}`],
                    ['Program', getProgramName(selected.programId)],
                    ['Quota', selected.quotaType],
                    ['Category', selected.category],
                    ['Academic Year', selected.academicYear],
                    ['Entry Type', selected.entryType]
                  ].map(([k, v]) => (
                    <div key={k}>
                      <div style={{ fontSize: 10, color: 'var(--text3)', fontWeight: 600, textTransform: 'uppercase' }}>{k}</div>
                      <div style={{ fontSize: 13 }}>{v}</div>
                    </div>
                  ))}
                </div>

                {seatCheck ? (
                  <div className={`alert ${seatCheck.isAvailable ? 'alert-success' : 'alert-error'}`} style={{ margin: 0 }}>
                    {seatCheck.isAvailable
                      ? `✓ ${seatCheck.available} seat(s) available in ${seatCheck.quota} quota (${seatCheck.allocated}/${seatCheck.total} filled)`
                      : `✗ ${seatCheck.quota} quota is FULL (${seatCheck.allocated}/${seatCheck.total}). Cannot allocate.`
                    }
                  </div>
                ) : (
                  <div className="alert alert-warning" style={{ margin: 0 }}>⚠ No seat matrix found for this program/year combination.</div>
                )}
              </div>
            )}

            <button
              className="btn btn-primary"
              onClick={handleAllocate}
              disabled={!selectedApplicant || allocating || (seatCheck && !seatCheck.isAvailable) || !seatCheck}
            >
              {allocating ? 'Allocating...' : '🔒 Lock Seat & Allocate'}
            </button>
          </div>
        )}

        {/* Pending Confirmation */}
        {activeTab === 'pending' && (
          <div className="card" style={{ padding: 0 }}>
            <div className="table-wrap">
              {allocated.length === 0
                ? <div className="empty-state"><div className="empty-state-icon">⏳</div><h3>No pending confirmations</h3></div>
                : (
                  <table>
                    <thead>
                      <tr>
                        <th>Applicant</th>
                        <th>Program</th>
                        <th>Quota</th>
                        <th>AY</th>
                        <th>Fee Status</th>
                        <th>Docs</th>
                        <th>Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {allocated.map(a => {
                        const docPending = Object.values(a.applicant?.documents || {}).filter(v => v === 'pending').length;
                        const msg = confirmMsg[a.id];
                        return (
                          <React.Fragment key={a.id}>
                            <tr>
                              <td>
                                <div style={{ fontWeight: 600 }}>{a.applicant?.firstName} {a.applicant?.lastName}</div>
                                <div style={{ fontSize: 11, color: 'var(--text3)' }}>{a.applicant?.email}</div>
                              </td>
                              <td className="text-muted">{a.program?.name} ({a.program?.code})</td>
                              <td><span className="badge badge-blue">{a.quota}</span></td>
                              <td className="text-muted">{a.academicYear}</td>
                              <td>
                                <span className={`badge ${a.applicant?.feeStatus === 'paid' ? 'badge-green' : 'badge-red'}`}>
                                  {a.applicant?.feeStatus}
                                </span>
                              </td>
                              <td>
                                {docPending > 0
                                  ? <span className="badge badge-orange">{docPending} pending</span>
                                  : <span className="badge badge-green">✓ Done</span>
                                }
                              </td>
                              <td>
                                {canEdit && (
                                  <button
                                    className="btn btn-success btn-sm"
                                    onClick={() => handleConfirm(a.id)}
                                    disabled={a.applicant?.feeStatus !== 'paid' || confirmingId === a.id}
                                    title={a.applicant?.feeStatus !== 'paid' ? 'Fee must be paid to confirm' : ''}
                                  >
                                    {confirmingId === a.id ? '...' : '✓ Confirm'}
                                  </button>
                                )}
                              </td>
                            </tr>
                            {msg && (
                              <tr>
                                <td colSpan={7} style={{ padding: '0 14px 8px' }}>
                                  <div className={`alert ${msg.type === 'success' ? 'alert-success' : 'alert-error'}`} style={{ margin: 0 }}>
                                    {msg.msg}
                                  </div>
                                </td>
                              </tr>
                            )}
                          </React.Fragment>
                        );
                      })}
                    </tbody>
                  </table>
                )}
            </div>
          </div>
        )}

        {/* Confirmed Admissions */}
        {activeTab === 'confirmed' && (
          <div className="card" style={{ padding: 0 }}>
            <div className="table-wrap">
              {confirmed.length === 0
                ? <div className="empty-state"><div className="empty-state-icon">🎓</div><h3>No confirmed admissions yet</h3></div>
                : (
                  <table>
                    <thead>
                      <tr>
                        <th>Admission No.</th>
                        <th>Applicant</th>
                        <th>Program</th>
                        <th>Quota</th>
                        <th>AY</th>
                        <th>Confirmed On</th>
                      </tr>
                    </thead>
                    <tbody>
                      {confirmed.map(a => (
                        <tr key={a.id}>
                          <td>
                            <code style={{ fontSize: 11, background: 'var(--bg3)', padding: '3px 7px', borderRadius: 5, color: 'var(--success)' }}>
                              {a.admissionNumber}
                            </code>
                          </td>
                          <td>
                            <div style={{ fontWeight: 600 }}>{a.applicant?.firstName} {a.applicant?.lastName}</div>
                            <div style={{ fontSize: 11, color: 'var(--text3)' }}>{a.applicant?.email}</div>
                          </td>
                          <td className="text-muted">{a.program?.name} ({a.program?.code})</td>
                          <td><span className="badge badge-blue">{a.quota}</span></td>
                          <td className="text-muted">{a.academicYear}</td>
                          <td className="text-muted">{a.confirmedAt ? new Date(a.confirmedAt).toLocaleString() : '-'}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
