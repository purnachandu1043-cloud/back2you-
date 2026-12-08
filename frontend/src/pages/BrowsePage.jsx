import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { DashboardLayout } from '../components/DashboardLayout.jsx';
import { PublicNavbar } from '../components/PublicNavbar.jsx';
import { ReportCard } from '../components/ReportCard.jsx';
import { ReportDetailModal } from '../components/ReportDetailModal.jsx';
import { EmptyState, ErrorState, LoadingState } from '../components/StateFeedback.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { foundApi, lostApi } from '../services/api.js';
import { ITEM_CATEGORIES } from '../utils/formatters.js';

export default function BrowsePage() {
  const { isAuthenticated } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();

  const [lostReports, setLostReports] = useState([]);
  const [foundReports, setFoundReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [typeFilter, setTypeFilter] = useState('all');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState(() => searchParams.get('q') || '');
  const [selectedItem, setSelectedItem] = useState(null);

  const loadReports = useCallback(async (signal) => {
    setLoading(true);
    setError('');
    try {
      const [lostRes, foundRes] = await Promise.all([
        lostApi.getAll(signal),
        foundApi.getAll(signal),
      ]);
      setLostReports(lostRes?.reports || []);
      setFoundReports(foundRes?.reports || []);
    } catch (err) {
      if (err.name !== 'AbortError') {
        setError(err.message || 'Unable to load active lost and found reports.');
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    loadReports(controller.signal);
    return () => controller.abort();
  }, [loadReports]);

  const handleSearchChange = (event) => {
    const value = event.target.value;
    setSearchQuery(value);
    if (value.trim()) {
      setSearchParams({ q: value }, { replace: true });
    } else {
      setSearchParams({}, { replace: true });
    }
  };

  const allReports = useMemo(() => {
    const lost = lostReports.map((item) => ({ ...item, _reportType: 'lost' }));
    const found = foundReports.map((item) => ({ ...item, _reportType: 'found' }));
    return [...lost, ...found].sort(
      (a, b) => new Date(b.createdAt) - new Date(a.createdAt)
    );
  }, [lostReports, foundReports]);

  const availableCategories = useMemo(() => {
    const set = new Set(ITEM_CATEGORIES);
    allReports.forEach((r) => {
      if (r.category) set.add(r.category);
    });
    return Array.from(set);
  }, [allReports]);

  const filteredReports = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return allReports.filter((item) => {
      if (typeFilter !== 'all' && item._reportType !== typeFilter) return false;
      if (
        categoryFilter !== 'all' &&
        (item.category || '').toLowerCase() !== categoryFilter.toLowerCase()
      ) {
        return false;
      }
      if (q) {
        const nameMatch = (item.itemName || '').toLowerCase().includes(q);
        if (!nameMatch) return false;
      }
      return true;
    });
  }, [allReports, typeFilter, categoryFilter, searchQuery]);

  const clearFilters = () => {
    setTypeFilter('all');
    setCategoryFilter('all');
    setSearchQuery('');
    setSearchParams({}, { replace: true });
  };

  const content = (
    <div className="browse-stack">
      <div className="filter-bar panel-card">
        <div className="type-tabs" role="tablist" aria-label="Filter by report type">
          <button
            type="button"
            role="tab"
            aria-selected={typeFilter === 'all'}
            className={`tab-btn ${typeFilter === 'all' ? 'is-active' : ''}`}
            onClick={() => setTypeFilter('all')}
          >
            All ({allReports.length})
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={typeFilter === 'lost'}
            className={`tab-btn ${typeFilter === 'lost' ? 'is-active' : ''}`}
            onClick={() => setTypeFilter('lost')}
          >
            Lost ({lostReports.length})
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={typeFilter === 'found'}
            className={`tab-btn ${typeFilter === 'found' ? 'is-active' : ''}`}
            onClick={() => setTypeFilter('found')}
          >
            Found ({foundReports.length})
          </button>
        </div>

        <div className="filter-inputs">
          <div className="search-input-wrap">
            <span className="search-prefix" aria-hidden="true">⌕</span>
            <input
              type="search"
              placeholder="Search by item name..."
              value={searchQuery}
              onChange={handleSearchChange}
              aria-label="Search reports by item name"
            />
          </div>

          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            aria-label="Filter by category"
          >
            <option value="all">All categories</option>
            {availableCategories.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>

          {(typeFilter !== 'all' || categoryFilter !== 'all' || searchQuery) && (
            <button type="button" className="btn-secondary btn-sm" onClick={clearFilters}>
              Reset
            </button>
          )}
        </div>
      </div>

      {loading ? (
        <LoadingState message="Loading active lost and found items..." />
      ) : error ? (
        <ErrorState message={error} onRetry={() => loadReports()} />
      ) : filteredReports.length === 0 ? (
        <EmptyState
          title={
            allReports.length === 0
              ? 'No active reports in the database yet'
              : 'No items match your filters'
          }
          description={
            allReports.length === 0
              ? 'Reports submitted by users will appear here once created.'
              : 'Try adjusting your item name search, category, or lost/found filter.'
          }
          action={
            allReports.length === 0 ? (
              <Link
                to={isAuthenticated ? '/report-lost' : '/register'}
                className="btn-primary btn-sm"
              >
                {isAuthenticated ? 'Submit a Report' : 'Register to Report'}
              </Link>
            ) : (
              <button type="button" className="btn-secondary btn-sm" onClick={clearFilters}>
                Clear Filters
              </button>
            )
          }
        />
      ) : (
        <div className="reports-grid">
          {filteredReports.map((item) => (
            <ReportCard
              key={`${item._reportType}-${item._id || item.id}`}
              report={item}
              type={item._reportType}
              onSelect={(report, type) => setSelectedItem({ report, type })}
            />
          ))}
        </div>
      )}

      {selectedItem && (
        <ReportDetailModal
          item={selectedItem.report}
          type={selectedItem.type}
          onClose={() => setSelectedItem(null)}
        />
      )}
    </div>
  );

  if (isAuthenticated) {
    return (
      <DashboardLayout
        title="Browse Items"
        subtitle="Explore active lost and found reports. Private identifying details are hidden."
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
        {content}
      </DashboardLayout>
    );
  }

  return (
    <div className="public-page">
      <PublicNavbar />
      <main className="section-container public-page-main">
        <div className="public-page-header">
          <div>
            <span className="section-index">ACTIVE REPORTS</span>
            <h1>Browse Lost &amp; Found Items</h1>
            <p>
              Search active community reports. Private identifying details are kept hidden for ownership verification.
            </p>
          </div>
          <div className="topbar-btn-group">
            <Link to="/login" className="btn-secondary btn-sm">
              Login
            </Link>
            <Link to="/register" className="btn-primary btn-sm">
              Register to Report ↗
            </Link>
          </div>
        </div>
        {content}
      </main>
    </div>
  );
}
