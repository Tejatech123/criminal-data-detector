import React, { useState, useEffect, useCallback } from 'react';
import Navbar from '../components/Navbar';
import CriminalTable from '../components/CriminalTable';
import CriminalForm from '../components/CriminalForm';
import { criminalsAPI } from '../services/api';

function Toast({ toasts, removeToast }) {
  return (
    <div className="toast-container">
      {toasts.map((t) => (
        <div key={t.id} className={`toast toast-${t.type}`} onClick={() => removeToast(t.id)}>
          <span>{t.type === 'success' ? '✅' : '❌'}</span>
          <span>{t.message}</span>
        </div>
      ))}
    </div>
  );
}

function AdminDashboard({ user, onLogout }) {
  const [criminals, setCriminals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [formLoading, setFormLoading] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [editData, setEditData] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [toasts, setToasts] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterCrime, setFilterCrime] = useState('');
  const [filterStatus, setFilterStatus] = useState('');

  const addToast = (message, type = 'success') => {
    const id = Date.now();
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => removeToast(id), 4000);
  };

  const removeToast = (id) => setToasts((prev) => prev.filter((t) => t.id !== id));

  const fetchCriminals = useCallback(async () => {
    setLoading(true);
    try {
      const params = {};
      if (searchQuery.trim()) params.name = searchQuery;
      if (filterCrime) params.crime_type = filterCrime;
      if (filterStatus) params.status = filterStatus;
      const res = await criminalsAPI.getAll(params);
      setCriminals(res.data);
    } catch {
      addToast('Failed to load records.', 'error');
    } finally {
      setLoading(false);
    }
  }, [searchQuery, filterCrime, filterStatus]);

  useEffect(() => {
    fetchCriminals();
  }, [fetchCriminals]);

  const handleAdd = () => {
    setEditData(null);
    setShowForm(true);
  };

  const handleEdit = (criminal) => {
    setEditData(criminal);
    setShowForm(true);
  };

  const handleFormSubmit = async (formData) => {
    setFormLoading(true);
    try {
      if (editData) {
        await criminalsAPI.update(editData.id, formData);
        addToast('Criminal record updated successfully.');
      } else {
        await criminalsAPI.create(formData);
        addToast('Criminal record added successfully.');
      }
      setShowForm(false);
      setEditData(null);
      fetchCriminals();
    } catch (err) {
      addToast(err.response?.data?.error || 'Failed to save record.', 'error');
    } finally {
      setFormLoading(false);
    }
  };

  const handleDeleteConfirm = async () => {
    if (!deleteTarget) return;
    try {
      await criminalsAPI.delete(deleteTarget.id);
      addToast(`"${deleteTarget.name}" deleted successfully.`);
      setDeleteTarget(null);
      fetchCriminals();
    } catch {
      addToast('Failed to delete record.', 'error');
    }
  };

  const stats = {
    total: criminals.length,
    wanted: criminals.filter((c) => c.status === 'Wanted').length,
    arrested: criminals.filter((c) => c.status === 'Arrested').length,
    investigating: criminals.filter((c) => c.status === 'Under Investigation').length,
  };

  return (
    <div className="page-container">
      <Navbar user={user} onLogout={onLogout} />
      <Toast toasts={toasts} removeToast={removeToast} />

      <div className="page-content">
        <div className="page-header">
          <h1 className="page-title">Admin Dashboard</h1>
          <p className="page-subtitle">Manage and monitor all criminal records in the database</p>
        </div>

        {/* Stats */}
        <div className="stats-grid">
          <div className="stat-card">
            <div className="stat-icon">🗃️</div>
            <div className="stat-value">{stats.total}</div>
            <div className="stat-label">Total Records</div>
          </div>
          <div className="stat-card">
            <div className="stat-icon">🚨</div>
            <div className="stat-value" style={{ color: '#f85149' }}>{stats.wanted}</div>
            <div className="stat-label">Wanted</div>
          </div>
          <div className="stat-card">
            <div className="stat-icon">🔒</div>
            <div className="stat-value" style={{ color: '#3fb950' }}>{stats.arrested}</div>
            <div className="stat-label">Arrested</div>
          </div>
          <div className="stat-card">
            <div className="stat-icon">🔎</div>
            <div className="stat-value" style={{ color: '#d29922' }}>{stats.investigating}</div>
            <div className="stat-label">Investigating</div>
          </div>
        </div>

        {/* Search & Filters */}
        <div className="search-section">
          <div className="search-bar">
            <span className="search-icon">🔍</span>
            <input
              type="text"
              className="search-input"
              placeholder="Search by name..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
          <div className="filters-row">
            <select
              className="filter-select"
              value={filterCrime}
              onChange={(e) => setFilterCrime(e.target.value)}
            >
              <option value="">All Crime Types</option>
              {['Theft', 'Fraud', 'Assault', 'Cybercrime', 'Other'].map((t) => (
                <option key={t} value={t}>{t}</option>
              ))}
            </select>
            <select
              className="filter-select"
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
            >
              <option value="">All Statuses</option>
              {['Wanted', 'Arrested', 'Under Investigation'].map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
            {(searchQuery || filterCrime || filterStatus) && (
              <button
                className="btn btn-secondary btn-sm"
                onClick={() => { setSearchQuery(''); setFilterCrime(''); setFilterStatus(''); }}
              >
                Clear Filters
              </button>
            )}
          </div>
        </div>

        {/* Records Table */}
        <div className="card">
          <div className="card-header">
            <span className="card-title">
              Criminal Records
              {!loading && (
                <span style={{ color: '#8b949e', fontWeight: 400, marginLeft: 8 }}>
                  ({criminals.length})
                </span>
              )}
            </span>
            <button className="btn btn-primary" onClick={handleAdd}>
              + Add Record
            </button>
          </div>
          <div className="card-body" style={{ padding: 0 }}>
            {loading ? (
              <div style={{ padding: 60, textAlign: 'center' }}>
                <div className="spinner" style={{ margin: '0 auto' }}></div>
              </div>
            ) : (
              <CriminalTable
                criminals={criminals}
                onEdit={handleEdit}
                onDelete={setDeleteTarget}
              />
            )}
          </div>
        </div>
      </div>

      {/* Add/Edit Modal */}
      {showForm && (
        <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && setShowForm(false)}>
          <div className="modal">
            <div className="modal-header">
              <h2 className="modal-title">
                {editData ? '✏️ Edit Criminal Record' : '➕ Add Criminal Record'}
              </h2>
              <button className="modal-close" onClick={() => setShowForm(false)}>×</button>
            </div>
            <div className="modal-body">
              <CriminalForm
                onSubmit={handleFormSubmit}
                onCancel={() => setShowForm(false)}
                initialData={editData}
                loading={formLoading}
              />
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deleteTarget && (
        <div className="modal-overlay" onClick={(e) => e.target === e.currentTarget && setDeleteTarget(null)}>
          <div className="modal" style={{ maxWidth: 420 }}>
            <div className="modal-header">
              <h2 className="modal-title">Confirm Deletion</h2>
              <button className="modal-close" onClick={() => setDeleteTarget(null)}>×</button>
            </div>
            <div className="modal-body">
              <div className="confirm-dialog">
                <div className="confirm-dialog-icon">⚠️</div>
                <h3>Delete Record?</h3>
                <p>
                  Are you sure you want to permanently delete the record for{' '}
                  <strong style={{ color: '#e6edf3' }}>{deleteTarget.name}</strong>?
                  This action cannot be undone.
                </p>
              </div>
            </div>
            <div className="modal-footer">
              <button className="btn btn-secondary" onClick={() => setDeleteTarget(null)}>
                Cancel
              </button>
              <button className="btn btn-danger" onClick={handleDeleteConfirm}>
                🗑️ Delete Permanently
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default AdminDashboard;
