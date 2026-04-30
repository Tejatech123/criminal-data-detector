import React, { useState, useEffect, useRef } from 'react';
import { PHOTO_BASE } from '../services/api';

const CRIME_TYPES = ['Theft', 'Fraud', 'Assault', 'Cybercrime', 'Other'];
const STATUSES = ['Wanted', 'Arrested', 'Under Investigation'];

const defaultForm = {
  name: '',
  age: '',
  crime_type: 'Theft',
  location: '',
  status: 'Wanted',
};

function CriminalForm({ onSubmit, onCancel, initialData, loading }) {
  const [form, setForm] = useState(defaultForm);
  const [photo, setPhoto] = useState(null);
  const [preview, setPreview] = useState(null);
  const fileRef = useRef();

  useEffect(() => {
    if (initialData) {
      setForm({
        name: initialData.name || '',
        age: initialData.age || '',
        crime_type: initialData.crime_type || 'Theft',
        location: initialData.location || '',
        status: initialData.status || 'Wanted',
      });
      if (initialData.photo_url) {
        setPreview(`${PHOTO_BASE}${initialData.photo_url}`);
      }
    } else {
      setForm(defaultForm);
      setPhoto(null);
      setPreview(null);
    }
  }, [initialData]);

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setPhoto(file);
    const reader = new FileReader();
    reader.onloadend = () => setPreview(reader.result);
    reader.readAsDataURL(file);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const formData = new FormData();
    Object.entries(form).forEach(([key, val]) => {
      if (val !== '' && val !== null) formData.append(key, val);
    });
    if (photo) formData.append('photo', photo);
    onSubmit(formData);
  };

  return (
    <form onSubmit={handleSubmit}>
      <div className="form-grid">
        <div className="form-group">
          <label className="form-label">Full Name *</label>
          <input
            type="text"
            name="name"
            className="form-control"
            placeholder="Enter full name"
            value={form.name}
            onChange={handleChange}
            required
            autoFocus
          />
        </div>

        <div className="form-group">
          <label className="form-label">Age</label>
          <input
            type="number"
            name="age"
            className="form-control"
            placeholder="Enter age"
            value={form.age}
            onChange={handleChange}
            min="1"
            max="120"
          />
        </div>

        <div className="form-group">
          <label className="form-label">Crime Type *</label>
          <select
            name="crime_type"
            className="form-control"
            value={form.crime_type}
            onChange={handleChange}
            required
          >
            {CRIME_TYPES.map((t) => (
              <option key={t} value={t}>{t}</option>
            ))}
          </select>
        </div>

        <div className="form-group">
          <label className="form-label">Status *</label>
          <select
            name="status"
            className="form-control"
            value={form.status}
            onChange={handleChange}
            required
          >
            {STATUSES.map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
        </div>
      </div>

      <div className="form-group">
        <label className="form-label">Location *</label>
        <input
          type="text"
          name="location"
          className="form-control"
          placeholder="City, State / Country"
          value={form.location}
          onChange={handleChange}
          required
        />
      </div>

      <div className="form-group">
        <label className="form-label">Photo (optional)</label>
        <div
          className="file-upload-area"
          onClick={() => fileRef.current.click()}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => e.key === 'Enter' && fileRef.current.click()}
        >
          <input
            ref={fileRef}
            type="file"
            accept="image/*"
            onChange={handleFileChange}
          />
          {preview ? (
            <>
              <img src={preview} alt="Preview" className="file-preview" />
              <p className="file-upload-text">Click to change photo</p>
            </>
          ) : (
            <>
              <div className="file-upload-icon">📷</div>
              <p className="file-upload-text">Click to upload photo (max 5MB)</p>
            </>
          )}
        </div>
      </div>

      <div className="modal-footer" style={{ padding: '0', marginTop: '8px' }}>
        <button type="button" className="btn btn-secondary" onClick={onCancel} disabled={loading}>
          Cancel
        </button>
        <button type="submit" className="btn btn-primary" disabled={loading}>
          {loading ? (
            <>
              <span className="spinner" style={{ width: 14, height: 14, borderWidth: 2 }}></span>
              Saving...
            </>
          ) : initialData ? 'Update Record' : 'Save Record'}
        </button>
      </div>
    </form>
  );
}

export default CriminalForm;
