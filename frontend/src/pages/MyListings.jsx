
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api, { isAuthenticated } from '../api';
import Navbar from '../components/Navbar';
import ListingVideoManager from '../components/ListingVideoManager';

const categories = [
  { label: 'Cycles', value: 'cycles' },
  { label: 'Books', value: 'books' },
  { label: 'Electronics', value: 'electronics' },
  { label: 'Accessories', value: 'accessories' },
  { label: 'Furniture', value: 'furniture' },
  { label: 'Sports', value: 'sports' },
  { label: 'Other', value: 'other' },
];

function MyListings() {
  const [listings, setListings] = useState([]);
  const [activeReservations, setActiveReservations] = useState([]);
  const [reservationActivity, setReservationActivity] = useState([]);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState({
    title: '',
    category: 'Books',
    condition: 'good',
    price: '',
    pickupPoint: '',
    description: '',
  });
  const [message, setMessage] = useState('');
  const [handoverCodes, setHandoverCodes] = useState({});
  const [handoverMessages, setHandoverMessages] = useState({});
  const [handoverSubmitting, setHandoverSubmitting] = useState({});

  function getReservationDuration(reservation) {
    if (reservation.durationMinutes) return `${reservation.durationMinutes} minutes`;
    if (reservation.durationHours) return `${reservation.durationHours} hours`;
    return 'Default duration';
  }

  async function refreshMyListings() {
    if (!isAuthenticated()) {
      setListings([]);
      return;
    }

    try {
      const [listingResponse, reservationResponse, activityResponse] = await Promise.all([
        api.get('/listings/me/listings'),
        api.get('/reservations/seller/active'),
        api.get('/reservations/seller/activity'),
      ]);
      setListings(listingResponse.data.listings || []);
      setActiveReservations(reservationResponse.data.reservations || []);
      setReservationActivity(activityResponse.data.reservations || []);
    } catch (error) {
      setMessage(error.response?.data?.message || 'Could not load your listings.');
    }
  }

  useEffect(() => {
    refreshMyListings();
  }, []);

  function startEditing(item) {
    setEditingId(item._id);

    setForm({
      title: item.title || '',
      category: item.category || 'books',
      condition: item.condition || 'good',
      price: item.price ?? '',
      pickupPoint: item.pickupPoint || '',
      description: item.description || '',
    });

    setMessage('');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function cancelEditing() {
    setEditingId(null);
    setForm({
      title: '',
      category: 'Books',
      condition: 'good',
      price: '',
      pickupPoint: '',
      description: '',
    });
    setMessage('');
  }

  function handleChange(event) {
    const { name, value } = event.target;

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  }

  async function handleUpdate(event) {
    event.preventDefault();

    const title = form.title.trim();
    const pickupPoint = form.pickupPoint.trim();
    const description = form.description.trim();
    const price = Number(form.price);

    if (!isAuthenticated()) {
      setMessage('Please log in to edit your listing.');
      return;
    }

    if (
      !title ||
      !pickupPoint ||
      !description ||
      form.price === '' ||
      !Number.isFinite(price) ||
      price < 0 ||
      price > 1000000
    ) {
      setMessage('Please enter valid details for every field.');
      return;
    }

    const formData = new FormData();
    formData.append('title', title);
    formData.append('category', form.category);
    formData.append('condition', form.condition);
    formData.append('price', String(price));
    formData.append('pickupPoint', pickupPoint);
    formData.append('description', description);

    try {
      const response = await api.put(`/listings/${editingId}`, formData);
      setEditingId(null);
      setMessage(response.data.message || 'Listing updated successfully.');
      await refreshMyListings();

      setForm({
        title: '',
        category: 'Books',
        condition: 'good',
        price: '',
        pickupPoint: '',
        description: '',
      });
    } catch (error) {
      setMessage(error.response?.data?.message || 'Could not update this listing.');
    }
  }

  async function handleDelete(item) {
    if (!window.confirm(`Delete "${item.title}" permanently?`)) return;

    try {
      const response = await api.delete(`/listings/${item._id}`);
      if (editingId === item._id) cancelEditing();
      setMessage(response.data.message || 'Listing deleted successfully.');
      await refreshMyListings();
    } catch (error) {
      setMessage(error.response?.data?.message || 'Could not delete this listing.');
    }
  }

  async function confirmHandover(reservation) {
    const code = (handoverCodes[reservation._id] || '').trim();
    if (!/^\d{4}$/.test(code)) {
      setHandoverMessages((previous) => ({
        ...previous,
        [reservation._id]: "Enter the buyer's valid 4-digit code.",
      }));
      return;
    }

    setHandoverSubmitting((previous) => ({
      ...previous,
      [reservation._id]: true,
    }));
    setHandoverMessages((previous) => ({
      ...previous,
      [reservation._id]: '',
    }));

    try {
      await api.post(`/reservations/${reservation._id}/handover`, { code });
      setHandoverMessages((previous) => ({
        ...previous,
        [reservation._id]: 'Handover confirmed. Listing marked as sold.',
      }));
      setHandoverCodes((previous) => ({
        ...previous,
        [reservation._id]: '',
      }));
      await refreshMyListings();
    } catch (error) {
      setHandoverMessages((previous) => ({
        ...previous,
        [reservation._id]:
          error.response?.data?.message || 'Could not confirm handover.',
      }));
    } finally {
      setHandoverSubmitting((previous) => ({
        ...previous,
        [reservation._id]: false,
      }));
    }
  }

  return (
    <>
      <Navbar showListItem={false} />
      <main
        style={{
          maxWidth: '1100px',
          margin: '0 auto',
          padding: '32px 20px 60px',
          color: '#304c39',
        }}
      >
      <h1>My Listings</h1>
      <p>Manage the items you have shared on Saanjha.</p>
      <p>
        <Link
          className="primary-button"
          to="/"
          state={{ openListingForm: true }}
        >
          + List an item
        </Link>
      </p>

      {message && (
        <p role="status" aria-live="polite">
          {message}
        </p>
      )}

      {activeReservations.length > 0 && (
        <section
          aria-labelledby="pending-handovers-title"
          style={{
            margin: '28px 0',
            padding: '22px',
            border: '1px solid #d8e2d5',
            borderRadius: '14px',
            background: '#f3f7f0',
          }}
        >
          <h2 id="pending-handovers-title">Pending handovers</h2>
          <p>Enter the 4-digit code provided by the buyer after meeting them.</p>
          {activeReservations.map((reservation) => (
            <div
              key={reservation._id}
              style={{
                display: 'flex',
                flexWrap: 'wrap',
                alignItems: 'end',
                gap: '12px',
                padding: '14px 0',
                borderTop: '1px solid #d8e2d5',
              }}
            >
              <div style={{ flex: '1 1 220px' }}>
                <strong>{reservation.listing?.title || 'Reserved item'}</strong>
                <p style={{ margin: '6px 0 0' }}>
                  Buyer: {reservation.buyer?.name || reservation.buyer?.email || 'Student'}
                </p>
                {reservation.buyer?.email && (
                  <p style={{ margin: '6px 0 0' }}>
                    Buyer contact: {reservation.buyer.email}
                  </p>
                )}
              </div>
              <label>
                Handover code
                <input
                  type="text"
                  inputMode="numeric"
                  maxLength={4}
                  value={handoverCodes[reservation._id] || ''}
                  onChange={(event) => {
                    const value = event.target.value.replace(/\D/g, '').slice(0, 4);
                    setHandoverCodes((previous) => ({
                      ...previous,
                      [reservation._id]: value,
                    }));
                  }}
                  style={{ ...inputStyle, width: '130px' }}
                />
              </label>
              <button
                type="button"
                onClick={() => confirmHandover(reservation)}
                disabled={handoverSubmitting[reservation._id]}
                style={buttonStyle}
              >
                {handoverSubmitting[reservation._id]
                  ? 'Confirming...'
                  : 'Confirm handover'}
              </button>
              {handoverMessages[reservation._id] && (
                <p role="status" style={{ flexBasis: '100%', margin: 0 }}>
                  {handoverMessages[reservation._id]}
                </p>
              )}
            </div>
          ))}
        </section>
      )}

      {reservationActivity.length > 0 && (
        <section
          aria-labelledby="reservation-activity-title"
          style={{
            margin: '28px 0',
            padding: '22px',
            border: '1px solid #d8e2d5',
            borderRadius: '14px',
            background: '#fff',
          }}
        >
          <h2 id="reservation-activity-title">Reservation activity</h2>
          {reservationActivity.map((reservation) => (
            <article
              key={reservation._id}
              style={{
                padding: '14px 0',
                borderTop: '1px solid #d8e2d5',
              }}
            >
              <strong>{reservation.listing?.title || 'Reserved item'}</strong>
              <p style={{ margin: '6px 0' }}>
                Buyer: {reservation.buyer?.name || reservation.buyer?.email || 'Student'}
              </p>
              <p style={{ margin: '6px 0' }}>
                Status: {reservation.status}
                {reservation.createdAt
                  ? ` \u00B7 ${new Date(reservation.createdAt).toLocaleString()}`
                  : ''}
              </p>
              <p style={{ margin: '6px 0' }}>
                Reserved for: {getReservationDuration(reservation)}
              </p>
              {reservation.expiresAt && (
                <p style={{ margin: '6px 0' }}>
                  Reserved until: {new Date(reservation.expiresAt).toLocaleString()}
                </p>
              )}
              {reservation.journey?.length > 0 && (
                <ul>
                  {reservation.journey.map((event) => (
                    <li key={event._id}>
                      {event.event} {'\u00B7'} {new Date(event.createdAt).toLocaleString()}
                    </li>
                  ))}
                </ul>
              )}
            </article>
          ))}
        </section>
      )}

      {editingId !== null && (
        <section
          style={{
            background: '#f3f7f0',
            border: '1px solid #c8d8c7',
            borderRadius: '14px',
            padding: '22px',
            margin: '24px 0',
          }}
        >
          <h2>Edit Listing</h2>

          <form
            onSubmit={handleUpdate}
            style={{
              display: 'grid',
              gridTemplateColumns:
                'repeat(auto-fit, minmax(220px, 1fr))',
              gap: '16px',
            }}
          >
            <label>
              Item name
              <input
                name="title"
                value={form.title}
                onChange={handleChange}
                maxLength={100}
                required
                style={inputStyle}
              />
            </label>

            <label>
              Category
              <select
                name="category"
                value={form.category}
                onChange={handleChange}
                required
                style={inputStyle}
              >
                {categories.map((category) => (
                  <option key={category.value} value={category.value}>
                    {category.label}
                  </option>
                ))}
              </select>
            </label>

            <label>
              Condition
              <select
                name="condition"
                value={form.condition}
                onChange={handleChange}
                required
                style={inputStyle}
              >
                <option value="new">New</option>
                <option value="like-new">Like New</option>
                <option value="good">Good</option>
                <option value="fair">Fair</option>
                <option value="poor">Poor</option>
              </select>
            </label>

            <label>
              Price ({'\u20B9'})
              <input
                name="price"
                type="number"
                min="0"
                max="1000000"
                step="1"
                value={form.price}
                onChange={handleChange}
                required
                style={inputStyle}
              />
            </label>

            <label>
              Pickup point
              <input
                name="pickupPoint"
                value={form.pickupPoint}
                onChange={handleChange}
                maxLength={100}
                required
                style={inputStyle}
              />
            </label>

            <label style={{ gridColumn: '1 / -1' }}>
              Description
              <textarea
                name="description"
                value={form.description}
                onChange={handleChange}
                maxLength={1000}
                rows={4}
                required
                style={inputStyle}
              />
            </label>

            <div
              style={{
                gridColumn: '1 / -1',
                display: 'flex',
                flexWrap: 'wrap',
                gap: '10px',
              }}
            >
              <button type="submit" style={buttonStyle}>
                Save Changes
              </button>

              <button
                type="button"
                onClick={cancelEditing}
                style={secondaryButtonStyle}
              >
                Cancel
              </button>
            </div>
          </form>

          <p>
            Your existing product photo will be kept when you edit
            the text details.
          </p>
        </section>
      )}

      {listings.length === 0 ? (
        <section style={{ padding: '32px 0' }}>
          <h2>No listings yet</h2>
          <p>
            Items you publish from the listing form will appear here.
          </p>
        </section>
      ) : (
        <div
          style={{
            display: 'grid',
            gridTemplateColumns:
              'repeat(auto-fit, minmax(240px, 1fr))',
            gap: '22px',
            marginTop: '28px',
          }}
        >
          {listings.map((item, index) => {
            const itemId = item._id;
            const image = item.images?.[0] || item.image || '';

            return (
              <article
                key={itemId ?? index}
                style={{
                  border: '1px solid #d8e2d5',
                  borderRadius: '14px',
                  padding: '16px',
                  background: '#fff',
                  minWidth: 0,
                }}
              >
                {image ? (
                  <img
                    src={image}
                    alt={item.title || 'Listed item'}
                    style={{
                      width: '100%',
                      height: '180px',
                      objectFit: 'cover',
                      borderRadius: '10px',
                    }}
                  />
                ) : (
                  <div
                    style={{
                      height: '130px',
                      display: 'grid',
                      placeItems: 'center',
                      background: '#f3f7f0',
                      borderRadius: '10px',
                      fontSize: '44px',
                    }}
                    aria-label="No product photo"
                  >
                    {item.emoji || '\u{1F4E6}'}
                  </div>
                )}

                <h2>{item.title || 'Untitled item'}</h2>

                <p>
                  {item.description || 'No description available.'}
                </p>

                <p>
                  <strong>Category:</strong>{' '}
                  {item.category || 'Not specified'}
                </p>

                <p>
                  <strong>Price:</strong> {'\u20B9'}
                  {item.price ?? 'Not specified'}
                </p>

                <p>
                  <strong>Pickup:</strong>{' '}
                  {item.pickupPoint || 'Not specified'}
                </p>

                <p>
                  <strong>Status:</strong>{' '}
                  {item.status || 'Approved'}
                </p>

                <div
                  style={{
                    display: 'flex',
                    flexWrap: 'wrap',
                    gap: '10px',
                    marginTop: '16px',
                  }}
                >
                  <button
                    type="button"
                    onClick={() => startEditing(item)}
                    disabled={!itemId}
                    style={buttonStyle}
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(item)}
                    disabled={!itemId}
                    style={{ ...secondaryButtonStyle, background: '#f8e5e2', color: '#9b3028' }}
                  >
                    Delete
                  </button>
                </div>
                <ListingVideoManager listing={item} onUploaded={refreshMyListings} />
              </article>
            );
          })}
        </div>
      )}
      </main>
    </>
  );
}

const inputStyle = {
  display: 'block',
  width: '100%',
  boxSizing: 'border-box',
  marginTop: '7px',
  padding: '11px',
  border: '1px solid #c8d8c7',
  borderRadius: '8px',
  font: 'inherit',
  background: '#fff',
  color: '#304c39',
};

const buttonStyle = {
  padding: '10px 16px',
  border: 'none',
  borderRadius: '8px',
  background: '#42694b',
  color: '#fff',
  cursor: 'pointer',
  font: 'inherit',
};

const secondaryButtonStyle = {
  ...buttonStyle,
  background: '#e6eee3',
  color: '#304c39',
};

export default MyListings;
