import React, { useState, useRef } from 'react';
import PropTypes from 'prop-types';
import { useTranslation } from 'react-i18next';

const ChatInput = ({ onSendMessage, disabled, placeholder }) => {
  const { t } = useTranslation();
  const [message, setMessage] = useState('');
  const textareaRef = useRef(null);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (message.trim() && !disabled) {
      onSendMessage(message.trim());
      setMessage('');
      // Reset textarea height
      if (textareaRef.current) {
        textareaRef.current.style.height = 'auto';
      }
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit(e);
    }
  };

  const handleInputChange = (e) => {
    setMessage(e.target.value);
    
    // Auto-resize textarea
    const textarea = e.target;
    textarea.style.height = 'auto';
    textarea.style.height = Math.min(textarea.scrollHeight, 120) + 'px';
  };

  return (
    <div className="flex items-end space-x-3 pt-4 border-t border-gray-200 dark:border-gray-700">
      <div className="flex-1">
        <textarea
          ref={textareaRef}
          value={message}
          onChange={handleInputChange}
          onKeyPress={handleKeyPress}
          placeholder={
            placeholder !== undefined
              ? placeholder
              : t('chat.input.placeholder', { defaultValue: 'Type your message...' })
          }
          disabled={disabled}
          rows={1}
          className={`
            w-full px-4 py-3 rounded-full border border-gray-300 dark:border-gray-600
            bg-white dark:bg-gray-800 text-base text-gray-900 dark:text-gray-100
            focus:ring-2 focus:ring-blue-500 focus:border-blue-500
            resize-none transition-all duration-200
            ${disabled ? 'opacity-50 cursor-not-allowed' : ''}
          `}
          style={{ minHeight: '48px', maxHeight: '120px' }}
        />
      </div>

      <button
        onClick={handleSubmit}
        disabled={disabled || !message.trim()}
        className={`
          w-12 h-12 rounded-full flex items-center justify-center
          transition-all duration-200 shadow-md
          ${disabled || !message.trim()
            ? 'bg-gray-300 dark:bg-gray-600 text-gray-500 cursor-not-allowed'
            : 'bg-blue-600 hover:bg-blue-700 text-white hover:scale-105 active:scale-95'
          }
        `}
        aria-label={t('chat.input.send', { defaultValue: 'Send Message' })}
      >
        {disabled ? (
          <i className="fas fa-spinner animate-spin" aria-label={t('chat.input.loading', { defaultValue: 'Loading' })}></i>
        ) : (
          <i className="fas fa-paper-plane" aria-label={t('chat.input.sendIcon', { defaultValue: 'Send' })}></i>
        )}
      </button>
    </div>
  );
};


ChatInput.propTypes = {
  onSendMessage: PropTypes.func.isRequired,
  disabled: PropTypes.bool,
  placeholder: PropTypes.string
};

export default ChatInput;
