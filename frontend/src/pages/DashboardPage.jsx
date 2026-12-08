import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { DashboardLayout } from '../components/DashboardLayout.jsx';
import { SparkIcon } from '../components/Icons.jsx';
import { EmptyState, ErrorState, LoadingState } from '../components/StateFeedback.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { foundApi, lostApi, matchesApi } from '../services/api.js';
import { formatDate, getMatchConfidenceLabel } from '../utils/formatters.js';

export default function DashboardPage() {
  const { user } = useAuth();
  const toast = useToast();

  const [lostReports, setLostReports] = useState([]);
  const [foundReports, setFoundReports] = useState([]);
  const [matches, setMatches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [runningMatch, setRunningMatch] = useState(false);

  const loadDashboardData = useCallback(async (signal) => {
    setLoading(true);
    setError('');
    try {
      const [lostRes, foundRes, matchRes] = await Promise.all([
        lostApi.getMyReports(signal),
        foundApi.getMyReports(signal),
        matchesApi.getMyMatches(signal),
      ]);

      setLostReports(lostRes?.reports || []);
      setFoundReports(foundRes?.reports || []);
      setMatches(matchRes?.matches || []);
    } catch (err) {
      if (err.name !== 'AbortError') {
        setError(err.message || 'Failed to load dashboard data.');
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    loadDashboardData(controller.signal);
    return () => controller.abort();
  }, [loadDashboardData]);

  const handleRunMatching = async () => {
    setRunningMatch(true);
    try {
      const res = await matchesApi.find();
      toast.success(
        `${res?.message || 'Matching complete.'} (${res?.totalMatches ?? 0} match${
          res?.totalMatches === 1 ? '' : 'es'
        } evaluated)`
      );
      await loadDashboardData();
    } catch (err) {
      toast.error(err.message || 'Unable to run matching right now.');
    } finally {
      setRunningMatch(false);
    }
  };

  const recentCombinedReports = [
    ...lostReports.map((r) => ({ ...r, _type: 'lost' })),
    ...foundReports.map((r) => ({ ...r, _type: 'found' })),
  ]
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    .slice(0, 5);

  const recentMatches = matches.slice(0, 4);

  const activeLostCount = lostReports.filter((r) => r.status === 'active').length;
  const activeFoundCount = foundReports.filter((r) => r.status === 'active').length;

  return (
    <DashboardLayout
      title={`Welcome back, ${user?.name || 'Member'}`}
      subtitle="Overview of your lost reports, found reports, and intelligent match suggestions."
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
      {loading ? (
        <LoadingState message="Loading your dashboard..." />
      ) : error ? (
        <ErrorState message={error} onRetry={() => loadDashboardData()} />
      ) : (
        <div className="dashboard-stack">
          {/* Overview Stats */}
          <section className="stats-grid" aria-label="Account summary">
            <div className="stat-card">
              <span className="stat-label">MY LOST REPORTS</span>
              <strong className="stat-value">{lostReports.length}</strong>
              <small className="stat-sub">{activeLostCount} active</small>
            </div>

            <div className="stat-card">
              <span className="stat-label">MY FOUND REPORTS</span>
              <strong className="stat-value">{foundReports.length}</strong>
              <small className="stat-sub">{activeFoundCount} active</small>
            </div>

            <div className="stat-card stat-card-accent">
              <span className="stat-label">POTENTIAL MATCHES</span>
              <strong className="stat-value">{matches.length}</strong>
              <small className="stat-sub">Requires ownership verification</small>
            </div>
          </section>

          {/* Quick Actions */}
          <section className="panel-card">
            <div className="panel-header">
              <div>
                <h2>Quick Actions</h2>
                <p>Submit a new report, browse community items, or run the matching engine.</p>
              </div>
            </div>

            <div className="quick-actions-grid">
              <Link to="/report-lost" className="quick-action-tile">
                <span className="qa-badge type-lost">LOST</span>
                <strong>Report a Lost Item</strong>
                <small>Create a detailed lost report with private verification details.</small>
              </Link>

              <Link to="/report-found" className="quick-action-tile">
                <span className="qa-badge type-found">FOUND</span>
                <strong>Report a Found Item</strong>
                <small>Log something you found so its owner can recognize it.</small>
              </Link>

              <Link to="/browse" className="quick-action-tile">
                <span className="qa-badge qa-neutral">BROWSE</span>
                <strong>Browse Active Reports</strong>
                <small>Search and filter active lost and found items across Back2You.</small>
              </Link>

              <button
                type="button"
                className="quick-action-tile quick-action-btn"
                onClick={handleRunMatching}
                disabled={runningMatch}
              >
                <span className="qa-badge qa-lime">
                  <SparkIcon /> ENGINE
                </span>
                <strong>{runningMatch ? 'Running Matcher...' : 'Find Potential Matches'}</strong>
                <small>Compare active lost and found reports for similarity.</small>
              </button>
            </div>
          </section>

          {/* Recent Reports & Recent Matches */}
          <section className="dashboard-two-col">
            <div className="panel-card">
              <div className="panel-header">
                <div>
                  <h2>Recent Reports</h2>
                  <p>Your latest lost and found submissions.</p>
                </div>
                <Link to="/my-reports" className="text-link-lime">
                  View all ↗
                </Link>
              </div>

              {recentCombinedReports.length === 0 ? (
                <EmptyState
                  title="No reports submitted yet"
                  description="When you report a lost or found item, it will appear here."
                  action={
                    <Link to="/report-lost" className="btn-secondary btn-sm">
                      Create First Report
                    </Link>
                  }
                />
              ) : (
                <ul className="compact-list">
                  {recentCombinedReports.map((item) => (
                    <li key={`${item._type}-${item._id}`} className="compact-list-item">
                      <div className="compact-item-main">
                        <div className="compact-item-top">
                          <span className={`type-badge type-${item._type}`}>
                            {item._type === 'lost' ? 'LOST' : 'FOUND'}
                          </span>
                          <span className={`status-pill status-${item.status || 'active'}`}>
                            {item.status || 'active'}
                          </span>
                        </div>
                        <strong>{item.itemName}</strong>
                        <small>
                          {item.category} · {item.location}
                        </small>
                      </div>
                      <span className="compact-item-date">
                        {formatDate(item.createdAt)}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div className="panel-card">
              <div className="panel-header">
                <div>
                  <h2>Recent Matches</h2>
                  <p>Possible connections detected by Back2You.</p>
                </div>
                <Link to="/my-matches" className="text-link-lime">
                  View all ↗
                </Link>
              </div>

              {recentMatches.length === 0 ? (
                <EmptyState
                  title="No matches found yet"
                  description="Run the matching engine once lost and found reports are active."
                  action={
                    <button
                      type="button"
                      className="btn-secondary btn-sm"
                      onClick={handleRunMatching}
                      disabled={runningMatch}
                    >
                      {runningMatch ? 'Matching...' : 'Run Matching Now'}
                    </button>
                  }
                />
              ) : (
                <ul className="compact-list">
                  {recentMatches.map((match) => (
                    <li key={match._id} className="compact-list-item">
                      <div className="compact-item-main">
                        <div className="compact-item-top">
                          <span className="score-pill">{match.score}% match</span>
                          <span className={`status-pill status-${match.status || 'potential'}`}>
                            {match.status}
                          </span>
                        </div>
                        <strong>
                          {match.lostReport?.itemName || 'Lost item'} ↔{' '}
                          {match.foundReport?.itemName || 'Found item'}
                        </strong>
                        <small>{getMatchConfidenceLabel(match.score)}</small>
                      </div>
                      <Link to="/my-matches" className="card-detail-link">
                        Inspect ↗
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </section>
        </div>
      )}
    </DashboardLayout>
  );
}
