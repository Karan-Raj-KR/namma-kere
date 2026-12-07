import { useEffect, useMemo, useState } from 'react';
import { api } from '../lib/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { combineDateTime, toDateInput, toTimeInput } from '../lib/format';
import { FormNotice, Modal } from './ui';

function defaultDate() {
  const date = new Date();
  date.setDate(date.getDate() + 7);
  date.setHours(7, 0, 0, 0);
  return date;
}

export default function EventFormModal({ open, onClose, lakes = [], onCreated }) {
  const { user } = useAuth();
  const { push } = useToast();
  const initialDate = useMemo(defaultDate, []);
  const [form, setForm] = useState({
    lake: '',
    title: '',
    description: '',
    date: toDateInput(initialDate),
    time: toTimeInput(initialDate),
    meetingPoint: '',
    capacity: 40,
  });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const assignable = useMemo(() => {
    if (!user) return [];
    if (user.role === 'admin') return lakes;
    return lakes.filter((lake) => lake.official?.id === user.id);
  }, [lakes, user]);

  useEffect(() => {
    if (!open) return;
    setForm((current) => ({ ...current, lake: assignable[0]?.id || '' }));
    setError('');
  }, [open, assignable.length]);

  const update = (key) => (event) => {
    setForm((current) => ({ ...current, [key]: event.target.value }));
  };

  const handleSubmit = async (submitEvent) => {
    submitEvent.preventDefault();
    setError('');

    if (!form.lake) {
      setError('Choose one of your assigned lakes.');
      return;
    }
    if (!form.meetingPoint.trim()) {
      setError('Add a meeting point so people can find you.');
      return;
    }

    setBusy(true);
    try {
      const response = await api('/events', {
        method: 'POST',
        body: {
          lake: form.lake,
          title: form.title,
          description: form.description,
          startsAt: combineDateTime(form.date, form.time),
          meetingPoint: form.meetingPoint,
          capacity: Number(form.capacity),
        },
      });
      push(response.message, 'success');
      onCreated?.(response.event);
      setForm((current) => ({
        ...current,
        title: '',
        description: '',
        meetingPoint: '',
      }));
      onClose();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      eyebrow="Host a cleanup"
      title="Give your lake a morning"
      size="md"
    >
      {assignable.length === 0 ? (
        <FormNotice type="info">
          You need an assigned lake before you can host a cleanup. Ask an admin to assign
          one from the dashboard.
        </FormNotice>
      ) : (
        <form className="form" onSubmit={handleSubmit}>
          <div className="form-grid form-grid--2">
            <label className="field">
              <span>Lake</span>
              <select value={form.lake} onChange={update('lake')}>
                {assignable.map((lake) => (
                  <option key={lake.id} value={lake.id}>
                    {lake.name}
                  </option>
                ))}
              </select>
            </label>
            <label className="field">
              <span>Capacity</span>
              <input
                type="number"
                min="1"
                max="2000"
                value={form.capacity}
                onChange={update('capacity')}
              />
            </label>
          </div>

          <label className="field">
            <span>Title</span>
            <input
              type="text"
              value={form.title}
              onChange={update('title')}
              placeholder="Bellandur bund cleanup"
              maxLength={140}
              required
            />
          </label>

          <label className="field">
            <span>What will happen?</span>
            <textarea
              rows="3"
              value={form.description}
              onChange={update('description')}
              placeholder="Gloves, bags and water will be provided. Wear closed shoes."
              maxLength={1200}
              required
            />
          </label>

          <div className="form-grid form-grid--2">
            <label className="field">
              <span>Date</span>
              <input type="date" value={form.date} onChange={update('date')} required />
            </label>
            <label className="field">
              <span>Start time</span>
              <input type="time" value={form.time} onChange={update('time')} required />
            </label>
          </div>

          <label className="field">
            <span>Meeting point</span>
            <input
              type="text"
              value={form.meetingPoint}
              onChange={update('meetingPoint')}
              placeholder="Northern bund gate, near the apartment junction"
              maxLength={180}
              required
            />
          </label>

          <FormNotice type="error">{error}</FormNotice>

          <div className="modal__actions">
            <button type="button" className="btn btn--ghost" onClick={onClose} disabled={busy}>
              Cancel
            </button>
            <button type="submit" className="btn btn--dark" disabled={busy}>
              {busy ? 'Publishing…' : 'Publish cleanup'}
            </button>
          </div>
        </form>
      )}
    </Modal>
  );
}
