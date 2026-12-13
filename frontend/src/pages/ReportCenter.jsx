import { useCallback, useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import api from '../api';
import Navbar from '../components/Navbar';

const reasons = [
  ['scam', 'Scam or suspicious activity'],
  ['harassment', 'Harassment or inappropriate behaviour'],
  ['inappropriate', 'Inappropriate content'],
  ['misleading', 'Misleading listing or information'],
  ['other', 'Other'],
];

const pageStyle = { maxWidth: 920, margin: '0 auto', padding: '34px 20px 64px', color: '#304c39' };
const cardStyle = { background: '#fff', border: '1px solid #d8e2d5', borderRadius: 16, padding: 22, marginTop: 20 };
const fieldStyle = { display: 'block', width: '100%', boxSizing: 'border-box', marginTop: 7, padding: 11, border: '1px solid #c8d8c7', borderRadius: 9, font: 'inherit' };

export default function ReportCenter() {
  const [params] = useSearchParams();
  const listingIdFromUrl = params.get('listingId') || '';
  const userIdFromUrl = params.get('userId') || '';
  const [targetType, setTargetType] = useState(userIdFromUrl ? 'user' : 'listing');
  const [listingId, setListingId] = useState(listingIdFromUrl);
  const [userId, setUserId] = useState(userIdFromUrl);
  const [reason, setReason] = useState('misleading');
  const [details, setDetails] = useState('');
  const [reports, setReports] = useState([]);
  const [message, setMessage] = useState('');
  const [loadError, setLoadError] = useState('');
  const [busy, setBusy] = useState(false);

  const loadReports = useCallback(async () => {
    try {
      const response = await api.get('/reports/mine');
      setReports(response.data.reports || []);
      setLoadError('');
    } catch (error) {
      setLoadError(error.response?.data?.message || 'Could not load your reports.');
    }
  }, []);

  useEffect(() => { loadReports(); }, [loadReports]);

  async function submitReport(event) {
    event.preventDefault();
    setBusy(true);
    setMessage('');
    const payload = { targetType, reason, details: details.trim() };
    if (targetType === 'listing') payload.listingId = listingId.trim();
    else payload.userId = userId.trim();
    try {
      const response = await api.post('/reports', payload);
      setMessage(response.data.message || 'Your report has been submitted.');
      setDetails('');
      await loadReports();
    } catch (error) {
      setMessage(error.response?.data?.message || 'Could not submit your report.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <Navbar showListItem={false} />
      <main className="report-page" style={pageStyle}>
        <Link to="/" style={{ color: '#42694b' }}>← Back to Saanjha</Link>
        <p style={{ color: '#68816c', fontWeight: 700, letterSpacing: '.08em', marginBottom: 6 }}>STUDENT SAFETY</p>
        <h1 style={{ marginTop: 0 }}>Report a concern</h1>
        <p>Help keep Saanjha safe and trustworthy for everyone on campus.</p>

        <section className="report-card" style={cardStyle} aria-labelledby="report-form-title">
          <h2 id="report-form-title" style={{ marginTop: 0 }}>Submit a report</h2>
          <form className="report-form" onSubmit={submitReport}>
            <label>What would you like to report?
              <select value={targetType} onChange={(event) => setTargetType(event.target.value)} style={fieldStyle}>
                <option value="listing">A listing</option>
                <option value="user">A student</option>
              </select>
            </label>
            {targetType === 'listing' ? (
              <label style={{ display: 'block', marginTop: 14 }}>Listing ID
                <input value={listingId} onChange={(event) => setListingId(event.target.value)} placeholder="Paste the listing ID" required style={fieldStyle} />
              </label>
            ) : (
              <label style={{ display: 'block', marginTop: 14 }}>Student account ID
                <input value={userId} onChange={(event) => setUserId(event.target.value)} placeholder="Paste the student's account ID" required style={fieldStyle} />
              </label>
            )}
            <label style={{ display: 'block', marginTop: 14 }}>Reason
              <select value={reason} onChange={(event) => setReason(event.target.value)} style={fieldStyle}>
                {reasons.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
              </select>
            </label>
            <label style={{ display: 'block', marginTop: 14 }}>Additional details (optional)
              <textarea value={details} onChange={(event) => setDetails(event.target.value)} maxLength={1000} rows={4} placeholder="Share details that may help the admin review your report." style={fieldStyle} />
            </label>
            <p style={{ color: '#68816c', fontSize: 13 }}>{details.length}/1000 characters</p>
            <button className="report-submit-button" disabled={busy} type="submit" style={{ border: 0, borderRadius: 9, padding: '12px 18px', background: '#42694b', color: '#fff', font: 'inherit', cursor: 'pointer' }}>{busy ? 'Submitting…' : 'Submit report'}</button>
          </form>
          {message && <p role="status" aria-live="polite">{message}</p>}
        </section>

        <section className="report-card" style={cardStyle} aria-labelledby="my-reports-title">
          <h2 id="my-reports-title" style={{ marginTop: 0 }}>My submitted reports</h2>
          {loadError ? <p role="alert">{loadError}</p> : reports.length === 0 ? <p>You haven't submitted any reports yet.</p> : reports.map((report) => (
            <article key={report._id} style={{ padding: '14px 0', borderTop: '1px solid #e4ebe1' }}>
              <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', gap: 8 }}>
                <strong>{report.targetType === 'listing' ? report.listing?.title || 'Listing report' : report.reportedUser?.name || 'Student report'}</strong>
                <span style={{ textTransform: 'capitalize', fontWeight: 700 }}>{report.status}</span>
              </div>
              <p style={{ margin: '6px 0' }}>Reason: {report.reason}</p>
              {report.details && <p style={{ margin: '6px 0' }}>{report.details}</p>}
              {report.resolutionNote && <p style={{ margin: '6px 0' }}>Admin note: {report.resolutionNote}</p>}
              <small>{new Date(report.createdAt).toLocaleString()}</small>
            </article>
          ))}
        </section>
      </main>
    </>
  );
}
