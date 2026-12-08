import { useCallback, useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { DashboardLayout } from '../components/DashboardLayout.jsx';
import { CalendarIcon, PinIcon } from '../components/Icons.jsx';
import { EmptyState, ErrorState, LoadingState } from '../components/StateFeedback.jsx';
import { foundApi, lostApi } from '../services/api.js';
import { formatDate } from '../utils/formatters.js';

export default function MyReportsPage() {
  const location = useLocation();
  const initialTab = location.state?.defaultTab === 'found' ? 'found' : 'lost';
  const bannerMessage = location.state?.successMessage || '';

  const [activeTab, setActiveTab] = useState(initialTab);
  const [lostReports, setLostReports] = useState([]);
  const [foundReports, setFoundReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadMyReports = useCallback(async (signal) => {
    setLoading(true);
    setError('');
    try {
      const [lostRes, foundRes] = await Promise.all([
        lostApi.getMyReports(signal),
        foundApi.getMyReports(signal),
      ]);
      setLostReports(lostRes?.reports || []);
      setFoundReports(foundRes?.reports || []);
    } catch (err) {
      if (err.name !== 'AbortError') {
        setError(err.message || 'Failed to load your reports.');
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    loadMyReports(controller.signal);
    return () => controller.abort();
  }, [loadMyReports]);

  const currentList = activeTab === 'lost' ? lostReports : foundReports;

  return (
    <DashboardLayout
      title="My Reports"
      subtitle="Track the lost and found reports you have submitted."
      actions={
        <div className="topbar-btn-group">
          <Link to="/report-lost" className="btn-secondary btn-sm">
            + Report Lost
          </Link>
          <Link to="/report-found" className="btn-primary btn-sm">
            + Report Found
          </Link>
        </div>
      }
    >
      <div className="my-reports-stack">
        {bannerMessage && (
          <div className="inline-alert inline-alert-success" role="status">
            {bannerMessage}
          </div>
        )}

        <div className="panel-card my-reports-toolbar">
          <div className="type-tabs" role="tablist" aria-label="My reports category">
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'lost'}
              className={`tab-btn ${activeTab === 'lost' ? 'is-active' : ''}`}
              onClick={() => setActiveTab('lost')}
            >
              Lost Reports ({lostReports.length})
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={activeTab === 'found'}
              className={`tab-btn ${activeTab === 'found' ? 'is-active' : ''}`}
              onClick={() => setActiveTab('found')}
            >
              Found Reports ({foundReports.length})
            </button>
          </div>

          <Link to="/my-matches" className="text-link-lime">
            Check My Matches ↗
          </Link>
        </div>

        {loading ? (
          <LoadingState message="Loading your submitted reports..." />
        ) : error ? (
          <ErrorState message={error} onRetry={() => loadMyReports()} />
        ) : currentList.length === 0 ? (
          <EmptyState
            title={`No ${activeTab} reports yet`}
            description={
              activeTab === 'lost'
                ? 'Have you misplaced something? Create a lost item report to start matching.'
                : 'Found an item? Submit a found report so the owner can locate it.'
            }
            action={
              <Link
                to={activeTab === 'lost' ? '/report-lost' : '/report-found'}
                className="btn-primary btn-sm"
              >
                {activeTab === 'lost' ? 'Report Lost Item' : 'Report Found Item'} <span>↗</span>
              </Link>
            }
          />
        ) : (
          <div className="my-reports-list">
            {currentList.map((report) => {
              const itemDate = activeTab === 'lost' ? report.dateLost : report.dateFound;
              return (
                <article key={report._id || report.id} className="panel-card my-report-row">
                  <div className="my-report-main">
                    <div className="my-report-badges">
                      <span className={`type-badge type-${activeTab}`}>
                        {activeTab === 'lost' ? 'LOST' : 'FOUND'}
                      </span>
                      <span className="category-pill">{report.category}</span>
                      <span className={`status-pill status-${report.status || 'active'}`}>
                        {report.status || 'active'}
                      </span>
                    </div>

                    <h3>{report.itemName}</h3>
                    <p className="my-report-desc">{report.description}</p>

                    <div className="my-report-meta">
                      <span>
                        <PinIcon /> {report.location}
                      </span>
                      <span>
                        <CalendarIcon /> {activeTab === 'lost' ? 'Lost on' : 'Found on'}{' '}
                        {formatDate(itemDate)}
                      </span>
                      <span>Submitted {formatDate(report.createdAt)}</span>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
