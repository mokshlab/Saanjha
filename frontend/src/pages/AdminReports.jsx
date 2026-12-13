import { useCallback, useEffect, useState } from 'react';
import Navbar from '../components/Navbar';
import api from '../api';

const panel = { background: '#fff', border: '1px solid #d8e2d5', borderRadius: 14, padding: 20 };

export default function AdminReports() {
  const [status, setStatus] = useState('open');
  const [reports, setReports] = useState([]);
  const [notes, setNotes] = useState({});
  const [message, setMessage] = useState('');
  const [loadError, setLoadError] = useState('');
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState('');

  const loadReports = useCallback(async () => {
    setLoading(true);
    setLoadError('');
    try {
      const response = await api.get('/admin/reports', { params: status === 'all' ? {} : { status } });
      setReports(response.data.reports || []);
      setMessage('');
    } catch (error) {
      setLoadError(error.response?.data?.message || 'Could not load reports.');
    } finally {
      setLoading(false);
    }
  }, [status]);

  useEffect(() => { loadReports(); }, [loadReports]);

  async function review(report, nextStatus) {
    setBusyId(report._id);
    setMessage('');
    try {
      await api.patch(`/admin/reports/${report._id}`, { status: nextStatus, resolutionNote: notes[report._id] || '' });
      setMessage(`Report ${nextStatus}.`);
      await loadReports();
    } catch (error) {
      setMessage(error.response?.data?.message || 'Could not update this report.');
    } finally {
      setBusyId('');
    }
  }

  return (
    <>
      <Navbar variant="admin" showListItem={false} />
      <main className="admin-reports-page" style={{ maxWidth: 1100, margin: '0 auto', padding: '34px 20px 64px', color: '#304c39' }}>
        <p style={{ color: '#68816c', fontWeight: 700, letterSpacing: '.08em' }}>SAANJHA • ADMIN WORKSPACE</p>
        <h1>Student reports</h1>
        <p>Review concerns submitted by students and record the action taken.</p>
        <div className="admin-report-filters" style={{ display: 'flex', flexWrap: 'wrap', gap: 8, margin: '22px 0' }} aria-label="Filter reports">
          {[['open', 'Open'], ['resolved', 'Resolved'], ['rejected', 'Rejected'], ['all', 'All']].map(([value, label]) => (
            <button key={value} type="button" aria-pressed={status === value} onClick={() => setStatus(value)} style={{ padding: '9px 15px', borderRadius: 20, border: '1px solid #c8d8c7', background: status === value ? '#42694b' : '#fff', color: status === value ? '#fff' : '#304c39', cursor: 'pointer' }}>{label}</button>
          ))}
        </div>
        {message && <p role="status" aria-live="polite">{message}</p>}
        {loading ? <p role="status">Loading reports...</p> : loadError ? <p role="alert">{loadError}</p> : reports.length === 0 ? <section style={panel}><h2>No reports found</h2><p>There are no reports in this filter.</p></section> : (
          <div style={{ display: 'grid', gap: 16 }}>
            {reports.map((report) => (
              <article className="admin-report-card" key={report._id} style={panel}>
                <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8 }}>
                  <h2 style={{ margin: 0, fontSize: 20 }}>{report.targetType === 'listing' ? report.listing?.title || 'Listing report' : report.reportedUser?.name || 'Student report'}</h2>
                  <strong style={{ textTransform: 'capitalize' }}>{report.status}</strong>
                </div>
                <p><strong>Target:</strong> {report.targetType}</p>
                <p><strong>Reason:</strong> {report.reason}</p>
                <p><strong>Reported by:</strong> {report.reporter?.name || 'Student'} ({report.reporter?.email || 'No email'})</p>
                {report.reportedUser && <p><strong>Reported student:</strong> {report.reportedUser.name} ({report.reportedUser.email})</p>}
                {report.details && <p><strong>Details:</strong> {report.details}</p>}
                <small>Submitted {new Date(report.createdAt).toLocaleString()}</small>
                {report.status === 'open' && (
                  <div style={{ marginTop: 16 }}>
                    <label>Resolution note (optional)
                      <textarea rows={3} maxLength={1000} value={notes[report._id] || ''} onChange={(event) => setNotes((old) => ({ ...old, [report._id]: event.target.value }))} style={{ display: 'block', width: '100%', boxSizing: 'border-box', marginTop: 7, padding: 10, border: '1px solid #c8d8c7', borderRadius: 8, font: 'inherit' }} />
                    </label>
                    <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginTop: 12 }}>
                      <button type="button" disabled={busyId === report._id} onClick={() => review(report, 'resolved')} style={{ border: 0, borderRadius: 8, padding: '10px 15px', background: '#42694b', color: '#fff', cursor: 'pointer' }}>Resolve report</button>
                      <button type="button" disabled={busyId === report._id} onClick={() => review(report, 'rejected')} style={{ border: '1px solid #c8d8c7', borderRadius: 8, padding: '10px 15px', background: '#fff', color: '#304c39', cursor: 'pointer' }}>Reject report</button>
                    </div>
                  </div>
                )}
                {report.resolutionNote && <p><strong>Resolution note:</strong> {report.resolutionNote}</p>}
              </article>
            ))}
          </div>
        )}
      </main>
    </>
  );
}
