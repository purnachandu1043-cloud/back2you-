import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { PublicNavbar } from '../components/PublicNavbar.jsx';
import { ReportCard } from '../components/ReportCard.jsx';
import { ReportDetailModal } from '../components/ReportDetailModal.jsx';
import { EmptyState, ErrorState, LoadingState } from '../components/StateFeedback.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { foundApi, lostApi } from '../services/api.js';
import { isValidEmail } from '../utils/formatters.js';

const faqs = [
  {
    question: 'How does Back2You work?',
    answer:
      'People can submit details about items they have lost or found. Back2You compares reports and highlights possible matches so the people involved can connect.',
  },
  {
    question: 'What happens when a possible match is found?',
    answer:
      'The matching system identifies reports that share useful details, such as item name, category, description, location and date. A possible match still needs to be verified by the people involved.',
  },
  {
    question: 'Do I have to reveal every detail about my lost item?',
    answer:
      'No. Keep one or two unique identifying details private. They can help you verify that a found item really belongs to you.',
  },
  {
    question: 'Is every suggested match guaranteed to be correct?',
    answer:
      'No. A match is only a suggestion based on similarities between reports. Always verify ownership before arranging a return.',
  },
];

export default function LandingPage() {
  const { isAuthenticated } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();

  const [activeFaq, setActiveFaq] = useState(null);
  const [searchText, setSearchText] = useState('');

  const [recentReports, setRecentReports] = useState([]);
  const [loadingReports, setLoadingReports] = useState(true);
  const [reportsError, setReportsError] = useState('');
  const [selectedItem, setSelectedItem] = useState(null);

  const [contactForm, setContactForm] = useState({ name: '', email: '', message: '' });
  const [contactSubmitted, setContactSubmitted] = useState(false);

  const loadRecentReports = async (signal) => {
    setLoadingReports(true);
    setReportsError('');
    try {
      const [lostRes, foundRes] = await Promise.all([
        lostApi.getAll(signal),
        foundApi.getAll(signal),
      ]);

      const lostItems = (lostRes?.reports || []).map((item) => ({
        ...item,
        _reportType: 'lost',
      }));
      const foundItems = (foundRes?.reports || []).map((item) => ({
        ...item,
        _reportType: 'found',
      }));

      const merged = [...lostItems, ...foundItems]
        .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
        .slice(0, 6);

      setRecentReports(merged);
    } catch (err) {
      if (err.name !== 'AbortError') {
        setReportsError(err.message || 'Unable to load recent reports.');
      }
    } finally {
      setLoadingReports(false);
    }
  };

  useEffect(() => {
    const controller = new AbortController();
    loadRecentReports(controller.signal);
    return () => controller.abort();
  }, []);

  const handleSearch = (event) => {
    event.preventDefault();
    const query = searchText.trim();
    if (query) {
      navigate(`/browse?q=${encodeURIComponent(query)}`);
    } else {
      navigate('/browse');
    }
  };

  const handleContact = (event) => {
    event.preventDefault();
    const name = contactForm.name.trim();
    const email = contactForm.email.trim();
    const message = contactForm.message.trim();

    if (!name || !email || !message) {
      toast.error('Please fill in your name, email, and message.');
      return;
    }
    if (!isValidEmail(email)) {
      toast.error('Please enter a valid email address.');
      return;
    }

    setContactSubmitted(true);
    setContactForm({ name: '', email: '', message: '' });
    toast.success('Message noted! Thank you for reaching out to Back2You.');
  };

  return (
    <main className="back2you">
      <PublicNavbar />

      {/* Hero */}
      <section className="hero section-container" id="home">
        <div className="hero-content">
          <div className="hero-label">
            <span className="live-dot"></span>
            A better way to reunite with your belongings
          </div>

          <h1>
            Lost something?
            <br />
            <span>Let's bring it back.</span>
          </h1>

          <p className="hero-description">
            The right person might have found what you're looking for.
            Back2You helps connect lost and found reports through
            intelligent matching.
          </p>

          <form className="hero-search" onSubmit={handleSearch}>
            <span className="search-icon" aria-hidden="true">⌕</span>

            <input
              type="text"
              placeholder="Search reported items (e.g. wallet, keys, headphones)..."
              value={searchText}
              onChange={(event) => setSearchText(event.target.value)}
              aria-label="Search for a lost or found item"
            />

            <button type="submit">
              Search <span>↗</span>
            </button>
          </form>

          <div className="hero-cta-row">
            <Link to={isAuthenticated ? '/report-lost' : '/register'} className="btn-primary">
              {isAuthenticated ? 'Report Lost Item' : 'Create Free Account'} <span>↗</span>
            </Link>
            <Link to={isAuthenticated ? '/report-found' : '/browse'} className="btn-secondary">
              {isAuthenticated ? 'Report Found Item' : 'Browse Reports'}
            </Link>
          </div>

          <div className="hero-note">
            <span className="lime-check">✓</span>
            Simple reports. Smarter connections. Real people.
          </div>
        </div>

        {/* Visual card */}
        <div className="hero-visual">
          <div className="visual-glow"></div>

          <div className="floating-tag tag-top">
            <span className="tag-icon">✳</span>
            <div>
              <strong>Possible match</strong>
              <small>Similar details found</small>
            </div>
          </div>

          <div className="hero-object-card">
            <div className="object-card-top">
              <span>ITEM REPORT</span>
              <span className="object-status">OPEN</span>
            </div>

            <div className="wallet-illustration">
              <div className="wallet-shape">
                <div className="wallet-seam"></div>
                <div className="wallet-button"></div>
              </div>
            </div>

            <div className="object-details">
              <div>
                <small>EXAMPLE REPORT</small>
                <h3>Black leather wallet</h3>
              </div>
              <span className="object-arrow">↗</span>
            </div>

            <div className="object-meta">
              <span>⌖ University Library</span>
              <span>Illustration</span>
            </div>
          </div>

          <div className="floating-tag tag-bottom">
            <span className="success-icon">✓</span>
            <div>
              <strong>One step closer</strong>
              <small>Every detail matters</small>
            </div>
          </div>

          <div className="visual-caption">A little help goes a long way.</div>
        </div>
      </section>

      {/* Divider strip */}
      <section className="trust-strip">
        <div className="trust-inner">
          <span>LOST</span>
          <i>✳</i>
          <span>FOUND</span>
          <i>✳</i>
          <span>CONNECTED</span>
          <i>✳</i>
          <span>BACK TO YOU</span>
        </div>
      </section>

      {/* How it works */}
      <section className="how-section section-container" id="how-it-works">
        <div className="section-heading">
          <div>
            <span className="section-index">01 / THE PROCESS</span>
            <h2>
              Three steps.
              <br />
              <span>One less thing to worry about.</span>
            </h2>
          </div>

          <p>
            A lost item shouldn't mean a lost cause. Here's how we help
            bring the pieces together.
          </p>
        </div>

        <div className="steps-grid">
          <article className="step-card">
            <div className="step-top">
              <span>01</span>
              <span className="step-symbol">↗</span>
            </div>
            <div className="step-icon">＋</div>
            <h3>Tell us what happened.</h3>
            <p>
              Report an item you've lost or something you've found.
              Add the details that could help identify it.
            </p>
            <span className="step-line"></span>
          </article>

          <article className="step-card featured-step">
            <div className="step-top">
              <span>02</span>
              <span className="step-symbol">✳</span>
            </div>
            <div className="step-icon">⌕</div>
            <h3>Let the search connect.</h3>
            <p>
              Our matching system compares reports and identifies
              items that could belong together.
            </p>
            <span className="step-line"></span>
          </article>

          <article className="step-card">
            <div className="step-top">
              <span>03</span>
              <span className="step-symbol">↗</span>
            </div>
            <div className="step-icon">✓</div>
            <h3>Verify and reunite.</h3>
            <p>
              Check the identifying details, confirm ownership and
              arrange a safe return.
            </p>
            <span className="step-line"></span>
          </article>
        </div>
      </section>

      {/* Recent items from backend */}
      <section className="items-section" id="recent-items">
        <div className="section-container">
          <div className="section-heading items-heading">
            <div>
              <span className="section-index">02 / LIVE REPORTS</span>
              <h2>
                Recent lost &amp; found
                <br />
                <span>community reports.</span>
              </h2>
            </div>

            <div className="section-heading-right">
              <p>
                Real active reports submitted on Back2You. Private identifying
                details are always hidden from public view.
              </p>
              <Link to="/browse" className="text-link-lime">
                Browse all reports ↗
              </Link>
            </div>
          </div>

          <div className="live-items-wrap">
            {loadingReports ? (
              <LoadingState message="Fetching recent lost and found reports..." />
            ) : reportsError ? (
              <ErrorState
                message={reportsError}
                onRetry={() => loadRecentReports()}
              />
            ) : recentReports.length === 0 ? (
              <EmptyState
                title="No active reports yet"
                description="Be the first to submit a lost or found item report so the matching engine can help connect owners."
                action={
                  <Link
                    to={isAuthenticated ? '/report-lost' : '/register'}
                    className="btn-primary"
                  >
                    {isAuthenticated ? 'Submit a Report' : 'Register to Report'} <span>↗</span>
                  </Link>
                }
              />
            ) : (
              <div className="reports-grid">
                {recentReports.map((item) => (
                  <ReportCard
                    key={`${item._reportType}-${item._id || item.id}`}
                    report={item}
                    type={item._reportType}
                    onSelect={(report, type) => setSelectedItem({ report, type })}
                  />
                ))}
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Matching explanation */}
      <section className="matching-section section-container">
        <div className="matching-visual">
          <div className="match-window">
            <div className="match-window-header">
              <span>BACK2YOU / MATCHING</span>
              <span className="match-indicator">
                <span></span> HOW IT SCORES
              </span>
            </div>

            <div className="match-item">
              <div className="match-mini-icon">▰</div>
              <div>
                <small>LOST REPORT</small>
                <strong>Black wallet</strong>
                <span>University Library</span>
              </div>
            </div>

            <div className="match-connector">
              <span>✳</span>
              <div></div>
              <span>✳</span>
            </div>

            <div className="match-item">
              <div className="match-mini-icon found-icon">▰</div>
              <div>
                <small>FOUND REPORT</small>
                <strong>Black leather wallet</strong>
                <span>University Library</span>
              </div>
            </div>

            <div className="match-result">
              <span>✓</span>
              Category, keywords, location &amp; dates compared
            </div>
          </div>
        </div>

        <div className="matching-content">
          <span className="section-index">03 / BEYOND KEYWORDS</span>
          <h2>
            It's not just
            <br />
            <span>about a name.</span>
          </h2>
          <p>
            Two reports can describe the same item in different ways.
            Back2You evaluates multiple fields to surface potential
            connections along with clear matching evidence.
          </p>

          <ul className="matching-list">
            <li><span>✓</span> Item name and category</li>
            <li><span>✓</span> Description similarities</li>
            <li><span>✓</span> Reported location</li>
            <li><span>✓</span> Lost and found dates</li>
          </ul>

          <p className="matching-disclaimer">
            Suggested matches are not proof of ownership. Verification
            questions and private identifying details are always required.
          </p>
        </div>
      </section>

      {/* Get started */}
      <section className="get-started-section" id="get-started">
        <div className="section-container get-started-inner">
          <div>
            <span className="section-index">04 / YOUR NEXT STEP</span>
            <h2>
              It could be
              <br />
              <span>closer than you think.</span>
            </h2>
            <p>
              Whether you've lost something or found something,
              your report could make someone's day.
            </p>
          </div>

          <div className="start-actions">
            <Link
              to={isAuthenticated ? '/dashboard' : '/register'}
              className="primary-button"
            >
              {isAuthenticated ? 'Open Dashboard' : 'Get Started Now'} <span>↗</span>
            </Link>
            <span>
              {isAuthenticated ? (
                'Welcome back — manage your reports and matches.'
              ) : (
                <>
                  Already registered? <Link to="/login" className="inline-dark-link">Sign in here</Link>
                </>
              )}
            </span>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="faq-section section-container" id="faq">
        <div className="faq-heading">
          <span className="section-index">05 / THE DETAILS</span>
          <h2>Good to know.</h2>
          <p>A few things worth knowing before you get started.</p>
        </div>

        <div className="faq-list">
          {faqs.map((faq, index) => (
            <div className="faq-item" key={faq.question}>
              <button
                type="button"
                className="faq-question"
                onClick={() =>
                  setActiveFaq(activeFaq === index ? null : index)
                }
                aria-expanded={activeFaq === index}
              >
                <span>{faq.question}</span>
                <span className="faq-toggle">
                  {activeFaq === index ? '−' : '+'}
                </span>
              </button>

              {activeFaq === index && (
                <div className="faq-answer">
                  <p>{faq.answer}</p>
                </div>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* Contact */}
      <section className="contact-section" id="contact">
        <div className="section-container contact-inner">
          <div className="contact-copy">
            <span className="section-index">06 / SAY HELLO</span>
            <h2>
              Need a hand?
              <br />
              <span>We're listening.</span>
            </h2>
            <p>
              Have a question or an idea that could make Back2You
              better? Send us a message.
            </p>
          </div>

          <form className="contact-form" onSubmit={handleContact} noValidate>
            {contactSubmitted && (
              <div className="inline-alert inline-alert-success">
                Thanks for reaching out! We received your note.
              </div>
            )}

            <label htmlFor="contact-name">YOUR NAME</label>
            <input
              id="contact-name"
              type="text"
              placeholder="Enter your name"
              value={contactForm.name}
              onChange={(e) => {
                setContactSubmitted(false);
                setContactForm((p) => ({ ...p, name: e.target.value }));
              }}
              required
            />

            <label htmlFor="contact-email">EMAIL ADDRESS</label>
            <input
              id="contact-email"
              type="email"
              placeholder="you@example.com"
              value={contactForm.email}
              onChange={(e) => {
                setContactSubmitted(false);
                setContactForm((p) => ({ ...p, email: e.target.value }));
              }}
              required
            />

            <label htmlFor="contact-message">MESSAGE</label>
            <textarea
              id="contact-message"
              rows="3"
              placeholder="How can we help?"
              value={contactForm.message}
              onChange={(e) => {
                setContactSubmitted(false);
                setContactForm((p) => ({ ...p, message: e.target.value }));
              }}
              required
            ></textarea>

            <button type="submit" className="contact-submit">
              Send message <span>↗</span>
            </button>
          </form>
        </div>
      </section>

      {/* Footer */}
      <footer className="footer">
        <div className="section-container footer-main">
          <a href="#home" className="brand footer-brand">
            back2you<span>.</span>
          </a>

          <p>
            Lost, found, and a little closer
            <br />
            to finding their way home.
          </p>

          <a href="#home" className="back-top">
            BACK TO TOP ↑
          </a>
        </div>

        <div className="section-container footer-bottom">
          <span>© 2026 BACK2YOU</span>
          <span>MADE TO BRING THINGS BACK.</span>
        </div>
      </footer>

      {selectedItem && (
        <ReportDetailModal
          item={selectedItem.report}
          type={selectedItem.type}
          onClose={() => setSelectedItem(null)}
        />
      )}
    </main>
  );
}
