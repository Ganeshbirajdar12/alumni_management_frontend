import { FiRefreshCw, FiShield } from 'react-icons/fi';

const CaptchaField = ({
  id = 'login-captcha',
  imageDataUrl,
  value,
  onChange,
  onRefresh,
  isLoading,
  error,
}) => {
  return (
    <div className="captcha-field">
      <label htmlFor={id} className="captcha-label">
        <FiShield size={13} />
        <span>Security Check (CAPTCHA)</span>
      </label>

      <div className="captcha-preview-row">
        <div className="captcha-image-box">
          {isLoading ? (
            <span className="captcha-loading">Loading...</span>
          ) : imageDataUrl ? (
            <img
              src={imageDataUrl}
              alt="CAPTCHA verification code"
              className="captcha-img"
              draggable={false}
            />
          ) : (
            <span className="captcha-loading">Unavailable</span>
          )}
        </div>
        <button
          type="button"
          className="captcha-refresh-btn"
          onClick={onRefresh}
          disabled={isLoading}
          title="Refresh CAPTCHA"
          aria-label="Refresh CAPTCHA code"
        >
          <FiRefreshCw size={16} className={isLoading ? 'captcha-spin' : ''} />
        </button>
      </div>

      <input
        id={id}
        type="text"
        name="captchaAnswer"
        className="captcha-input"
        value={value}
        onChange={(e) => onChange(e.target.value.toUpperCase().replace(/\s+/g, ''))}
        placeholder="Enter the 6 characters shown above"
        autoComplete="off"
        spellCheck={false}
        maxLength={6}
        required
      />
      {error && <span className="captcha-error">{error}</span>}
    </div>
  );
};

export default CaptchaField;
