import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  fetchProfile,
  updateProfile,
  updateProfilePicture,
  deleteProfilePicture,
  fetchPromotionStatus,
  clearError,
} from '../store/slices/profileSlice';
import { changePassword } from '../store/slices/authSlice';
import PromotionModal from '../components/profile/PromotionModal';
import BackButton from '../components/common/BackButton';
import LoadingSpinner from '../components/common/LoadingSpinner';
import { formatRole, getSafeUrl } from '../utils/formatters';
import toast from 'react-hot-toast';

const buildEditableForm = (profile) => ({
  firstName: profile?.firstName || '',
  lastName: profile?.lastName || '',
  phoneNumber: profile?.phoneNumber || '',
  department: profile?.department || '',
  degree: profile?.degree || '',
  graduationYear: profile?.graduationYear || '',
  rollNumber: profile?.rollNumber || '',
  location: profile?.location || '',
  bio: profile?.bio || '',
  skills: profile?.skills || '',
  linkedinUrl: profile?.linkedinUrl || '',
  githubUrl: profile?.githubUrl || '',
  twitterUrl: profile?.twitterUrl || '',
  personalWebsite: profile?.personalWebsite || '',
  emailNotifications: profile?.emailNotifications !== false,
  currentCompany: profile?.currentCompany || '',
  currentPosition: profile?.currentPosition || '',
  industry: profile?.industry || '',
  yearsOfExperience: profile?.yearsOfExperience ?? '',
});

