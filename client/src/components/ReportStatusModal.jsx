import { useEffect, useState } from 'react';
import { api } from '../lib/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import { nextStatuses, STATUS_LABELS } from '../lib/format';
import { FormNotice, Modal, StatusPill } from './ui';

const HELP = {
  open: 'Reopen the issue so it appears in the active queue again.',
  verified: 'Confirm that the issue is real and on the lake. Citizens will see this.',
  in_progress: 'Action has started. Add what is being done and by whom.',
  resolved: 'The issue is fixed. This note closes the public timeline.',
  rejected: 'Close the report because it is not a lake issue. Explain why.',
};

export default function ReportStatusModal({ report, open, onClose, onUpdated }) {
  const { user } = useAuth();
  const { push } = useToast();
  const [status, setStatus] = useState('');
  const [note, setNote] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const options = report ? nextStatuses(report.status, user?.role) : [];

  useEffect(() => {
    if (!open || !report) return;
    setStatus(options[0] || '');
    setNote('');
    setError('');
  }, [open, report?.id]);

  if (!report) return null;

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');

    if (!status) {
      setError('Choose the next status.');
      return;
    }
    if (['resolved', 'rejected'].includes(status) && note.trim().length < 5) {
      setError('Add a short note so citizens know what happened.');
      return;
    }

    setBusy(true);
    try {
      const response = await api(`/reports/${report.id}/status`, {
        method: 'PATCH',
        body: { status, note: note.trim() },
      });
      push(response.message, 'success');
      onUpdated?.(response.report);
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
      eyebrow="Official action"
      title="Move this report forward"
      size="sm"
    >
      <div className="status-modal__current">
        <div>
          <p className="mini-label">Current status</p>
          <StatusPill status={report.status} />
        </div>
        <p className="status-modal__report">{report.title}</p>
      </div>

      {options.length === 0 ? (
        <FormNotice type="info">
          This report is already closed. An admin can reopen it if needed.
        </FormNotice>
      ) : (
        <form className="form" onSubmit={handleSubmit}>
          <label className="field">
            <span>Next status</span>
            <select value={status} onChange={(event) => setStatus(event.target.value)}>
              {options.map((option) => (
                <option key={option} value={option}>
                  {STATUS_LABELS[option]}
                </option>
              ))}
            </select>
            {status && <small className="field__hint">{HELP[status]}</small>}
          </label>

          <label className="field">
            <span>
              Public note {['resolved', 'rejected'].includes(status) && <em>required</em>}
            </span>
            <textarea
              rows="4"
              value={note}
              onChange={(event) => setNote(event.target.value)}
              placeholder="What did you find or do? Keep it clear for neighbours."
              maxLength={600}
            />
            <small className="field__hint">{note.length}/600</small>
          </label>

          <FormNotice type="error">{error}</FormNotice>

          <div className="modal__actions">
            <button type="button" className="btn btn--ghost" onClick={onClose} disabled={busy}>
              Cancel
            </button>
            <button type="submit" className="btn btn--dark" disabled={busy}>
              {busy ? 'Saving…' : 'Update report'}
            </button>
          </div>
        </form>
      )}
    </Modal>
  );
}
