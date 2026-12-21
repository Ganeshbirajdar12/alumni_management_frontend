import { useState, useEffect, useMemo } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate, Link } from 'react-router-dom';
import {
  FiUser,
  FiMail,
  FiPhone,
  FiLock,
  FiEye,
  FiEyeOff,
  FiCalendar,
  FiBookOpen,
  FiAward,
  FiHash,
  FiCheck,
  FiArrowLeft,
  FiUsers,
  FiShield,
  FiInfo,
} from 'react-icons/fi';
import { register, clearError } from '../../store/slices/authSlice';
import toast from 'react-hot-toast';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PHONE_RE = /^\+?[1-9]\d{1,14}$/;
const YEAR_RE = /^\d{4}$/;

const PASSWORD_RULES = [
  { id: 'len', label: '8+ chars', test: (p) => p.length >= 8 },
  { id: 'upper', label: 'Uppercase', test: (p) => /[A-Z]/.test(p) },
  { id: 'lower', label: 'Lowercase', test: (p) => /[a-z]/.test(p) },
  { id: 'num', label: 'Number', test: (p) => /[0-9]/.test(p) },
  { id: 'sym', label: 'Symbol (@#$%^&+=!*)', test: (p) => /[@#$%^&+=!*]/.test(p) },
  { id: 'space', label: 'No spaces', test: (p) => p.length > 0 && /^\S+$/.test(p) },
];

const getStrengthMeta = (passedCount, hasValue) => {
  if (!hasValue) return { label: '', width: '0%', color: '#e2e8f0' };
  if (passedCount <= 2) return { label: 'Weak', width: '25%', color: '#ef4444' };
  if (passedCount <= 4) return { label: 'Fair', width: '55%', color: '#f59e0b' };
  if (passedCount === 5) return { label: 'Good', width: '80%', color: '#3b82f6' };
  return { label: 'Strong', width: '100%', color: '#10b981' };
};

const Register = () => {
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phoneNumber: '',
    password: '',
    confirmPassword: '',
    graduationYear: '',
    department: '',
    degree: '',
    rollNumber: '',
  });
  const [touched, setTouched] = useState({});
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { isAuthenticated, isLoading, error } = useSelector((state) => state.auth);

  useEffect(() => {
    if (isAuthenticated) {
      navigate('/dashboard');
    }
    return () => {
      dispatch(clearError());
    };
  }, [isAuthenticated, navigate, dispatch]);

  useEffect(() => {
    if (error) {
      toast.error(error);
      dispatch(clearError());
    }
  }, [error, dispatch]);

  const passwordChecks = useMemo(
    () => PASSWORD_RULES.map((rule) => ({ ...rule, ok: rule.test(formData.password) })),
    [formData.password]
  );
  const passedRulesCount = passwordChecks.filter((r) => r.ok).length;
  const strength = getStrengthMeta(passedRulesCount, formData.password.length > 0);

  const errors = useMemo(() => {
    const e = {};
    if (formData.firstName.trim().length < 2) e.firstName = 'Enter at least 2 characters.';
    if (formData.lastName.trim().length < 2) e.lastName = 'Enter at least 2 characters.';
    if (!EMAIL_RE.test(formData.email.trim())) e.email = 'Enter a valid email address.';
    if (!PHONE_RE.test(formData.phoneNumber.trim())) {
      e.phoneNumber = 'Use valid digits or E.164 format (e.g., +919876543210).';
    }
    if (passedRulesCount < PASSWORD_RULES.length) {
      e.password = 'Meet all password requirements below.';
    }
    if (formData.confirmPassword !== formData.password) {
      e.confirmPassword = 'Passwords do not match.';
    }
    if (formData.graduationYear.trim() && !YEAR_RE.test(formData.graduationYear.trim())) {
      e.graduationYear = 'Enter a 4-digit year (e.g., 2026).';
    }
    return e;
  }, [formData, passedRulesCount]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleBlur = (e) => {
    setTouched((prev) => ({ ...prev, [e.target.name]: true }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    setTouched({
      firstName: true,
      lastName: true,
      email: true,
      phoneNumber: true,
      password: true,
      confirmPassword: true,
      graduationYear: true,
    });

    if (Object.keys(errors).length > 0) {
      toast.error('Please fix the highlighted fields before continuing.');
      return;
    }

    const payload = {
      firstName: formData.firstName.trim(),
      lastName: formData.lastName.trim(),
      email: formData.email.trim(),
      password: formData.password,
      phoneNumber: formData.phoneNumber.trim(),
    };
    if (formData.graduationYear.trim()) payload.graduationYear = formData.graduationYear.trim();
    if (formData.department.trim()) payload.department = formData.department.trim();
    if (formData.degree.trim()) payload.degree = formData.degree.trim();
    if (formData.rollNumber.trim()) payload.rollNumber = formData.rollNumber.trim();
    dispatch(register(payload));
  };

  const showErr = (field) => touched[field] && errors[field];

  return (
    <div className="reg-page">
      <div className="reg-shell">
        {/* Left Brand & Value Panel */}
        <aside className="reg-brand-panel" aria-label="AlumniHub Highlights">
          <Link to="/" className="reg-brand-logo">
            <span className="reg-brand-mark">AM</span>
            <span className="reg-brand-name">AlumniHub</span>
          </Link>

          <div className="reg-brand-copy">
            <span className="reg-brand-badge">Student Onboarding</span>
            <h1 className="reg-brand-title">Build lasting campus connections.</h1>
            <p className="reg-brand-subtitle">
              Join AlumniHub to discover events, explore the alumni directory, and
              upgrade seamlessly to Alumni status when you graduate.
            </p>
          </div>

          <ul className="reg-benefits">
            <li>
              <span className="reg-benefit-icon"><FiUsers size={18} /></span>
              <div>
                <strong>Alumni Directory</strong>
                <span>Search verified alumni by batch, company, and skills.</span>
              </div>
            </li>
            <li>
              <span className="reg-benefit-icon"><FiCalendar size={18} /></span>
              <div>
                <strong>Events &amp; Reunions</strong>
                <span>RSVP to webinars and campus meetups with instant reminders.</span>
              </div>
            </li>
            <li>
              <span className="reg-benefit-icon"><FiShield size={18} /></span>
              <div>
                <strong>Simple Promotion Flow</strong>
                <span>Verify via OTP and apply for Alumni status after graduation.</span>
              </div>
            </li>
          </ul>
        </aside>

        {/* Right Form Panel */}
        <main className="reg-form-panel">
          <div className="reg-top-row">
            <Link to="/" className="reg-back-link">
              <FiArrowLeft size={16} />
              <span>Back to Home</span>
            </Link>
            <span className="reg-top-signin">
              Already registered? <Link to="/login">Sign In</Link>
            </span>
          </div>

          <header className="reg-header">
            <h2 className="reg-title">Create Student Account</h2>
            <p className="reg-subtitle">
              Fill in your details below — takes less than a minute.
            </p>
          </header>

          <div className="reg-info-banner" role="note">
            <FiInfo size={16} className="reg-info-icon" />
            <span>
              New accounts start as <strong>Student</strong>. After graduating, you can
              request <strong>Alumni promotion</strong> right from your Profile.
            </span>
          </div>

          <form className="reg-form" onSubmit={handleSubmit} noValidate>
            {/* Name Row */}
            <div className="reg-grid-2">
              <div className="reg-field">
                <label htmlFor="reg-firstName" className="reg-label">
                  First Name <span className="reg-req">*</span>
                </label>
                <div className={`reg-input-wrap ${showErr('firstName') ? 'has-error' : ''}`}>
                  <FiUser size={16} className="reg-input-icon" />
                  <input
                    id="reg-firstName"
                    type="text"
                    name="firstName"
                    value={formData.firstName}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    placeholder="Aarav"
                    autoComplete="given-name"
                    minLength={2}
                    maxLength={50}
                    required
                  />
                </div>
                {showErr('firstName') && <span className="reg-error-text">{errors.firstName}</span>}
              </div>

              <div className="reg-field">
                <label htmlFor="reg-lastName" className="reg-label">
                  Last Name <span className="reg-req">*</span>
                </label>
                <div className={`reg-input-wrap ${showErr('lastName') ? 'has-error' : ''}`}>
                  <FiUser size={16} className="reg-input-icon" />
                  <input
                    id="reg-lastName"
                    type="text"
                    name="lastName"
                    value={formData.lastName}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    placeholder="Sharma"
                    autoComplete="family-name"
                    minLength={2}
                    maxLength={50}
                    required
                  />
                </div>
                {showErr('lastName') && <span className="reg-error-text">{errors.lastName}</span>}
              </div>
            </div>

            {/* Email & Phone Row */}
            <div className="reg-grid-2">
              <div className="reg-field">
                <label htmlFor="reg-email" className="reg-label">
                  Email Address <span className="reg-req">*</span>
                </label>
                <div className={`reg-input-wrap ${showErr('email') ? 'has-error' : ''}`}>
                  <FiMail size={16} className="reg-input-icon" />
                  <input
                    id="reg-email"
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    placeholder="you@college.edu"
                    autoComplete="email"
                    required
                  />
                </div>
                {showErr('email') && <span className="reg-error-text">{errors.email}</span>}
              </div>

              <div className="reg-field">
                <label htmlFor="reg-phone" className="reg-label">
                  Phone Number <span className="reg-req">*</span>
                </label>
                <div className={`reg-input-wrap ${showErr('phoneNumber') ? 'has-error' : ''}`}>
                  <FiPhone size={16} className="reg-input-icon" />
                  <input
                    id="reg-phone"
                    type="tel"
                    name="phoneNumber"
                    value={formData.phoneNumber}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    placeholder="+919876543210"
                    autoComplete="tel"
                    required
                  />
                </div>
                {showErr('phoneNumber') && (
                  <span className="reg-error-text">{errors.phoneNumber}</span>
                )}
              </div>
            </div>

            {/* Password & Confirm Password Row */}
            <div className="reg-grid-2">
              <div className="reg-field">
                <label htmlFor="reg-password" className="reg-label">
                  Password <span className="reg-req">*</span>
                </label>
                <div className={`reg-input-wrap has-toggle ${showErr('password') ? 'has-error' : ''}`}>
                  <FiLock size={16} className="reg-input-icon" />
                  <input
                    id="reg-password"
                    type={showPassword ? 'text' : 'password'}
                    name="password"
                    value={formData.password}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    placeholder="Create a strong password"
                    autoComplete="new-password"
                    required
                  />
                  <button
                    type="button"
                    className="reg-eye-btn"
                    onClick={() => setShowPassword((p) => !p)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? <FiEyeOff size={16} /> : <FiEye size={16} />}
                  </button>
                </div>
                {showErr('password') && <span className="reg-error-text">{errors.password}</span>}
              </div>

              <div className="reg-field">
                <label htmlFor="reg-confirmPassword" className="reg-label">
                  Confirm Password <span className="reg-req">*</span>
                </label>
                <div className={`reg-input-wrap has-toggle ${showErr('confirmPassword') ? 'has-error' : ''}`}>
                  <FiLock size={16} className="reg-input-icon" />
                  <input
                    id="reg-confirmPassword"
                    type={showConfirm ? 'text' : 'password'}
                    name="confirmPassword"
                    value={formData.confirmPassword}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    placeholder="Re-enter password"
                    autoComplete="new-password"
                    required
                  />
                  <button
                    type="button"
                    className="reg-eye-btn"
                    onClick={() => setShowConfirm((p) => !p)}
                    aria-label={showConfirm ? 'Hide confirm password' : 'Show confirm password'}
                  >
                    {showConfirm ? <FiEyeOff size={16} /> : <FiEye size={16} />}
                  </button>
                </div>
                {showErr('confirmPassword') && (
                  <span className="reg-error-text">{errors.confirmPassword}</span>
                )}
              </div>
            </div>

            {/* Password Strength Meter & Rules */}
            <div className="reg-strength-box">
              <div className="reg-strength-header">
                <span>Password strength</span>
                {strength.label && (
                  <strong style={{ color: strength.color }}>{strength.label}</strong>
                )}
              </div>
              <div className="reg-strength-track">
                <div
                  className="reg-strength-fill"
                  style={{ width: strength.width, backgroundColor: strength.color }}
                />
              </div>
              <div className="reg-rules">
                {passwordChecks.map((rule) => (
                  <span key={rule.id} className={`reg-rule-pill ${rule.ok ? 'is-ok' : ''}`}>
                    {rule.ok && <FiCheck size={11} />}
                    {rule.label}
                  </span>
                ))}
              </div>
            </div>

            {/* Optional Academic Details */}
            <div className="reg-section-divider">
              <span>Academic Details (Optional)</span>
            </div>

            <div className="reg-grid-2">
              <div className="reg-field">
                <label htmlFor="reg-year" className="reg-label">Graduation Year</label>
                <div className={`reg-input-wrap ${showErr('graduationYear') ? 'has-error' : ''}`}>
                  <FiCalendar size={16} className="reg-input-icon" />
                  <input
                    id="reg-year"
                    type="text"
                    name="graduationYear"
                    value={formData.graduationYear}
                    onChange={handleChange}
                    onBlur={handleBlur}
                    placeholder="2026"
                    inputMode="numeric"
                    maxLength={4}
                  />
                </div>
                {showErr('graduationYear') && (
                  <span className="reg-error-text">{errors.graduationYear}</span>
                )}
              </div>

              <div className="reg-field">
                <label htmlFor="reg-dept" className="reg-label">Department</label>
                <div className="reg-input-wrap">
                  <FiBookOpen size={16} className="reg-input-icon" />
                  <input
                    id="reg-dept"
                    type="text"
                    name="department"
                    value={formData.department}
                    onChange={handleChange}
                    placeholder="Computer Science"
                  />
                </div>
              </div>
            </div>

            <div className="reg-grid-2">
              <div className="reg-field">
                <label htmlFor="reg-degree" className="reg-label">Degree</label>
                <div className="reg-input-wrap">
                  <FiAward size={16} className="reg-input-icon" />
                  <input
                    id="reg-degree"
                    type="text"
                    name="degree"
                    value={formData.degree}
                    onChange={handleChange}
                    placeholder="B.Tech / M.Tech / MCA"
                  />
                </div>
              </div>

              <div className="reg-field">
                <label htmlFor="reg-roll" className="reg-label">Roll Number</label>
                <div className="reg-input-wrap">
                  <FiHash size={16} className="reg-input-icon" />
                  <input
                    id="reg-roll"
                    type="text"
                    name="rollNumber"
                    value={formData.rollNumber}
                    onChange={handleChange}
                    placeholder="CS2026001"
                  />
                </div>
              </div>
            </div>

            <button type="submit" className="reg-submit-btn" disabled={isLoading}>
              {isLoading ? (
                <>
                  <span className="reg-btn-spinner" aria-hidden="true" />
                  Creating Account...
                </>
              ) : (
                'Create Account'
              )}
            </button>

            <p className="reg-footer-note">
              Already have an account?{' '}
              <Link to="/login" className="reg-footer-link">Sign In</Link>
            </p>
          </form>
        </main>
      </div>
    </div>
  );
};

export default Register;