const ProfilePage = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { profile, promotionStatus, isLoading, isUpdating, error } = useSelector(
    (state) => state.profile
  );
  const [searchParams] = useSearchParams();
  const [isEditing, setIsEditing] = useState(searchParams.get('edit') === 'true');
  const [showPromotionModal, setShowPromotionModal] = useState(false);

  // Profile picture URL state
  const [picUrl, setPicUrl] = useState('');
  const [showPicForm, setShowPicForm] = useState(false);

  // Change password state
  const [showPwdForm, setShowPwdForm] = useState(false);
  const [pwdData, setPwdData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });
  const [changingPwd, setChangingPwd] = useState(false);

  useEffect(() => {
    dispatch(fetchProfile());
    dispatch(fetchPromotionStatus());
  }, [dispatch]);

  useEffect(() => {
    if (error) {
      toast.error(error);
      dispatch(clearError());
    }
  }, [error, dispatch]);

  const isStudent = profile?.role === 'ROLE_STUDENT';
  const canEditWorkInfo = profile && !isStudent;
  const safeAvatar = getSafeUrl(profile?.profilePicture);

  const openEditMode = () => {
    setIsEditing(true);
  };

  const handleSavePicture = async (e) => {
    e.preventDefault();
    const safe = getSafeUrl(picUrl);
    if (!safe) {
      toast.error('Please enter a valid http:// or https:// image URL');
      return;
    }
    const result = await dispatch(updateProfilePicture(safe));
    if (!result.error) {
      toast.success('Profile picture updated!');
      setPicUrl('');
      setShowPicForm(false);
    }
  };

  const handleDeletePicture = async () => {
    const result = await dispatch(deleteProfilePicture());
    if (!result.error) {
      toast.success('Profile picture removed');
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    if (pwdData.newPassword !== pwdData.confirmPassword) {
      toast.error('New password and confirmation do not match');
      return;
    }
    setChangingPwd(true);
    const result = await dispatch(changePassword(pwdData));
    setChangingPwd(false);
    if (!result.error) {
      toast.success('Password changed! Please sign in again.');
      navigate('/login');
    } else {
      toast.error(result.payload);
    }
  };

  if (isLoading) return <LoadingSpinner message="Loading profile..." />;
  if (!profile) {
    return (
      <div style={styles.errorState}>
        <p style={styles.error}>Failed to load profile</p>
        <button style={styles.editBtn} onClick={() => dispatch(fetchProfile())}>
          Retry
        </button>
      </div>
    );
  }

  return (
    <div style={styles.container}>
      <BackButton to={isStudent || profile.role === 'ROLE_ALUMNI' ? '/dashboard' : '/admin/dashboard'} />
      <h1 style={styles.pageTitle}>My Profile</h1>

      {isStudent && (
        <PromotionBanner
          status={promotionStatus}
          onRequest={() => setShowPromotionModal(true)}
        />
      )}

      {/* Header */}
      <div style={styles.header}>
        <div style={styles.avatar}>
          {safeAvatar ? (
            <img src={safeAvatar} alt="Profile" style={styles.avatarImg} />
          ) : (
            <div style={styles.avatarPlaceholder}>
              {profile.firstName?.[0]}
              {profile.lastName?.[0]}
            </div>
          )}
        </div>
        <div style={{ flex: 1 }}>
          <h2 style={styles.name}>{profile.fullName}</h2>
          <p style={styles.role}>{formatRole(profile.role)}</p>
          {profile.currentPosition && (
            <p style={styles.position}>
              {profile.currentPosition} {profile.currentCompany && `@ ${profile.currentCompany}`}
            </p>
          )}
          <div style={styles.picActions}>
            <button type="button" style={styles.smallBtn} onClick={() => setShowPicForm((v) => !v)}>
              {safeAvatar ? 'Change Picture' : 'Add Picture'}
            </button>
            {safeAvatar && (
              <button type="button" style={styles.smallDangerBtn} onClick={handleDeletePicture}>
                Remove Picture
              </button>
            )}
          </div>
        </div>
      </div>

      {showPicForm && (
        <form style={styles.picForm} onSubmit={handleSavePicture}>
          <input
            type="url"
            value={picUrl}
            onChange={(e) => setPicUrl(e.target.value)}
            placeholder="https://example.com/photo.jpg"
            style={{ ...styles.input, flex: 1 }}
            required
          />
          <button type="submit" style={styles.editBtn}>Save URL</button>
          <button type="button" style={styles.cancelBtn} onClick={() => setShowPicForm(false)}>Cancel</button>
        </form>
      )}

      {!isEditing ? (
        <ViewMode
          profile={profile}
          canEditWorkInfo={canEditWorkInfo}
          onEdit={openEditMode}
        />
      ) : (
        <EditMode
          key={profile.id}
          initialProfile={profile}
          canEditWorkInfo={canEditWorkInfo}
          onCancel={() => setIsEditing(false)}
          onSaved={() => setIsEditing(false)}
          isUpdating={isUpdating}
        />
      )}

      {/* Security / Change Password */}
      <div style={{ ...styles.card, marginTop: '24px' }}>
        <div style={styles.cardHeader}>
          <h3 style={styles.cardTitle}>Security</h3>
          <button
            type="button"
            style={styles.smallBtn}
            onClick={() => setShowPwdForm((v) => !v)}
          >
            {showPwdForm ? 'Hide' : 'Change Password'}
          </button>
        </div>

        {showPwdForm && (
          <form onSubmit={handleChangePassword} style={styles.pwdForm}>
            <Input
              label="Current Password"
              name="currentPassword"
              type="password"
              value={pwdData.currentPassword}
              onChange={(e) => setPwdData({ ...pwdData, currentPassword: e.target.value })}
              required
            />
            <Input
              label="New Password"
              name="newPassword"
              type="password"
              value={pwdData.newPassword}
              onChange={(e) => setPwdData({ ...pwdData, newPassword: e.target.value })}
              required
            />
            <Input
              label="Confirm New Password"
              name="confirmPassword"
              type="password"
              value={pwdData.confirmPassword}
              onChange={(e) => setPwdData({ ...pwdData, confirmPassword: e.target.value })}
              required
            />
            <p style={styles.hint}>
              8+ characters with uppercase, lowercase, digit, and special character (@#$%^&+=!*).
            </p>
            <div>
              <button type="submit" style={styles.saveBtn} disabled={changingPwd}>
                {changingPwd ? 'Updating...' : 'Update Password'}
              </button>
            </div>
          </form>
        )}
      </div>

      {showPromotionModal && (
        <PromotionModal
          initialStep={promotionStatus?.status === 'PENDING_OTP' ? 2 : 1}
          onClose={() => setShowPromotionModal(false)}
          onSuccess={() => dispatch(fetchPromotionStatus())}
        />
      )}
    </div>
  );
};

const PromotionBanner = ({ status, onRequest }) => {
  if (!status || status.status === 'EXPIRED') {
    return (
      <div style={styles.banner}>
        <div style={styles.bannerIcon}>🎓</div>
        <div style={styles.bannerContent}>
          <h3 style={styles.bannerTitle}>Ready to Graduate?</h3>
          <p style={styles.bannerText}>
            Upgrade to Alumni status to unlock work information, event creation, and directory listing.
          </p>
        </div>
        <button style={styles.bannerBtn} onClick={onRequest}>Request Promotion</button>
      </div>
    );
  }

  if (status.status === 'PENDING_OTP') {
    return (
      <div style={{ ...styles.banner, ...styles.bannerWarning }}>
        <div style={styles.bannerIcon}>📧</div>
        <div style={styles.bannerContent}>
          <h3 style={styles.bannerTitle}>OTP Pending</h3>
          <p style={styles.bannerText}>We sent an OTP to your email. Verify it to continue.</p>
        </div>
        <button style={styles.bannerBtn} onClick={onRequest}>Verify OTP</button>
      </div>
    );
  }

  if (status.status === 'PENDING_APPROVAL') {
    return (
      <div style={{ ...styles.banner, ...styles.bannerInfo }}>
        <div style={styles.bannerIcon}>⏳</div>
        <div style={styles.bannerContent}>
          <h3 style={styles.bannerTitle}>Promotion Under Review</h3>
          <p style={styles.bannerText}>
            Your request has been submitted! Our team will review it shortly.
          </p>
          <p style={styles.bannerSmall}>
            Requested: {new Date(status.requestedAt).toLocaleString()}
          </p>
        </div>
      </div>
    );
  }

  if (status.status === 'REJECTED') {
    return (
      <div style={{ ...styles.banner, ...styles.bannerDanger }}>
        <div style={styles.bannerIcon}>❌</div>
        <div style={styles.bannerContent}>
          <h3 style={styles.bannerTitle}>Promotion Request Rejected</h3>
          <p style={styles.bannerText}>Reason: {status.adminRemarks || 'Not specified'}</p>
          <p style={styles.bannerSmall}>You can request again after 24 hours.</p>
        </div>
      </div>
    );
  }

  return null;
};

const ViewMode = ({ profile, canEditWorkInfo, onEdit }) => {
  const socialLinks = [
    { label: 'LinkedIn', url: getSafeUrl(profile.linkedinUrl) },
    { label: 'GitHub', url: getSafeUrl(profile.githubUrl) },
    { label: 'Twitter', url: getSafeUrl(profile.twitterUrl) },
    { label: 'Website', url: getSafeUrl(profile.personalWebsite) },
  ].filter((l) => l.url);

  return (
    <div style={styles.card}>
      <div style={styles.cardHeader}>
        <h3 style={styles.cardTitle}>Profile Information</h3>
        <button style={styles.editBtn} onClick={onEdit}>Edit Profile</button>
      </div>

      <div style={styles.grid}>
        <Field label="Email" value={profile.email} />
        <Field label="Phone" value={profile.phoneNumber} />
        <Field label="Department" value={profile.department} />
        <Field label="Degree" value={profile.degree} />
        <Field label="Graduation Year" value={profile.graduationYear} />
        <Field label="Roll Number" value={profile.rollNumber} />
        <Field label="Location" value={profile.location} />
        <Field
          label="Email Notifications"
          value={profile.emailNotifications === false ? 'Off' : 'On'}
        />

        {canEditWorkInfo && (
          <>
            <Field label="Company" value={profile.currentCompany} />
            <Field label="Position" value={profile.currentPosition} />
            <Field label="Industry" value={profile.industry} />
            <Field
              label="Experience"
              value={profile.yearsOfExperience != null ? `${profile.yearsOfExperience} years` : null}
            />
          </>
        )}
      </div>

      {profile.bio && (
        <div style={styles.section}>
          <h4 style={styles.sectionTitle}>Bio</h4>
          <p style={styles.sectionText}>{profile.bio}</p>
        </div>
      )}

      {profile.skills && (
        <div style={styles.section}>
          <h4 style={styles.sectionTitle}>Skills</h4>
          <div style={styles.skills}>
            {profile.skills.split(',').filter((s) => s.trim()).map((s, i) => (
              <span key={i} style={styles.skillTag}>{s.trim()}</span>
            ))}
          </div>
        </div>
      )}

      {socialLinks.length > 0 && (
        <div style={styles.section}>
          <h4 style={styles.sectionTitle}>Links</h4>
          <div style={styles.skills}>
            {socialLinks.map((l) => (
              <a
                key={l.label}
                href={l.url}
                target="_blank"
                rel="noopener noreferrer"
                style={styles.socialLink}
              >
                {l.label} ↗
              </a>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

const EditMode = ({ initialProfile, canEditWorkInfo, onCancel, onSaved, isUpdating }) => {
  const dispatch = useDispatch();
  const [formData, setFormData] = useState(() => buildEditableForm(initialProfile));

  const onChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    const payload = {
      firstName: formData.firstName.trim() || undefined,
      lastName: formData.lastName.trim() || undefined,
      phoneNumber: formData.phoneNumber.trim() || undefined,
      department: formData.department.trim(),
      degree: formData.degree.trim(),
      graduationYear: formData.graduationYear.trim() || undefined,
      rollNumber: formData.rollNumber.trim(),
      location: formData.location.trim(),
      bio: formData.bio.trim(),
      skills: formData.skills.trim(),
      linkedinUrl: formData.linkedinUrl.trim(),
      githubUrl: formData.githubUrl.trim(),
      twitterUrl: formData.twitterUrl.trim(),
      personalWebsite: formData.personalWebsite.trim(),
      emailNotifications: formData.emailNotifications,
    };

    if (canEditWorkInfo) {
      payload.currentCompany = formData.currentCompany.trim();
      payload.currentPosition = formData.currentPosition.trim();
      payload.industry = formData.industry.trim();
      payload.yearsOfExperience =
        formData.yearsOfExperience === '' ? undefined : Number(formData.yearsOfExperience);
    }

    const result = await dispatch(updateProfile(payload));
    if (!result.error) {
      toast.success('Profile updated!');
      onSaved();
    }
  };

  return (
  <form style={styles.card} onSubmit={onSubmit}>
    <div style={styles.cardHeader}>
      <h3 style={styles.cardTitle}>Edit Profile</h3>
    </div>

    <div style={styles.grid}>
      <Input label="First Name" name="firstName" value={formData.firstName} onChange={onChange} required />
      <Input label="Last Name" name="lastName" value={formData.lastName} onChange={onChange} required />
      <Input label="Phone" name="phoneNumber" value={formData.phoneNumber} onChange={onChange} />
      <Input label="Department" name="department" value={formData.department} onChange={onChange} />
      <Input label="Degree" name="degree" value={formData.degree} onChange={onChange} />
      <Input label="Graduation Year" name="graduationYear" value={formData.graduationYear} onChange={onChange} placeholder="2025" />
      <Input label="Roll Number" name="rollNumber" value={formData.rollNumber} onChange={onChange} />
      <Input label="Location" name="location" value={formData.location} onChange={onChange} />
    </div>

    {canEditWorkInfo ? (
      <>
        <div style={styles.sectionDivider}>
          <h4 style={styles.sectionTitle}>Professional Information</h4>
        </div>
        <div style={styles.grid}>
          <Input label="Company" name="currentCompany" value={formData.currentCompany} onChange={onChange} />
          <Input label="Position" name="currentPosition" value={formData.currentPosition} onChange={onChange} />
          <Input label="Industry" name="industry" value={formData.industry} onChange={onChange} />
          <Input label="Years of Experience" name="yearsOfExperience" value={formData.yearsOfExperience} onChange={onChange} type="number" min="0" max="80" />
        </div>
      </>
    ) : (
      <div style={styles.lockedNote}>
        🔒 Professional information is locked for students. Request promotion to unlock.
      </div>
    )}

    <div style={styles.sectionDivider}>
      <h4 style={styles.sectionTitle}>Social Links</h4>
    </div>
    <div style={styles.grid}>
      <Input label="LinkedIn URL" name="linkedinUrl" value={formData.linkedinUrl} onChange={onChange} type="url" placeholder="https://linkedin.com/in/..." />
      <Input label="GitHub URL" name="githubUrl" value={formData.githubUrl} onChange={onChange} type="url" placeholder="https://github.com/..." />
      <Input label="Twitter URL" name="twitterUrl" value={formData.twitterUrl} onChange={onChange} type="url" placeholder="https://x.com/..." />
      <Input label="Personal Website" name="personalWebsite" value={formData.personalWebsite} onChange={onChange} type="url" placeholder="https://..." />
    </div>

    <div style={styles.formGroup}>
      <label style={styles.label}>Bio</label>
      <textarea
        name="bio"
        value={formData.bio}
        onChange={onChange}
        rows={3}
        style={styles.textarea}
        placeholder="Tell us about yourself..."
      />
    </div>

    <div style={styles.formGroup}>
      <label style={styles.label}>Skills (comma separated)</label>
      <input
        name="skills"
        value={formData.skills}
        onChange={onChange}
        style={styles.input}
        placeholder="Java, Spring Boot, React..."
      />
    </div>

    <label style={styles.checkboxLabel}>
      <input
        type="checkbox"
        name="emailNotifications"
        checked={formData.emailNotifications}
        onChange={onChange}
      />
      <span>Receive event reminder and update emails</span>
    </label>

    <div style={styles.buttonGroup}>
      <button type="submit" style={styles.saveBtn} disabled={isUpdating}>
        {isUpdating ? 'Saving...' : 'Save Changes'}
      </button>
      <button type="button" style={styles.cancelBtn} onClick={onCancel}>Cancel</button>
    </div>
  </form>
  );
};

const Field = ({ label, value }) => (
  <div style={styles.field}>
    <span style={styles.fieldLabel}>{label}</span>
    <span style={styles.fieldValue}>{value || 'N/A'}</span>
  </div>
);

const Input = ({ label, name, value, onChange, type = 'text', placeholder, required, min, max }) => (
  <div style={styles.field}>
    <label style={styles.label}>{label}</label>
    <input
      type={type}
      name={name}
      value={value}
      onChange={onChange}
      placeholder={placeholder}
      required={required}
      min={min}
      max={max}
      style={styles.input}
    />
  </div>
);

const styles = {
  container: { maxWidth: '900px', margin: '32px auto', padding: '0 20px 40px' },
  pageTitle: { fontSize: '28px', fontWeight: '700', color: '#1e293b', marginBottom: '24px' },
  errorState: { textAlign: 'center', padding: '60px' },
  error: { color: '#ef4444', marginBottom: '12px' },
  banner: {
    display: 'flex',
    alignItems: 'center',
    gap: '20px',
    padding: '24px',
    background: 'linear-gradient(135deg, #eef2ff 0%, #f0f9ff 100%)',
    border: '1px solid #c7d2fe',
    borderRadius: '16px',
    marginBottom: '24px',
    flexWrap: 'wrap',
  },
  bannerWarning: { background: '#fef3c7', borderColor: '#fcd34d' },
  bannerInfo: { background: '#dbeafe', borderColor: '#93c5fd' },
  bannerDanger: { background: '#fee2e2', borderColor: '#fca5a5' },
  bannerIcon: { fontSize: '40px' },
  bannerContent: { flex: 1, minWidth: '200px' },
  bannerTitle: { fontSize: '17px', fontWeight: '700', color: '#1e293b', margin: '0 0 6px 0' },
  bannerText: { fontSize: '14px', color: '#475569', margin: '0 0 4px 0' },
  bannerSmall: { fontSize: '12px', color: '#64748b', margin: '4px 0 0 0' },
  bannerBtn: {
    padding: '10px 20px',
    background: '#4f46e5',
    color: 'white',
    border: 'none',
    borderRadius: '10px',
    fontWeight: '600',
    fontSize: '14px',
    cursor: 'pointer',
    whiteSpace: 'nowrap',
  },
  header: {
    display: 'flex',
    gap: '20px',
    alignItems: 'center',
    padding: '24px',
    background: 'white',
    borderRadius: '16px',
    marginBottom: '16px',
    boxShadow: '0 1px 3px rgba(0,0,0,0.08)',
    flexWrap: 'wrap',
  },
  avatar: { flexShrink: 0 },
  avatarImg: { width: '80px', height: '80px', borderRadius: '50%', objectFit: 'cover' },
  avatarPlaceholder: {
    width: '80px',
    height: '80px',
    borderRadius: '50%',
    background: 'linear-gradient(135deg, #4f46e5 0%, #06b6d4 100%)',
    color: 'white',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: '28px',
    fontWeight: '700',
  },
  name: { fontSize: '22px', fontWeight: '700', color: '#1e293b', margin: '0 0 4px 0' },
  role: { fontSize: '14px', color: '#4f46e5', fontWeight: '600', margin: '0 0 4px 0' },
  position: { fontSize: '14px', color: '#64748b', margin: '0 0 8px 0' },
  picActions: { display: 'flex', gap: '8px', flexWrap: 'wrap', marginTop: '8px' },
  picForm: { display: 'flex', gap: '10px', marginBottom: '20px', flexWrap: 'wrap' },
  smallBtn: {
    padding: '7px 14px',
    background: '#eef2ff',
    color: '#4f46e5',
    border: 'none',
    borderRadius: '8px',
    fontSize: '12px',
    fontWeight: '600',
    cursor: 'pointer',
  },
  smallDangerBtn: {
    padding: '7px 14px',
    background: '#fee2e2',
    color: '#dc2626',
    border: 'none',
    borderRadius: '8px',
    fontSize: '12px',
    fontWeight: '600',
    cursor: 'pointer',
  },
  card: {
    background: 'white',
    padding: '28px',
    borderRadius: '16px',
    boxShadow: '0 1px 3px rgba(0,0,0,0.08)',
  },
  cardHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '20px',
    paddingBottom: '14px',
    borderBottom: '1px solid #f1f5f9',
  },
  cardTitle: { fontSize: '18px', fontWeight: '700', color: '#1e293b', margin: 0 },
  editBtn: {
    padding: '8px 20px',
    background: '#4f46e5',
    color: 'white',
    border: 'none',
    borderRadius: '8px',
    fontWeight: '600',
    fontSize: '14px',
    cursor: 'pointer',
  },
  grid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
    gap: '18px',
    marginBottom: '20px',
  },
  field: { display: 'flex', flexDirection: 'column', gap: '4px' },
  fieldLabel: { fontSize: '12px', color: '#94a3b8', fontWeight: '600', textTransform: 'uppercase' },
  fieldValue: { fontSize: '15px', color: '#1e293b' },
  section: { marginTop: '20px', paddingTop: '20px', borderTop: '1px solid #f1f5f9' },
  sectionDivider: { marginTop: '20px', marginBottom: '16px', paddingTop: '20px', borderTop: '1px solid #f1f5f9' },
  sectionTitle: { fontSize: '15px', fontWeight: '700', color: '#475569', margin: '0 0 12px 0' },
  sectionText: { fontSize: '14px', color: '#475569', lineHeight: '1.6', margin: 0 },
  skills: { display: 'flex', flexWrap: 'wrap', gap: '8px' },
  skillTag: {
    padding: '5px 12px',
    background: '#eef2ff',
    color: '#4f46e5',
    borderRadius: '20px',
    fontSize: '13px',
    fontWeight: '600',
  },
  socialLink: {
    padding: '6px 14px',
    background: '#f8fafc',
    border: '1px solid #e2e8f0',
    color: '#4f46e5',
    borderRadius: '20px',
    fontSize: '13px',
    fontWeight: '600',
    textDecoration: 'none',
  },
  formGroup: { display: 'flex', flexDirection: 'column', gap: '6px', marginBottom: '16px' },
  label: { fontSize: '13px', fontWeight: '600', color: '#475569' },
  input: {
    padding: '10px 12px',
    border: '1.5px solid #e2e8f0',
    borderRadius: '8px',
    fontSize: '14px',
    outline: 'none',
    fontFamily: 'inherit',
  },
  textarea: {
    padding: '10px 12px',
    border: '1.5px solid #e2e8f0',
    borderRadius: '8px',
    fontSize: '14px',
    outline: 'none',
    resize: 'vertical',
    fontFamily: 'inherit',
  },
  lockedNote: {
    padding: '12px 16px',
    background: '#fef3c7',
    border: '1px solid #fcd34d',
    borderRadius: '10px',
    fontSize: '13px',
    color: '#92400e',
    marginBottom: '16px',
  },
  checkboxLabel: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    fontSize: '14px',
    color: '#334155',
    marginBottom: '20px',
    cursor: 'pointer',
  },
  pwdForm: { display: 'flex', flexDirection: 'column', gap: '14px', maxWidth: '420px' },
  hint: { fontSize: '12px', color: '#64748b', margin: 0 },
  buttonGroup: { display: 'flex', gap: '12px', marginTop: '8px' },
  saveBtn: {
    padding: '12px 28px',
    background: 'linear-gradient(135deg, #4f46e5 0%, #06b6d4 100%)',
    color: 'white',
    border: 'none',
    borderRadius: '10px',
    fontWeight: '700',
    fontSize: '14px',
    cursor: 'pointer',
  },
  cancelBtn: {
    padding: '12px 28px',
    background: '#f1f5f9',
    color: '#475569',
    border: 'none',
    borderRadius: '10px',
    fontWeight: '600',
    fontSize: '14px',
    cursor: 'pointer',
  },
};

export default ProfilePage;
