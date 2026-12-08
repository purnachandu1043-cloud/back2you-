import { useState } from 'react';
import { formatDate, isValidHttpUrl } from '../utils/formatters.js';
import { CalendarIcon, PinIcon } from './Icons.jsx';

export function ReportCard({ report, type, onSelect, showStatus = true }) {
  const [imgFailed, setImgFailed] = useState(false);

  const reportType = type || (report.dateLost ? 'lost' : 'found');
  const itemDate = report.dateLost || report.dateFound || report.createdAt;
  const hasValidImage = !imgFailed && isValidHttpUrl(report.imageUrl);

  return (
    <article
      className={`report-card ${onSelect ? 'is-clickable' : ''}`}
      onClick={onSelect ? () => onSelect(report, reportType) : undefined}
    >
      {hasValidImage && (
        <div className="report-card-media">
          <img
            src={report.imageUrl}
            alt={report.itemName}
            loading="lazy"
            onError={() => setImgFailed(true)}
          />
        </div>
      )}

      <div className="report-card-body">
        <div className="report-card-top">
          <span className={`type-badge type-${reportType}`}>
            {reportType === 'lost' ? 'LOST' : 'FOUND'}
          </span>
          <span className="category-pill">{report.category}</span>
        </div>

        <h3 className="report-card-title">{report.itemName}</h3>

        {report.description && (
          <p className="report-card-desc">{report.description}</p>
        )}

        <div className="report-card-meta">
          <span>
            <PinIcon /> {report.location}
          </span>
          <span>
            <CalendarIcon /> {reportType === 'lost' ? 'Lost' : 'Found'} {formatDate(itemDate)}
          </span>
        </div>

        <div className="report-card-footer">
          {showStatus && (
            <span className={`status-pill status-${report.status || 'active'}`}>
              {report.status || 'active'}
            </span>
          )}
          {onSelect && (
            <button
              type="button"
              className="card-detail-link"
              onClick={(e) => {
                e.stopPropagation();
                onSelect(report, reportType);
              }}
            >
              View details ↗
            </button>
          )}
        </div>
      </div>
    </article>
  );
}
