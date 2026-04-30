import React from 'react';
import { PHOTO_BASE } from '../services/api';

const statusClass = {
  Wanted: 'status-wanted',
  Arrested: 'status-arrested',
  'Under Investigation': 'status-investigation',
};

function CriminalTable({ criminals, onEdit, onDelete }) {
  if (!criminals.length) {
    return (
      <div className="empty-state">
        <div className="empty-state-icon">🗃️</div>
        <h3>No Records Found</h3>
        <p>Add the first criminal record using the button above.</p>
      </div>
    );
  }

  return (
    <div className="table-container">
      <table className="table">
        <thead>
          <tr>
            <th>Photo</th>
            <th>ID</th>
            <th>Name</th>
            <th>Age</th>
            <th>Crime Type</th>
            <th>Location</th>
            <th>Status</th>
            <th>Submitted By</th>
            <th>Date Added</th>
            <th>Actions</th>
          </tr>
        </thead>
        <tbody>
          {criminals.map((c) => (
            <tr key={c.id}>
              <td>
                {c.photo_url ? (
                  <img
                    src={`${PHOTO_BASE}${c.photo_url}`}
                    alt={c.name}
                    className="table-photo"
                    onError={(e) => {
                      e.target.style.display = 'none';
                      e.target.nextSibling.style.display = 'flex';
                    }}
                  />
                ) : null}
                <div
                  className="table-photo-placeholder"
                  style={{ display: c.photo_url ? 'none' : 'flex' }}
                >
                  👤
                </div>
              </td>
              <td style={{ color: '#6e7681', fontFamily: 'monospace' }}>
                #{String(c.id).padStart(4, '0')}
              </td>
              <td style={{ fontWeight: 600 }}>{c.name}</td>
              <td style={{ color: '#8b949e' }}>{c.age || '—'}</td>
              <td>
                <span className="crime-badge">{c.crime_type}</span>
              </td>
              <td style={{ color: '#8b949e' }}>
                📍 {c.location}
              </td>
              <td>
                <span className={`status-badge ${statusClass[c.status] || 'status-wanted'}`}>
                  {c.status}
                </span>
              </td>
              <td style={{ fontSize: '12px', maxWidth: 160 }}>
                {c.submitted_by ? (
                  <span style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
                    <span style={{
                      width: 20, height: 20, borderRadius: '50%',
                      background: c.submitted_by.includes('admin') ? 'rgba(230,57,70,0.15)' : 'rgba(56,189,248,0.15)',
                      border: `1px solid ${c.submitted_by.includes('admin') ? '#e63946' : '#38bdf8'}`,
                      display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
                      fontSize: 10, fontWeight: 700, flexShrink: 0,
                      color: c.submitted_by.includes('admin') ? '#e63946' : '#38bdf8',
                    }}>
                      {c.submitted_by.charAt(0).toUpperCase()}
                    </span>
                    <span style={{
                      color: '#8b949e', overflow: 'hidden',
                      textOverflow: 'ellipsis', whiteSpace: 'nowrap',
                    }}>
                      {c.submitted_by}
                    </span>
                  </span>
                ) : (
                  <span style={{ color: '#6e7681' }}>—</span>
                )}
              </td>
              <td style={{ color: '#6e7681', fontSize: '12px', whiteSpace: 'nowrap' }}>
                {new Date(c.created_at).toLocaleDateString()}
              </td>
              <td>
                <div className="table-actions">
                  <button
                    className="btn btn-secondary btn-sm"
                    onClick={() => onEdit(c)}
                    title="Edit record"
                  >
                    ✏️ Edit
                  </button>
                  <button
                    className="btn btn-danger btn-sm"
                    onClick={() => onDelete(c)}
                    title="Delete record"
                  >
                    🗑️ Delete
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default CriminalTable;
