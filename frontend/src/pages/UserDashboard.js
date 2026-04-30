import React, { useState, useEffect, useCallback, useRef } from 'react';
import Navbar from '../components/Navbar';
import CriminalCard from '../components/CriminalCard';
import CriminalForm from '../components/CriminalForm';
import { criminalsAPI } from '../services/api';

function UserDashboard({ user, onLogout }) {
  const [criminals, setCriminals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [filterCrime, setFilterCrime] = useState('');
  const [filterStatus, setFilterStatus] = useState('');
  const [showReportForm, setShowReportForm] = useState(false);
  const [formLoading, setFormLoading] = useState(false);
  const [toast, setToast] = useState(null);
  const debounceRef = useRef(null);

  const showToast = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 4000);
  };

  const fetchCriminals = useCallback(async (name, crime, status) => {
    setLoading(true);
    try {
      const params = {};
      if (name?.trim()) params.name = name;
      if (crime) params.crime_type = crime;
      if (status) params.status = status;
      const res = await criminalsAPI.getAll(params);
      setCriminals(res.data);
    } catch {
      setCriminals([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchCriminals('', '', '');
  }, [fetchCriminals]);

  const handleSearchChange = (e) => {
    const val = e.target.value;
    setSearchQuery(val);
    clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => {
      fetchCriminals(val, filterCrime, filterStatus);
    }, 300);
  };

  const handleCrimeFilter = (e) => {
    setFilterCrime(e.target.value);
    fetchCriminals(searchQuery, e.target.value, filterStatus);
  };

  const handleStatusFilter = (e) => {
    setFilterStatus(e.target.value);
    fetchCriminals(searchQuery, filterCrime, e.target.value);
  };

  const clearFilters = () => {
    setSearchQuery('');
    setFilterCrime('');
    setFilterStatus('');
    fetchCriminals('', '', '');
  };

  const handleReportSubmit = async (formData) => {
    setFormLoading(true);
    try {
      await criminalsAPI.create(formData);
      setShowReportForm(false);
      showToast('Report submitted successfully! The admin can now review it.');
      fetchCriminals(searchQuery, filterCrime, filterStatus);
    } catch (err) {
      showToast(err.response?.data?.error || 'Failed to submit report.', 'error');
    } finally {
      setFormLoading(false);
    }
  };

  const hasFilters = searchQuery || filterCrime || filterStatus;

  const stats = {
    total: criminals.length,
    wanted: criminals.filter((c) => c.status === 'Wanted').length,
    arrested: criminals.filter((c) => c.status === 'Arrested').length,
  };

  return (
    <div className="page-container">
      <Navbar user={user} onLogout={onLogout} />

      {/* Toast */}
      {toast && (
        <div className="toast-container">
          <div className={`toast toast-${toast.type}`} onClick={() => setToast(null)}>
            <span>{toast.type === 'success' ? '✅' : '❌'}</span>
            <span>{toast.message}</span>
          </div>
        </div>
      )}

      <div className="page-content">
        <div className="page-header" style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
          <div>
            <h1 className="page-title">Criminal Database</h1>
            <p className="page-subtitle">Search the database or submit a new criminal report</p>
          </div>
          <button
            className="btn btn-primary"
            onClick={() => setShowReportForm(true)}
            style={{ flexShrink: 0 }}
          >
            + Submit a Report
          </button>
        </div>

        {/* Submit Report Banner (shown when no records and no filters) */}
        {!loading && criminals.length === 0 && !hasFilters && (
          <div style={{
            background: 'rgba(230,57,70,0.07)',
            border: '1px solid rgba(230,57,70,0.2)',
            borderRadius: 12,
            padding: '20px 24px',
            marginBottom: 24,
            display: 'flex',
            alignItems: 'center',
            gap: 16,
          }}>
            <span style={{ fontSize: 36 }}>📋</span>
            <div>
              <div style={{ fontWeight: 700, color: '#e6edf3', marginBottom: 4 }}>
                Help grow the database
              </div>
              <div style={{ fontSize: 13, color: '#8b949e' }}>
                Know of a criminal record? Submit a report and the admin will be notified.
              </div>
            </div>
            <button
              className="btn btn-primary"
              onClick={() => setShowReportForm(true)}
              style={{ marginLeft: 'auto', flexShrink: 0 }}
            >
              Submit Report
            </button>
          </div>
        )}

        {/* Stats */}
        <div className="stats-grid" style={{ gridTemplateColumns: 'repeat(3, 1fr)', marginBottom: 24 }}>
          <div className="stat-card">
            <div className="stat-icon">📋</div>
            <div className="stat-value">{loading ? '—' : stats.total}</div>
            <div className="stat-label">Records Found</div>
          </div>
          <div className="stat-card">
            <div className="stat-icon">🚨</div>
            <div className="stat-value" style={{ color: '#f85149' }}>
              {loading ? '—' : stats.wanted}
            </div>
            <div className="stat-label">Wanted</div>
          </div>
          <div className="stat-card">
            <div className="stat-icon">🔒</div>
            <div className="stat-value" style={{ color: '#3fb950' }}>
              {loading ? '—' : stats.arrested}
            </div>
            <div className="stat-label">Arrested</div>
          </div>
        </div>

        {/* Search & Filters */}
        <div className="search-section">
          <div className="search-bar">
            <span className="search-icon">🔍</span>
            <input
              type="text"
              className="search-input"
              placeholder="Search criminals by name..."
              value={searchQuery}
              onChange={handleSearchChange}
            />
          </div>

          <div className="filters-row">
            <select className="filter-select" value={filterCrime} onChange={handleCrimeFilter}>
              <option value="">All Crime Types</option>
              {['Theft', 'Fraud', 'Assault', 'Cybercrime', 'Other'].map((t) => (
                <option key={t} value={t}>{t}</option>
              ))}
            </select>

            <select className="filter-select" value={filterStatus} onChange={handleStatusFilter}>
              <option value="">All Statuses</option>
              {['Wanted', 'Arrested', 'Under Investigation'].map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>

            {hasFilters && (
              <button className="btn btn-secondary btn-sm" onClick={clearFilters}>
                ✕ Clear All
              </button>
            )}
          </div>
        </div>

        {/* Results count */}
        {!loading && (
          <div className="results-info">
            <p className="results-count">
              {hasFilters ? (
                <>Showing <strong>{criminals.length}</strong> result{criminals.length !== 1 ? 's' : ''}</>
              ) : (
                <><strong>{criminals.length}</strong> total record{criminals.length !== 1 ? 's' : ''} in database</>
              )}
            </p>
          </div>
        )}

        {/* Cards Grid */}
        {loading ? (
          <div style={{ display: 'flex', justifyContent: 'center', padding: 80 }}>
            <div className="spinner"></div>
          </div>
        ) : criminals.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-icon">{hasFilters ? '🔍' : '🗃️'}</div>
            <h3>{hasFilters ? 'No Results Found' : 'Database is Empty'}</h3>
            <p>
              {hasFilters
                ? 'Try different search terms or remove filters.'
                : 'No criminal records yet. Be the first to submit one!'}
            </p>
            {hasFilters ? (
              <button className="btn btn-secondary" onClick={clearFilters} style={{ marginTop: 16 }}>
                Clear Search
              </button>
            ) : (
              <button className="btn btn-primary" onClick={() => setShowReportForm(true)} style={{ marginTop: 16 }}>
                + Submit a Report
              </button>
            )}
          </div>
        ) : (
          <div className="cards-grid">
            {criminals.map((criminal) => (
              <CriminalCard key={criminal.id} criminal={criminal} />
            ))}
          </div>
        )}
      </div>

      {/* Submit Report Modal */}
      {showReportForm && (
        <div
          className="modal-overlay"
          onClick={(e) => e.target === e.currentTarget && setShowReportForm(false)}
        >
          <div className="modal">
            <div className="modal-header">
              <div>
                <h2 className="modal-title">📋 Submit a Criminal Report</h2>
                <p style={{ fontSize: 12, color: '#8b949e', marginTop: 3 }}>
                  Submitted by: <strong style={{ color: '#38bdf8' }}>{user.email}</strong>
                </p>
              </div>
              <button className="modal-close" onClick={() => setShowReportForm(false)}>×</button>
            </div>
            <div className="modal-body">
              <CriminalForm
                onSubmit={handleReportSubmit}
                onCancel={() => setShowReportForm(false)}
                initialData={null}
                loading={formLoading}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default UserDashboard;
