import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate, useParams } from 'react-router-dom';
import { fetchEventById, updateEvent, clearError } from '../../store/slices/eventSlice';
import { EVENT_CATEGORIES, formatCategory } from '../../utils/formatters';
import BackButton from '../../components/common/BackButton';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import toast from 'react-hot-toast';

const EditEventForm = ({ event, id, isSubmitting }) => {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    title: event.title || '',
    description: event.description || '',
    category: event.category || 'REUNION',
    eventDate: event.eventDate ? event.eventDate.slice(0, 16) : '',
    endDate: event.endDate ? event.endDate.slice(0, 16) : '',
    isOnline: event.isOnline || false,
    location: event.location || '',
    meetingLink: event.meetingLink || '',
    coverImage: event.coverImage || '',
    maxParticipants: event.maxParticipants || '',
    registrationDeadline: event.registrationDeadline
      ? event.registrationDeadline.slice(0, 16)
      : '',
  });

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm((prev) => ({ ...prev, [name]: type === 'checkbox' ? checked : value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!form.title.trim() || !form.category || !form.eventDate) {
      toast.error('Title, category, and event date are required');
      return;
    }
    if (form.isOnline && !form.meetingLink.trim()) {
      toast.error('Meeting link is required for online events');
      return;
    }
    if (!form.isOnline && !form.location.trim()) {
      toast.error('Location is required for in-person events');
      return;
    }

    const payload = {
      title: form.title.trim(),
      description: form.description,
      category: form.category,
      eventDate: form.eventDate,
      endDate: form.endDate || null,
      isOnline: form.isOnline,
      location: form.isOnline ? null : form.location.trim(),
      meetingLink: form.isOnline ? form.meetingLink.trim() : null,
      coverImage: form.coverImage.trim() || null,
      maxParticipants: form.maxParticipants ? parseInt(form.maxParticipants, 10) : null,
      registrationDeadline: form.registrationDeadline || null,
    };

    const result = await dispatch(updateEvent({ id, data: payload }));
    if (!result.error) {
      toast.success('Event updated!');
      navigate(`/events/${id}`);
    }
  };

  return (
    <form onSubmit={handleSubmit} style={styles.card}>
      <div style={styles.section}>
        <h3 style={styles.sectionTitle}>Basic Information</h3>

        <div style={styles.field}>
          <label style={styles.label}>Event Title *</label>
          <input type="text" name="title" value={form.title} onChange={handleChange} style={styles.input} required />
        </div>

        <div style={styles.field}>
          <label style={styles.label}>Category *</label>
          <select name="category" value={form.category} onChange={handleChange} style={styles.select}>
            {EVENT_CATEGORIES.map((c) => (
              <option key={c} value={c}>{formatCategory(c)}</option>
            ))}
          </select>
        </div>

        <div style={styles.field}>
          <label style={styles.label}>Description</label>
          <textarea name="description" value={form.description} onChange={handleChange} rows={5} style={styles.textarea} />
        </div>

        <div style={styles.field}>
          <label style={styles.label}>Cover Image URL</label>
          <input type="url" name="coverImage" value={form.coverImage} onChange={handleChange} style={styles.input} />
        </div>
      </div>

      <div style={styles.section}>
        <h3 style={styles.sectionTitle}>Date & Time</h3>
        <div style={styles.row}>
          <div style={styles.field}>
            <label style={styles.label}>Start Date & Time *</label>
            <input type="datetime-local" name="eventDate" value={form.eventDate} onChange={handleChange} style={styles.input} required />
          </div>
          <div style={styles.field}>
            <label style={styles.label}>End Date & Time</label>
            <input type="datetime-local" name="endDate" value={form.endDate} onChange={handleChange} style={styles.input} />
          </div>
        </div>
      </div>

      <div style={styles.section}>
        <h3 style={styles.sectionTitle}>Location</h3>
        <div style={styles.toggleRow}>
          <label style={styles.toggleLabel}>
            <input type="checkbox" name="isOnline" checked={form.isOnline} onChange={handleChange} style={styles.checkbox} />
            <span>This is an online event</span>
          </label>
        </div>

        {form.isOnline ? (
          <div style={styles.field}>
            <label style={styles.label}>Meeting Link *</label>
            <input type="url" name="meetingLink" value={form.meetingLink} onChange={handleChange} style={styles.input} required />
          </div>
        ) : (
          <div style={styles.field}>
            <label style={styles.label}>Location *</label>
            <input type="text" name="location" value={form.location} onChange={handleChange} style={styles.input} required />
          </div>
        )}
      </div>

      <div style={styles.section}>
        <h3 style={styles.sectionTitle}>Registration (Optional)</h3>
        <div style={styles.row}>
          <div style={styles.field}>
            <label style={styles.label}>Max Participants</label>
            <input type="number" name="maxParticipants" value={form.maxParticipants} onChange={handleChange} min="1" style={styles.input} />
          </div>
          <div style={styles.field}>
            <label style={styles.label}>Registration Deadline</label>
            <input type="datetime-local" name="registrationDeadline" value={form.registrationDeadline} onChange={handleChange} style={styles.input} />
          </div>
        </div>
      </div>

      <div style={styles.actions}>
        <button type="button" onClick={() => navigate(`/events/${id}`)} style={styles.cancelBtn}>Cancel</button>
        <button type="submit" style={styles.submitBtn} disabled={isSubmitting}>
          {isSubmitting ? 'Saving...' : '💾 Save Changes'}
        </button>
      </div>
    </form>
  );
};

