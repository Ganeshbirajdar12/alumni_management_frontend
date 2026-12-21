import { useState, useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate, Link } from 'react-router-dom';
import { register, clearError } from '../../store/slices/authSlice';
import toast from 'react-hot-toast';

const Register = () => {
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    password: '',
    phoneNumber: '',
    graduationYear: '',
    department: '',
  });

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

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const payload = {
      firstName: formData.firstName.trim(),
      lastName: formData.lastName.trim(),
      email: formData.email.trim(),
      password: formData.password,
      phoneNumber: formData.phoneNumber.trim(),
    };
    if (formData.graduationYear.trim()) payload.graduationYear = formData.graduationYear.trim();
    if (formData.department.trim()) payload.department = formData.department.trim();
    dispatch(register(payload));
  };

  return (
    <div style={styles.container}>
      <div style={styles.card}>
        <h2 style={styles.title}>Create Student Account</h2>
        <form onSubmit={handleSubmit}>
          <div style={styles.row}>
            <div style={styles.halfInput}>
              <label htmlFor="reg-firstName" style={styles.label}>First Name</label>
              <input id="reg-firstName" type="text" name="firstName" value={formData.firstName} onChange={handleChange} style={styles.input} minLength={2} required />
            </div>
            <div style={styles.halfInput}>
              <label htmlFor="reg-lastName" style={styles.label}>Last Name</label>
              <input id="reg-lastName" type="text" name="lastName" value={formData.lastName} onChange={handleChange} style={styles.input} minLength={2} required />
            </div>
          </div>
          <div style={styles.inputGroup}>
            <label htmlFor="reg-email" style={styles.label}>Email</label>
            <input id="reg-email" type="email" name="email" value={formData.email} onChange={handleChange} style={styles.input} required />
          </div>
          <div style={styles.inputGroup}>
            <label htmlFor="reg-password" style={styles.label}>Password</label>
            <input id="reg-password" type="password" name="password" value={formData.password} onChange={handleChange} style={styles.input} minLength={8} required placeholder="Min 8 chars, upper, lower, number, symbol" />
          </div>
          <div style={styles.inputGroup}>
            <label htmlFor="reg-phone" style={styles.label}>Phone Number</label>
            <input id="reg-phone" type="tel" name="phoneNumber" value={formData.phoneNumber} onChange={handleChange} style={styles.input} pattern="^\+?[1-9]\d{1,14}$" placeholder="+919876543210" required />
          </div>
          <div style={styles.row}>
            <div style={styles.halfInput}>
              <label htmlFor="reg-year" style={styles.label}>Graduation Year</label>
              <input id="reg-year" type="text" name="graduationYear" value={formData.graduationYear} onChange={handleChange} style={styles.input} pattern="\d{4}" maxLength={4} placeholder="2025" />
            </div>
            <div style={styles.halfInput}>
              <label htmlFor="reg-dept" style={styles.label}>Department</label>
              <input id="reg-dept" type="text" name="department" value={formData.department} onChange={handleChange} style={styles.input} placeholder="Computer Science" />
            </div>
          </div>
          <button type="submit" style={styles.button} disabled={isLoading}>
            {isLoading ? 'Registering...' : 'Create Account'}
          </button>
        </form>
        <p style={styles.linkText}>
          Already have an account? <Link to="/login" style={styles.link}>Sign In</Link>
        </p>
      </div>
    </div>
  );
};

const styles = {
  container: {
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    minHeight: '100vh',
    background: 'linear-gradient(135deg, #f5f7ff 0%, #eef2ff 50%, #faf5ff 100%)',
    padding: '20px',
  },
  card: {
    backgroundColor: 'white',
    padding: '40px',
    borderRadius: '20px',
    boxShadow: '0 20px 40px rgba(0,0,0,0.08)',
    width: '100%',
    maxWidth: '500px',
  },
  title: { textAlign: 'center', marginBottom: '28px', color: '#1e293b', fontWeight: '800' },
  inputGroup: { marginBottom: '16px' },
  row: { display: 'flex', gap: '14px', marginBottom: '16px', flexWrap: 'wrap' },
  halfInput: { flex: 1, minWidth: '180px' },
  label: { display: 'block', marginBottom: '6px', fontWeight: '600', fontSize: '13px', color: '#334155' },
  input: {
    width: '100%',
    padding: '11px 14px',
    borderRadius: '10px',
    border: '1.5px solid #e2e8f0',
    fontSize: '14px',
    boxSizing: 'border-box',
    fontFamily: 'inherit',
  },
  button: {
    width: '100%',
    padding: '13px',
    background: 'linear-gradient(135deg, #4f46e5 0%, #06b6d4 100%)',
    color: 'white',
    border: 'none',
    borderRadius: '10px',
    fontSize: '15px',
    fontWeight: '700',
    cursor: 'pointer',
    marginTop: '8px',
    fontFamily: 'inherit',
  },
  linkText: { textAlign: 'center', marginTop: '20px', fontSize: '14px', color: '#64748b' },
  link: { color: '#4f46e5', textDecoration: 'none', fontWeight: '600' },
};

export default Register;
