import { useState } from 'react';
import { useDispatch } from 'react-redux';
import { Link } from 'react-router-dom';
import { forgotPassword } from '../../store/slices/authSlice';
import toast from 'react-hot-toast';

const ForgotPasswordPage = () => {
  const [email, setEmail] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const dispatch = useDispatch();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    const result = await dispatch(forgotPassword(email.trim()));
    setSubmitting(false);
    if (!result.error) {
      setSubmitted(true);
      toast.success('Reset instructions sent if that account exists.');
    } else {
      toast.error(result.payload);
    }
  };

  return (
    <div style={styles.container}>
      <div style={styles.card}>
        <h2 style={styles.title}>Forgot Password</h2>
        <p style={styles.subtitle}>
          Enter your email address and we will send you a link to reset your password.
        </p>

        {submitted ? (
          <div style={styles.successBox}>
            <p style={styles.successText}>
              If an active account exists for <strong>{email}</strong>, a password reset link has been sent. Check your inbox (valid for 1 hour).
            </p>
            <Link to="/login" style={styles.primaryLink}>Back to Sign In</Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit} style={styles.form}>
            <div style={styles.field}>
              <label htmlFor="forgot-email" style={styles.label}>Email Address</label>
              <input
                id="forgot-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                required
                style={styles.input}
              />
            </div>
            <button type="submit" style={styles.button} disabled={submitting}>
              {submitting ? 'Sending...' : 'Send Reset Link'}
            </button>
          </form>
        )}

        <p style={styles.footerText}>
          Remembered your password? <Link to="/login" style={styles.link}>Sign In</Link>
        </p>
      </div>
    </div>
  );
};

const styles = {
  container: {
    minHeight: '100vh',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '20px',
    background: 'linear-gradient(135deg, #f5f7ff 0%, #eef2ff 50%, #faf5ff 100%)',
  },
  card: {
    width: '100%',
    maxWidth: '440px',
    background: 'white',
    borderRadius: '20px',
    padding: '36px',
    boxShadow: '0 20px 40px rgba(0,0,0,0.08)',
  },
  title: { fontSize: '24px', fontWeight: '800', color: '#1e293b', margin: '0 0 8px 0', textAlign: 'center' },
  subtitle: { fontSize: '14px', color: '#64748b', margin: '0 0 24px 0', textAlign: 'center', lineHeight: '1.5' },
  form: { display: 'flex', flexDirection: 'column', gap: '16px' },
  field: { display: 'flex', flexDirection: 'column', gap: '6px' },
  label: { fontSize: '13px', fontWeight: '600', color: '#334155' },
  input: {
    padding: '12px 14px',
    border: '1.5px solid #e2e8f0',
    borderRadius: '10px',
    fontSize: '14px',
    fontFamily: 'inherit',
    outline: 'none',
  },
  button: {
    padding: '13px',
    background: 'linear-gradient(135deg, #4f46e5 0%, #06b6d4 100%)',
    color: 'white',
    border: 'none',
    borderRadius: '10px',
    fontSize: '15px',
    fontWeight: '700',
    cursor: 'pointer',
    fontFamily: 'inherit',
  },
  successBox: {
    padding: '18px',
    background: '#ecfdf5',
    border: '1px solid #a7f3d0',
    borderRadius: '12px',
    textAlign: 'center',
  },
  successText: { fontSize: '14px', color: '#065f46', margin: '0 0 14px 0', lineHeight: '1.6' },
  primaryLink: {
    display: 'inline-block',
    padding: '10px 20px',
    background: '#4f46e5',
    color: 'white',
    borderRadius: '8px',
    textDecoration: 'none',
    fontWeight: '600',
    fontSize: '14px',
  },
  footerText: { textAlign: 'center', marginTop: '20px', fontSize: '14px', color: '#64748b' },
  link: { color: '#4f46e5', fontWeight: '600', textDecoration: 'none' },
};

export default ForgotPasswordPage;
