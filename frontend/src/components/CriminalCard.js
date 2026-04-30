import React from 'react';
import { PHOTO_BASE } from '../services/api';

const statusClass = {
  Wanted: 'status-wanted',
  Arrested: 'status-arrested',
  'Under Investigation': 'status-investigation',
};

const crimeIcons = {
  Theft: '🔓',
  Fraud: '💳',
  Assault: '⚡',
  Cybercrime: '💻',
  Other: '⚠️',
};

function CriminalCard({ criminal }) {
  const { name, age, crime_type, location, status, photo_url } = criminal;

  return (
    <div className="criminal-card">
      {photo_url ? (
        <img
          src={`${PHOTO_BASE}${photo_url}`}
          alt={name}
          className="criminal-card-photo"
          onError={(e) => {
            e.target.style.display = 'none';
            e.target.nextSibling.style.display = 'flex';
          }}
        />
      ) : null}
      <div
        className="criminal-card-photo-placeholder"
        style={{ display: photo_url ? 'none' : 'flex' }}
      >
        👤
      </div>

      <div className="criminal-card-body">
        <h3 className="criminal-card-name">{name}</h3>

        <div className="criminal-card-info">
          <div className="criminal-card-info-row">
            <span className="criminal-card-info-icon">{crimeIcons[crime_type] || '⚠️'}</span>
            <span className="crime-badge">{crime_type}</span>
          </div>

          <div className="criminal-card-info-row">
            <span className="criminal-card-info-icon">📍</span>
            <span>{location}</span>
          </div>

          {age && (
            <div className="criminal-card-info-row">
              <span className="criminal-card-info-icon">🎂</span>
              <span>Age: {age}</span>
            </div>
          )}
        </div>
      </div>

      <div className="criminal-card-footer">
        <span className={`status-badge ${statusClass[status] || 'status-wanted'}`}>{status}</span>
        <span style={{ fontSize: '11px', color: '#6e7681' }}>
          #{String(criminal.id).padStart(4, '0')}
        </span>
      </div>
    </div>
  );
}

export default CriminalCard;
