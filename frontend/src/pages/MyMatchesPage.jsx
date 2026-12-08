import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { DashboardLayout } from '../components/DashboardLayout.jsx';
import { CalendarIcon, PinIcon, SparkIcon } from '../components/Icons.jsx';
import { EmptyState, ErrorState, LoadingState } from '../components/StateFeedback.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { matchesApi } from '../services/api.js';
import { formatDate, getMatchConfidenceLabel } from '../utils/formatters.js';

export default function MyMatchesPage() {
  const toast = useToast();

  const [matches, setMatches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [runningMatch, setRunningMatch] = useState(false);

  const loadMatches = useCallback(async (signal) => {
    setLoading(true);
    setError('');
    try {
      const res = await matchesApi.getMyMatches(signal);
      setMatches(res?.matches || []);
    } catch (err) {
      if (err.name !== 'AbortError') {
        setError(err.message || 'Unable to load your matches.');
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    loadMatches(controller.signal);
    return () => controller.abort();
  }, [loadMatches]);

  const handleFindMatches = async () => {
    setRunningMatch(true);
    try {
      const res = await matchesApi.find();
      const count = res?.totalMatches ?? 0;
      toast.success(
        `${res?.message || 'Matching complete.'} Found ${count} potential match${
          count === 1 ? '' : 'es'
        }.`
      );
      await loadMatches();
    } catch (err) {
      toast.error(err.message || 'Failed to run matching agent.');
    } finally {
      setRunningMatch(false);
    }
  };

  return (
    <DashboardLayout
      title="My Matches"
      subtitle="Potential matches between active lost and found reports."
      actions={
        <button
          type="button"
          className="btn-primary btn-sm"
          onClick={handleFindMatches}
          disabled={runningMatch}
        >
          <SparkIcon />
          <span>{runningMatch ? 'Running Matching...' : 'Run Matching Engine'}</span>
        </button>
      }
    >
      <div className="matches-stack">
        <div className="disclaimer-banner">
          <strong>Verification required:</strong> All suggested matches are potential
          candidates based on report similarity—not confirmed ownership. Always use
          verification questions and private identifying details before arranging a return.
        </div>

        {loading ? (
          <LoadingState message="Loading potential matches..." />
        ) : error ? (
          <ErrorState message={error} onRetry={() => loadMatches()} />
        ) : matches.length === 0 ? (
          <EmptyState
            title="No potential matches found yet"
            description="Submit a lost or found report and run the matching engine to compare your reports against other users' submissions."
            action={
              <div className="empty-action-row">
                <button
                  type="button"
                  className="btn-primary btn-sm"
                  onClick={handleFindMatches}
                  disabled={runningMatch}
                >
                  {runningMatch ? 'Running Matching...' : 'Run Matching Engine'}
                </button>
                <Link to="/my-reports" className="btn-secondary btn-sm">
                  View My Reports
                </Link>
              </div>
            }
          />
        ) : (
          <div className="matches-list">
            {matches.map((match) => {
              const score = Math.max(0, Math.min(100, Number(match.score) || 0));
              const lost = match.lostReport;
              const found = match.foundReport;
              const evidence = Array.isArray(match.evidence) ? match.evidence : [];
              const questions = Array.isArray(match.verificationQuestions)
                ? match.verificationQuestions
                : [];

              return (
                <article key={match._id} className="panel-card match-card">
                  <div className="match-card-header">
                    <div className="match-score-block">
                      <div className="match-score-top">
                        <span className="score-pill">{score}% Similarity</span>
                        <span className={`status-pill status-${match.status || 'potential'}`}>
                          {match.status || 'potential'}
                        </span>
                        <span className="confidence-label">
                          {getMatchConfidenceLabel(score)}
                        </span>
                      </div>
                      <div
                        className="score-meter"
                        role="progressbar"
                        aria-valuenow={score}
                        aria-valuemin={0}
                        aria-valuemax={100}
                        aria-label={`Match similarity score ${score} percent`}
                      >
                        <div className="score-meter-fill" style={{ width: `${score}%` }} />
                      </div>
                    </div>

                    <span className="match-date-meta">
                      Updated {formatDate(match.updatedAt || match.createdAt)}
                    </span>
                  </div>

                  <div className="match-pair-grid">
                    <div className="match-report-box">
                      <div className="match-box-top">
                        <span className="type-badge type-lost">LOST ITEM</span>
                        {lost?.category && (
                          <span className="category-pill">{lost.category}</span>
                        )}
                      </div>
                      {lost ? (
                        <>
                          <h3>{lost.itemName}</h3>
                          <p>{lost.description}</p>
                          <div className="match-box-meta">
                            <span>
                              <PinIcon /> {lost.location}
                            </span>
                            <span>
                              <CalendarIcon /> Lost {formatDate(lost.dateLost)}
                            </span>
                          </div>
                        </>
                      ) : (
                        <p className="muted-text">Lost report details unavailable.</p>
                      )}
                    </div>

                    <div className="match-report-box">
                      <div className="match-box-top">
                        <span className="type-badge type-found">FOUND ITEM</span>
                        {found?.category && (
                          <span className="category-pill">{found.category}</span>
                        )}
                      </div>
                      {found ? (
                        <>
                          <h3>{found.itemName}</h3>
                          <p>{found.description}</p>
                          <div className="match-box-meta">
                            <span>
                              <PinIcon /> {found.location}
                            </span>
                            <span>
                              <CalendarIcon /> Found {formatDate(found.dateFound)}
                            </span>
                          </div>
                        </>
                      ) : (
                        <p className="muted-text">Found report details unavailable.</p>
                      )}
                    </div>
                  </div>

                  <div className="match-details-grid">
                    <div className="match-subpanel">
                      <h4>Matching Evidence</h4>
                      {evidence.length > 0 ? (
                        <ul className="evidence-list">
                          {evidence.map((reason, idx) => (
                            <li key={idx}>
                              <span aria-hidden="true">✓</span> {reason}
                            </li>
                          ))}
                        </ul>
                      ) : (
                        <p className="muted-text">
                          Matched based on overall report similarity.
                        </p>
                      )}
                    </div>

                    {questions.length > 0 && (
                      <div className="match-subpanel">
                        <h4>Suggested Verification Questions</h4>
                        <ol className="questions-list">
                          {questions.map((q, idx) => (
                            <li key={idx}>{q}</li>
                          ))}
                        </ol>
                      </div>
                    )}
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
