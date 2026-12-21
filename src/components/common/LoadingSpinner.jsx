const LoadingSpinner = ({ message = 'Loading...' }) => (
  <div style={styles.wrap} role="status" aria-live="polite">
    <div style={styles.spinner} />
    <p style={styles.text}>{message}</p>
  </div>
);

const styles = {
  wrap: {
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '80px 20px',
    gap: '14px',
  },
  spinner: {
    width: '36px',
    height: '36px',
    border: '3px solid #e2e8f0',
    borderTopColor: '#4f46e5',
    borderRadius: '50%',
    animation: 'spin 0.8s linear infinite',
  },
  text: {
    color: '#64748b',
    fontSize: '14px',
    fontWeight: '500',
    margin: 0,
  },
};

export default LoadingSpinner;
