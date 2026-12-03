import { useRef, useState } from 'react';
import api from '../api';

export default function ListingVideoManager({ listing, onUploaded }) {
  const inputRef = useRef(null);
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState(0);
  const [message, setMessage] = useState('');

  async function upload(event) {
    const file = event.target.files?.[0];
    if (!file) return;
    setMessage('');
    if (!['video/mp4', 'video/webm', 'video/quicktime', 'video/x-m4v'].includes(file.type)) {
      setMessage('Choose an MP4, WebM, MOV or M4V video.');
      event.target.value = '';
      return;
    }
    if (file.size > 80 * 1024 * 1024) {
      setMessage('Video must be 80 MB or smaller.');
      event.target.value = '';
      return;
    }
    const objectUrl = URL.createObjectURL(file);
    const metadataVideo = document.createElement('video');
    metadataVideo.preload = 'metadata';
    metadataVideo.onloadedmetadata = async () => {
      URL.revokeObjectURL(objectUrl);
      if (!Number.isFinite(metadataVideo.duration) || metadataVideo.duration > 90) {
        setMessage('Video must be 90 seconds or shorter.');
        event.target.value = '';
        return;
      }
      const body = new FormData();
      body.append('video', file);
      setBusy(true);
      setProgress(0);
      try {
        const response = await api.post(`/listings/${listing._id}/video`, body, {
          onUploadProgress: (uploadEvent) => {
            if (uploadEvent.total) setProgress(Math.round((uploadEvent.loaded * 100) / uploadEvent.total));
          },
        });
        setMessage(response.data.message || 'Video uploaded. Listing is awaiting approval.');
        await onUploaded?.();
      } catch (error) {
        setMessage(error.response?.data?.message || 'Video upload failed. Check Cloudinary configuration.');
      } finally {
        setBusy(false);
        event.target.value = '';
      }
    };
    metadataVideo.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      setMessage('Could not read this video file. Try another supported format.');
      event.target.value = '';
    };
    metadataVideo.src = objectUrl;
  }

  return (
    <section style={{ marginTop: 16, paddingTop: 14, borderTop: '1px solid #e4ebe1' }} aria-label={`Video for ${listing.title}`}>
      <strong>Listing video</strong>
      {listing.video?.url ? (
        <video controls preload="metadata" src={listing.video.url} style={{ display: 'block', width: '100%', maxHeight: 220, marginTop: 10, borderRadius: 10, background: '#17251b' }}>
          Your browser does not support video playback.
        </video>
      ) : (
        <>
          <p style={{ fontSize: 13, color: '#68816c' }}>Optional: add one MP4, WebM, MOV or M4V video (max 80 MB, 90 seconds).</p>
          <input ref={inputRef} type="file" accept="video/mp4,video/webm,video/quicktime,video/x-m4v" onChange={upload} disabled={busy} aria-label={`Upload video for ${listing.title}`} />
          {busy && <p role="status">Uploading… {progress}%</p>}
        </>
      )}
      {message && <p role="status" aria-live="polite" style={{ fontSize: 13 }}>{message}</p>}
    </section>
  );
}
