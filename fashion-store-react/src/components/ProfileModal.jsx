import React, { useEffect, useState } from 'react';
import { X, User, Mail, Phone, MapPin, KeyRound, Save, CalendarDays } from 'lucide-react';

const emptyForm = (u) => ({
  name: u.name || '',
  email: u.email || '',
  phone: u.phone || '',
  gender: u.gender || '',
  dob: u.dob || '',
  street1: u.street1 || '',
  street2: u.street2 || '',
  city: u.city || '',
  state: u.state || 'Telangana',
  pincode: u.pincode || '',
  password: ''
});

export default function ProfileModal({ isOpen, onClose, user, takenEmails = [], onSave }) {
  const [form, setForm] = useState(emptyForm(user));
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (isOpen) {
      setForm(emptyForm(user));
      setErrors({});
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen]);

  if (!isOpen) return null;

  const set = (key) => (e) => setForm({ ...form, [key]: e.target.value });

  const validate = () => {
    const err = {};
    if (form.name.trim().length < 2) err.name = 'Please enter your full name';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) err.email = 'Enter a valid email address';
    else if (takenEmails.includes(form.email.trim().toLowerCase())) err.email = 'This email is already used by another account';
    const digits = form.phone.replace(/\D/g, '');
    if (form.phone.trim() && (digits.length < 10 || digits.length > 13)) err.phone = 'Enter a valid phone number';
    if (form.pincode.trim() && !/^\d{6}$/.test(form.pincode.trim())) err.pincode = 'PIN code must be 6 digits';
    if (form.password && form.password.length < 6) err.password = 'Password must be at least 6 characters';
    setErrors(err);
    return Object.keys(err).length === 0;
  };

  const submit = (e) => {
    e.preventDefault();
    if (!validate()) return;
    onSave({
      ...form,
      name: form.name.trim(),
      email: form.email.trim().toLowerCase(),
      phone: form.phone.trim(),
      street1: form.street1.trim(),
      street2: form.street2.trim(),
      city: form.city.trim(),
      state: form.state.trim(),
      pincode: form.pincode.trim()
    });
    onClose();
  };

  const field = (key, label, props = {}) => (
    <div className={`pf-field ${errors[key] ? 'has-error' : ''}`}>
      <label>{label}</label>
      <input value={form[key]} onChange={set(key)} {...props} />
      {errors[key] && <small>{errors[key]}</small>}
    </div>
  );

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-card profile-modal animate-pop" onClick={(e) => e.stopPropagation()}>
        <button type="button" className="modal-close-btn" onClick={onClose}>
          <X size={20} />
        </button>

        <div className="pf-banner">
          <div className="pf-avatar">{(form.name || user.name).charAt(0).toUpperCase()}</div>
          <div>
            <h2>My Profile</h2>
            <p>
              {user.name} • {user.email}
              {user.joined ? ` • Member since ${user.joined}` : ''}
            </p>
          </div>
        </div>

        <form onSubmit={submit} noValidate>
          <section className="pf-section">
            <h4><User size={16} /> Personal Information</h4>
            <div className="pf-grid">
              {field('name', 'Full Name *', { type: 'text', placeholder: 'Priya Sharma' })}
              <div className="pf-field">
                <label>Gender</label>
                <select value={form.gender} onChange={set('gender')}>
                  <option value="">Select</option>
                  <option>Female</option>
                  <option>Male</option>
                  <option>Other</option>
                  <option>Prefer not to say</option>
                </select>
              </div>
              <div className="pf-field">
                <label><CalendarDays size={12} /> Date of Birth</label>
                <input type="date" value={form.dob} onChange={set('dob')} max={new Date().toISOString().slice(0, 10)} />
              </div>
            </div>
          </section>

          <section className="pf-section">
            <h4><Mail size={16} /> Contact Details</h4>
            <div className="pf-grid two">
              {field('email', 'Email Address *', { type: 'email', placeholder: 'you@example.com' })}
              {field('phone', 'Phone Number', { type: 'tel', placeholder: '+91 98765 43210' })}
            </div>
          </section>

          <section className="pf-section">
            <h4><MapPin size={16} /> Delivery Address</h4>
            <div className="pf-grid two">
              {field('street1', 'House No / Street', { type: 'text', placeholder: 'Flat 301, Lotus Residency' })}
              {field('street2', 'Landmark / Area', { type: 'text', placeholder: 'Road No. 4, Near Metro' })}
            </div>
            <div className="pf-grid">
              {field('city', 'City / Town', { type: 'text', placeholder: 'Hyderabad' })}
              {field('state', 'State', { type: 'text' })}
              {field('pincode', 'PIN Code', { type: 'text', inputMode: 'numeric', maxLength: 6, placeholder: '500072' })}
            </div>
            <p className="pf-hint">This address is pre-filled automatically at checkout.</p>
          </section>

          <section className="pf-section">
            <h4><KeyRound size={16} /> Security</h4>
            <div className="pf-grid two">
              {field('password', 'New Password', { type: 'password', placeholder: 'Leave blank to keep current', autoComplete: 'new-password' })}
            </div>
          </section>

          <div className="pf-actions">
            <button type="button" className="pf-cancel" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn-primary-gradient">
              <Save size={16} /> Save Changes
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
