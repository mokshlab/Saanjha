import { useEffect, useRef, useState } from 'react';
import api, { isAuthenticated } from '../api';

const categories = ['Cycles', 'Books', 'Electronics', 'Accessories', 'Furniture', 'Sports', 'Other'];

export default function ListingForm({ onSubmitted }) {
  const [submitting, setSubmitting] = useState(false);
  const [formMessage, setFormMessage] = useState('');
  const [selectedImages, setSelectedImages] = useState([]);
  const [imagePreviews, setImagePreviews] = useState([]);
  const [imageError, setImageError] = useState('');
  const [selectedVideo, setSelectedVideo] = useState(null);
  const [videoPreview, setVideoPreview] = useState('');
  const [videoError, setVideoError] = useState('');

  const imageInputRef = useRef(null);
  const videoInputRef = useRef(null);

  useEffect(() => {
    if (!selectedImages.length) {
      setImagePreviews([]);
      return undefined;
    }

    const urls = selectedImages.map((file) => URL.createObjectURL(file));
    setImagePreviews(urls);
    return () => urls.forEach((url) => URL.revokeObjectURL(url));
  }, [selectedImages]);

  useEffect(() => {
    if (!selectedVideo) {
      setVideoPreview('');
      return undefined;
    }

    const url = URL.createObjectURL(selectedVideo);
    setVideoPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [selectedVideo]);

  function handleImageChange(event) {
    const files = Array.from(event.target.files || []);
    setImageError('');
    setFormMessage('');

    if (!files.length) return;

    if (files.some((file) => !file.type.startsWith('image/'))) {
      setSelectedImages([]);
      setImageError('Please choose a valid image file.');
      event.target.value = '';
      return;
    }

    if (files.some((file) => file.size > 5 * 1024 * 1024)) {
      setSelectedImages([]);
      setImageError('Each image must be 5 MB or smaller.');
      event.target.value = '';
      return;
    }

    setSelectedImages(files);
    if (files.length < 2) {
      setImageError('Choose at least two images for a listing.');
    }
  }

  function handleVideoChange(event) {
    const file = event.target.files?.[0];
    setVideoError('');
    setFormMessage('');

    if (!file) return;

    const allowedExtensions = ['.mp4', '.webm', '.mov', '.m4v'];
    const allowedTypes = [
      'video/mp4',
      'video/webm',
      'video/quicktime',
      'video/x-m4v'
    ];
    const extension = file.name.slice(file.name.lastIndexOf('.')).toLowerCase();

    if (!allowedExtensions.includes(extension) || !allowedTypes.includes(file.type)) {
      setVideoError('Choose an MP4, WebM, MOV or M4V video.');
      event.target.value = '';
      return;
    }

    if (file.size > 80 * 1024 * 1024) {
      setVideoError('Video must be 80 MB or smaller.');
      event.target.value = '';
      return;
    }

    const temporaryUrl = URL.createObjectURL(file);
    const videoElement = document.createElement('video');
    videoElement.preload = 'metadata';

    videoElement.onloadedmetadata = () => {
      const duration = videoElement.duration;
      URL.revokeObjectURL(temporaryUrl);

      if (!Number.isFinite(duration) || duration > 90) {
        setSelectedVideo(null);
        setVideoError('Video must be 90 seconds or shorter.');
        event.target.value = '';
        return;
      }

      setSelectedVideo(file);
      setVideoError('');
    };

    videoElement.onerror = () => {
      URL.revokeObjectURL(temporaryUrl);
      setSelectedVideo(null);
      setVideoError('Could not read this video. Please choose another file.');
      event.target.value = '';
    };

    videoElement.src = temporaryUrl;
  }

  function removeSelectedImage() {
    setSelectedImages([]);
    setImageError('');
    if (imageInputRef.current) imageInputRef.current.value = '';
  }

  function removeSelectedVideo() {
    setSelectedVideo(null);
    setVideoError('');
    if (videoInputRef.current) videoInputRef.current.value = '';
  }

  async function handleSubmit(event) {
    event.preventDefault();
    if (submitting) return;

    setSubmitting(true);
    setFormMessage('');
    setImageError('');

    try {
      const form = event.currentTarget;
      const formData = new FormData(form);

      const title = String(formData.get('title') || '').trim();
      const category = String(formData.get('category') || 'books').toLowerCase();
      const condition = String(formData.get('condition') || 'good').toLowerCase();
      const price = Number(formData.get('price'));
      const pickupPoint = String(formData.get('pickupPoint') || '').trim();
      const description = String(formData.get('description') || '').trim();

      if (!title || !pickupPoint || !description || !Number.isFinite(price) || price < 0 || !isAuthenticated()) {
        setFormMessage(
          isAuthenticated()
            ? 'Please enter all required details and a valid price.'
            : 'Please log in before publishing a listing.'
        );
        return;
      }

      if (selectedImages.length < 2) {
        setImageError('Choose at least two images for a listing.');
        return;
      }

      formData.set('category', category);
      formData.set('condition', condition);

      // Video is uploaded separately through the existing video API.
      formData.delete('video');

      const response = await api.post('/listings', formData);
      const listingId = response.data?.listing?._id;

      let successMessage = 'Your listing has been submitted for admin review.';

      if (selectedVideo && listingId) {
        try {
          const videoData = new FormData();
          videoData.append('video', selectedVideo);

          await api.post(`/listings/${listingId}/video`, videoData);
          successMessage = 'Your listing and video have been submitted for admin review.';
        } catch (videoUploadError) {
          const reason = videoUploadError.response?.data?.message || 'Video upload failed.';
          successMessage = `Your listing was created, but the video could not be uploaded: ${reason}`;
        }
      } else if (selectedVideo && !listingId) {
        successMessage = 'Your listing was created, but its video could not be attached. Please contact the team.';
      }

      form.reset();
      setSelectedImages([]);
      setSelectedVideo(null);

      if (imageInputRef.current) imageInputRef.current.value = '';
      if (videoInputRef.current) videoInputRef.current.value = '';

      setVideoError('');
      setImageError('');
      setFormMessage(successMessage);
      onSubmitted?.();
    } catch (error) {
      setFormMessage(error.response?.data?.message || 'Could not submit the listing.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="listing-form-section" aria-labelledby="form-title">
      <h2 id="form-title">Give your item a new home</h2>
      <p className="form-note">Add your item below. Listings are submitted for admin review.</p>

      <form className="listing-form" onSubmit={handleSubmit}>
        <label>
          Item name
          <input required name="title" maxLength={100} placeholder="e.g. Engineering textbook" />
        </label>

        <label>
          Category
          <select name="category" defaultValue="Books">
            {categories.map((item) => <option key={item} value={item}>{item}</option>)}
          </select>
        </label>

        <label>
          Condition
          <select name="condition" defaultValue="good">
            <option value="new">New</option>
            <option value="like-new">Like new</option>
            <option value="good">Good</option>
            <option value="fair">Fair</option>
            <option value="poor">Poor</option>
          </select>
        </label>

        <label>
          Price ({'\u20B9'})
          <input required name="price" type="number" min="0" max="1000000" step="1" placeholder="e.g. 250" />
        </label>

        <label>
          Pickup point
          <input required name="pickupPoint" maxLength={100} placeholder="e.g. Library entrance" />
        </label>

        <label className="form-wide">
          Description
          <textarea required name="description" rows="3" maxLength={1000} placeholder="Describe the condition and details..." />
        </label>

        <div className="form-wide image-upload-field">
          <label htmlFor="item-image" className="upload-heading">
            Product photos <span>(at least 2 required)</span>
          </label>

          <label htmlFor="item-image" className="image-upload-box">
            <span className="upload-icon">{'\u{1F4F8}'}</span>
            <strong>{selectedImages.length ? `${selectedImages.length} photos selected` : 'Click to upload photos'}</strong>
            <span>JPG, PNG, WEBP {'\u00B7'} Maximum 5 MB each</span>
            <input
              ref={imageInputRef}
              id="item-image"
              name="images"
              type="file"
              accept="image/*"
              multiple
              onChange={handleImageChange}
              className="image-file-input"
            />
          </label>

          {imageError && <p className="image-error" role="alert">{imageError}</p>}

          {imagePreviews.length > 0 && (
            <div className="image-preview">
              {imagePreviews.map((preview, index) => (
                <img key={preview} src={preview} alt={`Selected product photo ${index + 1}`} />
              ))}
              <button type="button" className="remove-image-button" onClick={removeSelectedImage}>
                {'\u2715'} Remove photos
              </button>
            </div>
          )}
        </div>

        <div className="form-wide image-upload-field">
          <label htmlFor="item-video" className="upload-heading">
            Product video <span>(optional)</span>
          </label>

          <label htmlFor="item-video" className="image-upload-box">
            <span className="upload-icon">{'\u{1F3A5}'}</span>
            <strong>{selectedVideo ? selectedVideo.name : 'Click to upload a product video'}</strong>
            <span>MP4, WebM, MOV, M4V {'\u00B7'} Maximum 80 MB {'\u00B7'} Up to 90 seconds</span>
            <input
              ref={videoInputRef}
              id="item-video"
              name="video"
              type="file"
              accept=".mp4,.webm,.mov,.m4v,video/mp4,video/webm,video/quicktime,video/x-m4v"
              onChange={handleVideoChange}
              className="image-file-input"
            />
          </label>

          {videoError && <p className="image-error" role="alert">{videoError}</p>}

          {videoPreview && (
            <div className="image-preview">
              <video
                src={videoPreview}
                controls
                preload="metadata"
                style={{ display: 'block', width: '100%', maxWidth: '440px', borderRadius: '12px' }}
              />
              <button type="button" className="remove-image-button" onClick={removeSelectedVideo}>
                {'\u2715'} Remove video
              </button>
            </div>
          )}
        </div>

        <button className="primary-button" type="submit" disabled={submitting}>
          {submitting ? 'Saving item...' : '\u002B Publish listing'}
        </button>
      </form>

      {formMessage && <p className="form-message" role="status">{formMessage}</p>}
    </section>
  );
}
