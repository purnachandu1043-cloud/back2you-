import { useEffect, useState } from 'react';
import { foundApi, lostApi } from '../services/api.js';
import { formatDate, isValidHttpUrl } from '../utils/formatters.js';
import { CalendarIcon, CloseIcon, PinIcon } from './Icons.jsx';

export function ReportDetailModal({ item, type, onClose }) {
  const [detail, setDetail] = useState(item);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [imgFailed, setImgFailed] = useState(false);

  const reportId = item?._id || item?.id;
  const reportType = type || (item?.dateLost ? 'lost' : 'found');

  useEffect(() => {
    setDetail(item);
    setImgFailed(false);
    if (!reportId) return;

    const controller = new AbortController();
    setLoading(true);
    setError('');

    const fetchDetail =
      reportType === 'lost'
        ? lostApi.getById(reportId, controller.signal)
        : foundApi.getById(reportId, controller.signal);

    fetchDetail
      .then((res) => {
        if (res?.report) setDetail(res.report);
      })
      .catch((err) => {
        if (err.name !== 'AbortError') {
          setError(err.message || 'Could not load latest report details.');
        }
      })
      .finally(() => setLoading(false));

    return () => controller.abort();
  }, [item, reportId, reportType]);

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  if (!item) return null;

  const current = detail || item;
  const itemDate = current.dateLost || current.dateFound;
  const hasImage = !imgFailed && isValidHttpUrl(current.imageUrl);

  return (
    <div className="modal-overlay" role="dialog" aria-modal="true" aria-labelledby="modal-item-title" onClick={onClose}>
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div className="modal-badges">
            <span className={`type-badge type-${reportType}`}>
              {reportType === 'lost' ? 'LOST ITEM' : 'FOUND ITEM'}
            </span>
            <span className="category-pill">{current.category}</span>
            <span className={`status-pill status-${current.status || 'active'}`}>
              {current.status || 'active'}
            </span>
          </div>
          <button type="button" className="modal-close-btn" onClick={onClose} aria-label="Close modal">
            <CloseIcon />
          </button>
        </div>

        <h2 id="modal-item-title" className="modal-title">{current.itemName}</h2>

        {loading && <p className="modal-loading">Refreshing report details...</p>}
        {error && <p className="inline-alert inline-alert-error">{error}</p>}

        {hasImage && (
          <div className="modal-image-wrap">
            <img
              src={current.imageUrl}
              alt={current.itemName}
              onError={() => setImgFailed(true)}
            />
          </div>
        )}

        <div className="modal-section">
          <span className="modal-label">DESCRIPTION</span>
          <p className="modal-desc">{current.description}</p>
        </div>

        <div className="modal-meta-grid">
          <div className="modal-meta-box">
            <span className="modal-label">LOCATION</span>
            <strong>
              <PinIcon /> {current.location}
            </strong>
          </div>
          <div className="modal-meta-box">
            <span className="modal-label">{reportType === 'lost' ? 'DATE LOST' : 'DATE FOUND'}</span>
            <strong>
              <CalendarIcon /> {formatDate(itemDate)}
            </strong>
          </div>
          <div className="modal-meta-box">
            <span className="modal-label">REPORTED ON</span>
            <strong>{formatDate(current.createdAt)}</strong>
          </div>
          <div className="modal-meta-box">
            <span className="modal-label">PRIVACY</span>
            <strong>Identifying details kept private</strong>
          </div>
        </div>
      </div>
    </div>
  );
}