const EditEventPage = () => {
  const { id } = useParams();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { currentEvent, isSubmitting, isLoading, error } = useSelector((state) => state.event);
  const { user } = useSelector((state) => state.auth);

  useEffect(() => {
    dispatch(fetchEventById(id));
  }, [dispatch, id]);

  useEffect(() => {
    if (error) {
      toast.error(error);
      dispatch(clearError());
    }
  }, [error, dispatch]);

  const isOrganizer = currentEvent?.organizerId === user?.user?.id;
  const isAdmin = user?.user?.role === 'ROLE_ADMIN' || user?.user?.role === 'ROLE_SUPER_ADMIN';

  useEffect(() => {
    if (currentEvent && currentEvent.id === parseInt(id, 10) && !isOrganizer && !isAdmin) {
      toast.error('You can only edit your own events');
      navigate(`/events/${id}`);
    }
  }, [currentEvent, id, isOrganizer, isAdmin, navigate]);

  if (isLoading || !currentEvent || currentEvent.id !== parseInt(id, 10)) {
    return <LoadingSpinner message="Loading event..." />;
  }

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <BackButton to={`/events/${id}`} label="Back to Event" />
        <h1 style={styles.title}>Edit Event</h1>
        <p style={styles.subtitle}>Update your event details</p>
      </div>

      <EditEventForm key={currentEvent.id} event={currentEvent} id={id} isSubmitting={isSubmitting} />
    </div>
  );
};

const styles = {
  container: { maxWidth: '780px', margin: '40px auto', padding: '0 24px' },
  header: { marginBottom: '28px' },
  title: { fontSize: '28px', fontWeight: '800', color: '#1e293b', margin: '0 0 4px 0' },
  subtitle: { fontSize: '14px', color: '#64748b', margin: 0 },
  card: { background: 'white', borderRadius: '16px', padding: '32px', boxShadow: '0 1px 3px rgba(0,0,0,0.08)', border: '1px solid #f1f5f9' },
  section: { marginBottom: '28px' },
  sectionTitle: { fontSize: '14px', fontWeight: '700', color: '#4f46e5', textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: '16px' },
  field: { display: 'flex', flexDirection: 'column', gap: '6px', marginBottom: '16px', flex: 1 },
  row: { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '16px' },
  label: { fontSize: '13px', fontWeight: '600', color: '#334155' },
  input: { padding: '11px 14px', border: '1.5px solid #e2e8f0', borderRadius: '10px', fontSize: '14px', fontFamily: 'inherit', outline: 'none' },
  textarea: { padding: '11px 14px', border: '1.5px solid #e2e8f0', borderRadius: '10px', fontSize: '14px', fontFamily: 'inherit', outline: 'none', resize: 'vertical' },
  select: { padding: '11px 14px', border: '1.5px solid #e2e8f0', borderRadius: '10px', fontSize: '14px', fontFamily: 'inherit', outline: 'none', background: 'white', cursor: 'pointer' },
  toggleRow: { marginBottom: '16px' },
  toggleLabel: { display: 'flex', alignItems: 'center', gap: '10px', fontSize: '14px', color: '#334155', fontWeight: '500', cursor: 'pointer' },
  checkbox: { width: '18px', height: '18px', cursor: 'pointer' },
  actions: { display: 'flex', gap: '12px', justifyContent: 'flex-end', marginTop: '32px', paddingTop: '24px', borderTop: '1px solid #f1f5f9' },
  cancelBtn: { padding: '12px 24px', background: '#f1f5f9', color: '#475569', border: 'none', borderRadius: '10px', fontWeight: '600', fontSize: '14px', cursor: 'pointer', fontFamily: 'inherit' },
  submitBtn: { padding: '12px 28px', background: 'linear-gradient(135deg, #4f46e5 0%, #06b6d4 100%)', color: 'white', border: 'none', borderRadius: '10px', fontWeight: '700', fontSize: '14px', cursor: 'pointer', fontFamily: 'inherit', boxShadow: '0 4px 12px rgba(79,70,229,0.25)' },
};

export default EditEventPage;
