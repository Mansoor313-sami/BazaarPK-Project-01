/* eslint-disable react/only-export-components */
import { createContext, useContext, useMemo, useState } from 'react';
import { FiAlertCircle, FiCheckCircle, FiInfo, FiX } from 'react-icons/fi';
import Button from './Button';

const ToastContext = createContext(null);

export function ToastProvider({ children }) {
  const [notices, setNotices] = useState([]);

  function show(message, type = 'success') {
    const id = crypto.randomUUID();
    setNotices((items) => [...items, { id, message, type }]);
  }

  function closeCurrent() {
    setNotices((items) => items.slice(1));
  }

  const value = useMemo(() => ({ show }), []);
  const current = notices[0];

  return (
    <ToastContext.Provider value={value}>
      {children}
      {current ? <NoticeModal notice={current} onClose={closeCurrent} remaining={notices.length - 1} /> : null}
    </ToastContext.Provider>
  );
}

export function useToast() {
  return useContext(ToastContext);
}

function NoticeModal({ notice, onClose, remaining }) {
  const meta = {
    success: { title: 'Success', icon: <FiCheckCircle /> },
    error: { title: 'Action Needed', icon: <FiAlertCircle /> },
    info: { title: 'Information', icon: <FiInfo /> },
    warning: { title: 'Please Check', icon: <FiAlertCircle /> },
  }[notice.type] || { title: 'Message', icon: <FiInfo /> };

  return (
    <div className="notice-backdrop" role="presentation">
      <section className={`notice-modal ${notice.type}`} role="dialog" aria-modal="true" aria-live="assertive">
        <button className="notice-close" type="button" onClick={onClose} aria-label="Close message"><FiX /></button>
        <div className="notice-icon">{meta.icon}</div>
        <h2>{meta.title}</h2>
        <p>{notice.message}</p>
        {remaining ? <small>{remaining} more message{remaining > 1 ? 's' : ''} waiting</small> : null}
        <Button onClick={onClose}>OK</Button>
      </section>
    </div>
  );
}
