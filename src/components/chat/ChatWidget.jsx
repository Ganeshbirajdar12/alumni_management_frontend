import { useEffect, useRef, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
  FiMessageSquare,
  FiX,
  FiSend,
  FiRefreshCw,
  FiMail,
  FiCheckCircle,
  FiAlertCircle,
} from 'react-icons/fi';
import {
  toggleChat,
  closeChat,
  resetChat,
  clearChatError,
  fetchChatStatus,
  sendChatMessage,
} from '../../store/slices/chatSlice';

const QUICK_PROMPTS = [
  'How do I get promoted to Alumni?',
  'How do I RSVP to an event?',
  'How can I search the alumni directory?',
  'I have an issue, please contact admin',
];

const renderFormattedText = (text) => {
  if (!text) return null;
  const parts = String(text).split(/(\*\*[^*]+\*\*)/g);
  return parts.map((part, idx) => {
    if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
      return <strong key={idx}>{part.slice(2, -2)}</strong>;
    }
    return <span key={idx}>{part}</span>;
  });
};

const ChatWidget = () => {
  const dispatch = useDispatch();
  const {
    isOpen,
    messages,
    aiConfigured,
    statusLoaded,
    isLoading,
    error,
  } = useSelector((state) => state.chat);

  const [input, setInput] = useState('');
  const endRef = useRef(null);

  useEffect(() => {
    if (isOpen && !statusLoaded) {
      dispatch(fetchChatStatus());
    }
  }, [isOpen, statusLoaded, dispatch]);

  useEffect(() => {
    if (isOpen) {
      endRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isLoading, isOpen]);

  const buildRecentHistory = () =>
    messages
      .slice(-6)
      .map((m) => `${m.role === 'user' ? 'User' : 'Bot'}: ${String(m.text).slice(0, 420)}`);

  const handleSend = (rawText) => {
    const trimmed = (rawText ?? input).trim();
    if (!trimmed || isLoading) return;
    setInput('');
    dispatch(
      sendChatMessage({
        message: trimmed,
        recentHistory: buildRecentHistory(),
      })
    );
  };

  const handleEscalate = (msg) => {
    if (isLoading) return;
    dispatch(
      sendChatMessage({
        message: msg.sourceQuery || 'User requested administrator assistance',
        escalateToAdmin: true,
        recentHistory: buildRecentHistory(),
      })
    );
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <>
      {isOpen && (
        <section
          className="chat-panel"
          role="dialog"
          aria-label="AlumniHub Support Chatbot"
        >
          <header className="chat-header">
            <div className="chat-header-info">
              <div className="chat-header-avatar">
                <FiMessageSquare size={18} />
              </div>
              <div>
                <h3 className="chat-header-title">AlumniHub Support</h3>
                <p className="chat-header-subtitle">
                  {aiConfigured ? 'AI Assistant' : 'Guided Help'} • Auto Admin Escalation
                </p>
              </div>
            </div>
            <div className="chat-header-actions">
              <button
                type="button"
                className="chat-icon-btn"
                onClick={() => dispatch(resetChat())}
                title="Start new conversation"
                aria-label="Start new conversation"
              >
                <FiRefreshCw size={15} />
              </button>
              <button
                type="button"
                className="chat-icon-btn"
                onClick={() => dispatch(closeChat())}
                title="Close support chat"
                aria-label="Close support chat"
              >
                <FiX size={18} />
              </button>
            </div>
          </header>

          <div className="chat-body">
            {messages.length === 0 && (
              <div className="chat-welcome">
                <p className="chat-welcome-title">How can we help you today?</p>
                <p className="chat-welcome-desc">
                  Ask about accounts, profiles, events, directory, or promotion. If I
                  cannot resolve your issue, I will automatically email an admin for you.
                </p>
                <div className="chat-quick-list">
                  {QUICK_PROMPTS.map((prompt) => (
                    <button
                      key={prompt}
                      type="button"
                      className="chat-quick-btn"
                      onClick={() => handleSend(prompt)}
                      disabled={isLoading}
                    >
                      {prompt}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`chat-msg-row ${msg.role === 'user' ? 'is-user' : 'is-bot'}`}
              >
                <div className="chat-bubble">
                  <div className="chat-bubble-text">
                    {msg.role === 'bot' ? renderFormattedText(msg.text) : msg.text}
                  </div>

                  {msg.role === 'bot' && msg.escalated && (
                    <div
                      className={`chat-ticket-badge ${
                        msg.adminNotified ? 'is-sent' : 'is-warn'
                      }`}
                    >
                      {msg.adminNotified ? (
                        <FiCheckCircle size={13} />
                      ) : (
                        <FiAlertCircle size={13} />
                      )}
                      <span>
                        {msg.adminNotified
                          ? `Emailed Admin • ${msg.ticketId}`
                          : `Ticket ${msg.ticketId} • Email unavailable`}
                      </span>
                    </div>
                  )}

                  {msg.role === 'bot' && !msg.escalated && (
                    <button
                      type="button"
                      className="chat-escalate-btn"
                      onClick={() => handleEscalate(msg)}
                      disabled={isLoading}
                    >
                      <FiMail size={12} />
                      <span>Still need help? Email Admin</span>
                    </button>
                  )}
                </div>
              </div>
            ))}

            {isLoading && (
              <div className="chat-msg-row is-bot">
                <div className="chat-bubble chat-typing" aria-label="Assistant is typing">
                  <span />
                  <span />
                  <span />
                </div>
              </div>
            )}

            {error && (
              <div className="chat-error" role="alert">
                <FiAlertCircle size={14} />
                <span>{error}</span>
                <button
                  type="button"
                  onClick={() => dispatch(clearChatError())}
                  aria-label="Dismiss error"
                >
                  <FiX size={13} />
                </button>
              </div>
            )}

            <div ref={endRef} />
          </div>

          <form
            className="chat-footer"
            onSubmit={(e) => {
              e.preventDefault();
              handleSend();
            }}
          >
            <input
              type="text"
              className="chat-input"
              placeholder="Describe your question or issue..."
              value={input}
              maxLength={1000}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              disabled={isLoading}
              aria-label="Chat message"
            />
            <button
              type="submit"
              className="chat-send-btn"
              disabled={!input.trim() || isLoading}
              aria-label="Send message"
            >
              <FiSend size={16} />
            </button>
          </form>
        </section>
      )}

      <button
        type="button"
        className="chat-fab"
        onClick={() => dispatch(toggleChat())}
        aria-label={isOpen ? 'Close support chat' : 'Open support chat'}
        title="AlumniHub Support Chat"
      >
        {isOpen ? <FiX size={24} /> : <FiMessageSquare size={24} />}
      </button>
    </>
  );
};

export default ChatWidget;
