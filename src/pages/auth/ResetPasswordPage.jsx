import { useState } from 'react';
import { useDispatch } from 'react-redux';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { resetPassword } from '../../store/slices/authSlice';
import toast from 'react-hot-toast';

const ResetPasswordPage = () => {
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token') || '';
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const dispatch = useDispatch();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!token) {
      toast.error('Reset token is missing from the link.');
      return;
    }
    if (newPassword !== confirmPassword) {
      toast.error('Passwords do not match.');
      return;
    }

    setSubmitting(true);
    const result = await dispatch(resetPassword({ token, newPassword, confirmPassword }));
    setSubmitting(false);

    if (!result.error) {
      toast.success('Password reset successfully! Please sign in.');
      navigate('/login');
    } else {
      toast.error(result.payload);
    }
  };

  return (
    <div style={styles.container}>
      <div style={styles.card}>
        <h2 style={styles.title}>Reset Password</h2>
        <p style={styles.subtitle}>
          Choose a strong password with at least 8 characters, uppercase, lowercase, number, and symbol (@#$%^&+=!*).
        </p>

        {!token ? (
          <div style={styles.errorBox}>
            Invalid or missing reset token. Request a new link on{' '}
            <Link to="/forgot-password" style={styles.link}>Forgot Password</Link>.
          </div>
        ) : (
          <form onSubmit={handleSubmit} style={styles.form}>
            <div style={styles.field}>
              <label htmlFor="reset-new-password" style={styles.label}>New Password</label>
              <input
                id="reset-new-password"
                type="password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                required
                minLength={8}
                style={styles.input}
                placeholder="Enter new password"
              />
            </div>

            <div style={styles.field}>
              <label htmlFor="reset-confirm-password" style={styles.label}>Confirm Password</label>
              <input
                id="reset-confirm-password"
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
                minLength={8}
                style={styles.input}
                placeholder="Re-enter new password"
              />
            </div>

            <button type="submit" style={styles.button} disabled={submitting}>
              {submitting ? 'Resetting...' : 'Reset Password'}
            </button>
          </form>
        )}

        <p style={styles.footerText}>
          <Link to="/login" style={styles.link}>Back to Sign In</Link>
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
  subtitle: { fontSize: '13px', color: '#64748b', margin: '0 0 24px 0', textAlign: 'center', lineHeight: '1.5' },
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
  errorBox: {
    padding: '16px',
    background: '#fef2f2',
    border: '1px solid #fecaca',
    borderRadius: '12px',
    color: '#991b1b',
    fontSize: '14px',
    textAlign: 'center',
  },
  footerText: { textAlign: 'center', marginTop: '20px', fontSize: '14px', color: '#64748b' },
  link: { color: '#4f46e5', fontWeight: '600', textDecoration: 'none' },
};

export default ResetPasswordPage;
