import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { fetchMasterData } from '../store';
import api from '../utils/api';

const TABS = ['Institutions', 'Campuses', 'Departments', 'Programs', 'Academic Years'];

export default function MasterSetup() {
  const dispatch = useDispatch();
  const { institutions, campuses, departments, programs, academicYears, loading } = useSelector(s => s.master);
  const [activeTab, setActiveTab] = useState('Institutions');
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({});
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => { dispatch(fetchMasterData()); }, [dispatch]);

  const resetForm = () => { setForm({}); setError(''); };
  const openModal = () => { resetForm(); setShowModal(true); };

  const handleSave = async () => {
    setSaving(true); setError('');
    try {
      const endpoints = {
        Institutions: '/master/institutions',
        Campuses: '/master/campuses',
        Departments: '/master/departments',
        Programs: '/master/programs',
        'Academic Years': '/master/academic-years'
      };
      await api.post(endpoints[activeTab], form);
      dispatch(fetchMasterData());
      setShowModal(false);
    } catch (e) { setError(e.response?.data?.error || 'Save failed'); }
    finally { setSaving(false); }
  };

  const handleDelete = async (endpoint, id) => {
    if (!window.confirm('Delete this item?')) return;
    try { await api.delete(`${endpoint}/${id}`); dispatch(fetchMasterData()); }
    catch (e) { alert(e.response?.data?.error || 'Delete failed'); }
  };

  const renderTable = () => {
    switch (activeTab) {
      case 'Institutions':
        return (
          <table>
            <thead><tr><th>Name</th><th>Code</th><th>Address</th><th>Action</th></tr></thead>
            <tbody>
              {institutions.length === 0
                ? <tr><td colSpan={4}><div className="empty-state"><div className="empty-state-icon">🏛️</div><h3>No institutions yet</h3></div></td></tr>
                : institutions.map(i => (
                  <tr key={i.id}>
                    <td>{i.name}</td>
                    <td><span className="badge badge-blue">{i.code}</span></td>
                    <td className="text-muted">{i.address || '-'}</td>
                    <td><button className="btn btn-danger btn-xs" onClick={() => handleDelete('/master/institutions', i.id)}>Delete</button></td>
                  </tr>
                ))}
            </tbody>
          </table>
        );
      case 'Campuses':
        return (
          <table>
            <thead><tr><th>Name</th><th>Institution</th><th>Location</th><th>Action</th></tr></thead>
            <tbody>
              {campuses.length === 0
                ? <tr><td colSpan={4}><div className="empty-state"><div className="empty-state-icon">🏫</div><h3>No campuses yet</h3></div></td></tr>
                : campuses.map(c => {
                  const inst = institutions.find(i => i.id === c.institutionId);
                  return (
                    <tr key={c.id}>
                      <td>{c.name}</td>
                      <td className="text-muted">{inst?.name || '-'}</td>
                      <td className="text-muted">{c.location || '-'}</td>
                      <td><button className="btn btn-danger btn-xs" onClick={() => handleDelete('/master/campuses', c.id)}>Delete</button></td>
                    </tr>
                  );
                })}
            </tbody>
          </table>
        );
      case 'Departments':
        return (
          <table>
            <thead><tr><th>Name</th><th>Campus</th><th>Action</th></tr></thead>
            <tbody>
              {departments.length === 0
                ? <tr><td colSpan={3}><div className="empty-state"><div className="empty-state-icon">🏢</div><h3>No departments yet</h3></div></td></tr>
                : departments.map(d => {
                  const campus = campuses.find(c => c.id === d.campusId);
                  return (
                    <tr key={d.id}>
                      <td>{d.name}</td>
                      <td className="text-muted">{campus?.name || '-'}</td>
                      <td><button className="btn btn-danger btn-xs" onClick={() => handleDelete('/master/departments', d.id)}>Delete</button></td>
                    </tr>
                  );
                })}
            </tbody>
          </table>
        );
      case 'Programs':
        return (
          <table>
            <thead><tr><th>Name</th><th>Code</th><th>Department</th><th>Course</th><th>Entry</th><th>Mode</th><th>Action</th></tr></thead>
            <tbody>
              {programs.length === 0
                ? <tr><td colSpan={7}><div className="empty-state"><div className="empty-state-icon">📚</div><h3>No programs yet</h3></div></td></tr>
                : programs.map(p => {
                  const dept = departments.find(d => d.id === p.departmentId);
                  return (
                    <tr key={p.id}>
                      <td>{p.name}</td>
                      <td><span className="badge badge-blue">{p.code}</span></td>
                      <td className="text-muted">{dept?.name || '-'}</td>
                      <td><span className="badge badge-green">{p.courseType}</span></td>
                      <td className="text-muted">{p.entryType}</td>
                      <td className="text-muted">{p.admissionMode}</td>
                      <td><button className="btn btn-danger btn-xs" onClick={() => handleDelete('/master/programs', p.id)}>Delete</button></td>
                    </tr>
                  );
                })}
            </tbody>
          </table>
        );
      case 'Academic Years':
        return (
          <table>
            <thead><tr><th>Year</th><th>Created</th></tr></thead>
            <tbody>
              {academicYears.length === 0
                ? <tr><td colSpan={2}><div className="empty-state"><div className="empty-state-icon">📅</div><h3>No academic years yet</h3></div></td></tr>
                : academicYears.map(a => (
                  <tr key={a.id}>
                    <td><span className="badge badge-blue">{a.year}</span></td>
                    <td className="text-muted">{new Date(a.createdAt).toLocaleDateString()}</td>
                  </tr>
                ))}
            </tbody>
          </table>
        );
      default: return null;
    }
  };

  const renderForm = () => {
    switch (activeTab) {
      case 'Institutions':
        return (
          <div className="form-grid">
            <div className="form-group">
              <label>Institution Name *</label>
              <input className="form-control" placeholder="e.g. RV College of Engineering" value={form.name || ''} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} />
            </div>
            <div className="form-group">
              <label>Code *</label>
              <input className="form-control" placeholder="e.g. RVCE" value={form.code || ''} onChange={e => setForm(f => ({ ...f, code: e.target.value.toUpperCase() }))} />
            </div>
            <div className="form-group" style={{ gridColumn: '1/-1' }}>
              <label>Address</label>
              <input className="form-control" placeholder="City, State" value={form.address || ''} onChange={e => setForm(f => ({ ...f, address: e.target.value }))} />
            </div>
          </div>
        );
      case 'Campuses':
        return (
          <div className="form-grid">
            <div className="form-group">
              <label>Campus Name *</label>
              <input className="form-control" placeholder="Main Campus" value={form.name || ''} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} />
            </div>
            <div className="form-group">
              <label>Institution *</label>
              <select className="form-control" value={form.institutionId || ''} onChange={e => setForm(f => ({ ...f, institutionId: e.target.value }))}>
                <option value="">Select Institution</option>
                {institutions.map(i => <option key={i.id} value={i.id}>{i.name}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label>Location</label>
              <input className="form-control" placeholder="Bangalore" value={form.location || ''} onChange={e => setForm(f => ({ ...f, location: e.target.value }))} />
            </div>
          </div>
        );
      case 'Departments':
        return (
          <div className="form-grid">
            <div className="form-group">
              <label>Department Name *</label>
              <input className="form-control" placeholder="e.g. Computer Science" value={form.name || ''} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} />
            </div>
            <div className="form-group">
              <label>Campus *</label>
              <select className="form-control" value={form.campusId || ''} onChange={e => setForm(f => ({ ...f, campusId: e.target.value }))}>
                <option value="">Select Campus</option>
                {campuses.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
              </select>
            </div>
          </div>
        );
      case 'Programs':
        return (
          <div className="form-grid">
            <div className="form-group">
              <label>Program Name *</label>
              <input className="form-control" placeholder="Computer Science & Engineering" value={form.name || ''} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} />
            </div>
            <div className="form-group">
              <label>Code *</label>
              <input className="form-control" placeholder="CSE" value={form.code || ''} onChange={e => setForm(f => ({ ...f, code: e.target.value.toUpperCase() }))} />
            </div>
            <div className="form-group">
              <label>Department *</label>
              <select className="form-control" value={form.departmentId || ''} onChange={e => setForm(f => ({ ...f, departmentId: e.target.value }))}>
                <option value="">Select Department</option>
                {departments.map(d => <option key={d.id} value={d.id}>{d.name}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label>Course Type *</label>
              <select className="form-control" value={form.courseType || ''} onChange={e => setForm(f => ({ ...f, courseType: e.target.value }))}>
                <option value="">Select</option>
                <option value="UG">UG</option>
                <option value="PG">PG</option>
              </select>
            </div>
            <div className="form-group">
              <label>Entry Type *</label>
              <select className="form-control" value={form.entryType || ''} onChange={e => setForm(f => ({ ...f, entryType: e.target.value }))}>
                <option value="">Select</option>
                <option value="Regular">Regular</option>
                <option value="Lateral">Lateral</option>
              </select>
            </div>
            <div className="form-group">
              <label>Admission Mode *</label>
              <select className="form-control" value={form.admissionMode || ''} onChange={e => setForm(f => ({ ...f, admissionMode: e.target.value }))}>
                <option value="">Select</option>
                <option value="Government">Government</option>
                <option value="Management">Management</option>
                <option value="Both">Both</option>
              </select>
            </div>
          </div>
        );
      case 'Academic Years':
        return (
          <div className="form-group">
            <label>Academic Year *</label>
            <input className="form-control" placeholder="2026" value={form.year || ''} onChange={e => setForm(f => ({ ...f, year: e.target.value }))} />
          </div>
        );
      default: return null;
    }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h2 className="page-title">Master Setup</h2>
          <p className="page-subtitle">Configure institution, programs and academic structure</p>
        </div>
        <button className="btn btn-primary" onClick={openModal}>+ Add {activeTab.slice(0, -1)}</button>
      </div>

      <div className="page-body">
        <div className="tabs">
          {TABS.map(t => <button key={t} className={`tab-btn ${activeTab === t ? 'active' : ''}`} onClick={() => setActiveTab(t)}>{t}</button>)}
        </div>

        <div className="card" style={{ padding: 0 }}>
          <div className="table-wrap" style={{ padding: 0 }}>
            {loading ? <p style={{ padding: 20 }} className="text-muted">Loading...</p> : renderTable()}
          </div>
        </div>
      </div>

      {showModal && (
        <div className="modal-overlay" onClick={e => e.target === e.currentTarget && setShowModal(false)}>
          <div className="modal">
            <div className="modal-header">
              <span className="modal-title">Add {activeTab.slice(0, -1)}</span>
              <button className="btn-close" onClick={() => setShowModal(false)}>×</button>
            </div>
            <div className="modal-body">
              {error && <div className="alert alert-error">⚠ {error}</div>}
              {renderForm()}
            </div>
            <div className="modal-footer">
              <button className="btn btn-outline" onClick={() => setShowModal(false)}>Cancel</button>
              <button className="btn btn-primary" onClick={handleSave} disabled={saving}>
                {saving ? 'Saving...' : 'Save'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
