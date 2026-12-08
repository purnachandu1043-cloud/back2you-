import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useToast } from '../context/ToastContext.jsx';
import { getTodayIsoDate, isValidHttpUrl, ITEM_CATEGORIES } from '../utils/formatters.js';

export function ReportForm({ mode, onSubmitReport }) {
  const isLost = mode === 'lost';
  const toast = useToast();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    itemName: '',
    category: '',
    description: '',
    location: '',
    date: getTodayIsoDate(),
    imageUrl: '',
    hiddenDetails: '',
  });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (field) => (event) => {
    setForm((prev) => ({ ...prev, [field]: event.target.value }));
    if (error) setError('');
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');

    const itemName = form.itemName.trim();
    const category = form.category.trim();
    const description = form.description.trim();
    const location = form.location.trim();
    const date = form.date;
    const imageUrl = form.imageUrl.trim();
    const hiddenDetails = form.hiddenDetails.trim();

    if (!itemName || !category || !description || !location || !date) {
      setError('Please fill in all required fields marked with *.');
      return;
    }

    if (imageUrl && !isValidHttpUrl(imageUrl)) {
      setError('Image URL must be a valid http:// or https:// link.');
      return;
    }

    const payload = {
      itemName,
      category,
      description,
      location,
      ...(isLost ? { dateLost: date } : { dateFound: date }),
    };

    if (imageUrl) payload.imageUrl = imageUrl;
    if (hiddenDetails) payload.hiddenDetails = hiddenDetails;

    setSubmitting(true);
    try {
      const res = await onSubmitReport(payload);
      toast.success(
        res?.message || `${isLost ? 'Lost' : 'Found'} report submitted successfully.`
      );
      navigate('/my-reports', {
        state: {
          defaultTab: mode,
          successMessage: res?.message || 'Report submitted successfully.',
        },
      });
    } catch (err) {
      const message = err.message || 'Could not submit your report. Please try again.';
      setError(message);
      toast.error(message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form className="panel-card report-form-card" onSubmit={handleSubmit} noValidate>
      {error && (
        <div className="inline-alert inline-alert-error" role="alert">
          {error}
        </div>
      )}

      <div className="form-grid">
        <div className="form-field">
          <label htmlFor="report-item-name">
            Item name <span className="req">*</span>
          </label>
          <input
            id="report-item-name"
            type="text"
            placeholder={isLost ? 'e.g. Black leather wallet' : 'e.g. Silver wireless earbuds'}
            value={form.itemName}
            onChange={handleChange('itemName')}
            disabled={submitting}
            required
          />
        </div>

        <div className="form-field">
          <label htmlFor="report-category">
            Category <span className="req">*</span>
          </label>
          <select
            id="report-category"
            value={form.category}
            onChange={handleChange('category')}
            disabled={submitting}
            required
          >
            <option value="">Select a category</option>
            {ITEM_CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>

        <div className="form-field">
          <label htmlFor="report-location">
            {isLost ? 'Location lost' : 'Location found'} <span className="req">*</span>
          </label>
          <input
            id="report-location"
            type="text"
            placeholder="e.g. Central Library, 2nd Floor"
            value={form.location}
            onChange={handleChange('location')}
            disabled={submitting}
            required
          />
        </div>

        <div className="form-field">
          <label htmlFor="report-date">
            {isLost ? 'Date lost' : 'Date found'} <span className="req">*</span>
          </label>
          <input
            id="report-date"
            type="date"
            max={getTodayIsoDate()}
            value={form.date}
            onChange={handleChange('date')}
            disabled={submitting}
            required
          />
        </div>
      </div>

      <div className="form-field">
        <label htmlFor="report-description">
          Public description <span className="req">*</span>
        </label>
        <textarea
          id="report-description"
          rows="4"
          placeholder="Describe brand, color, size, condition, or other public details that help with matching."
          value={form.description}
          onChange={handleChange('description')}
          disabled={submitting}
          required
        />
        <small className="field-hint">
          Avoid putting sensitive secrets here—this description is visible in Browse Items.
        </small>
      </div>

      <div className="form-field">
        <label htmlFor="report-image-url">Image URL (optional)</label>
        <input
          id="report-image-url"
          type="url"
          placeholder="https://example.com/item-photo.jpg"
          value={form.imageUrl}
          onChange={handleChange('imageUrl')}
          disabled={submitting}
        />
      </div>

      <div className="form-field">
        <label htmlFor="report-hidden-details">
          Private identifying details (optional, kept confidential)
        </label>
        <textarea
          id="report-hidden-details"
          rows="3"
          placeholder={
            isLost
              ? 'e.g. Scratch on bottom corner, initials inside, contents inside wallet'
              : 'e.g. Specific sticker on back or unique detail only the real owner would know'
          }
          value={form.hiddenDetails}
          onChange={handleChange('hiddenDetails')}
          disabled={submitting}
        />
        <small className="field-hint">
          Stored privately for ownership verification and never exposed in public listings.
        </small>
      </div>

      <div className="form-actions-row">
        <Link to="/dashboard" className="btn-secondary">
          Cancel
        </Link>
        <button type="submit" className="btn-primary" disabled={submitting}>
          {submitting
            ? 'Submitting report...'
            : isLost
              ? 'Submit Lost Report'
              : 'Submit Found Report'}{' '}
          {!submitting && <span>↗</span>}
        </button>
      </div>
    </form>
  );
}
