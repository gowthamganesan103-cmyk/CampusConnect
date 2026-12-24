import { AlertTriangle, BriefcaseBusiness, CheckCircle2, FileSearch, X } from 'lucide-react';
import { useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { initials } from '../utils/storage';

export function Logo({ light = false }) {
  return (
    <Link className={`brand${light ? ' brand-light' : ''}`} to="/">
      <span className="brand-mark"><BriefcaseBusiness size={17} strokeWidth={2.2} /></span>
      <span>campus<span>connect</span></span>
    </Link>
  );
}

export function Button({ children, variant = 'primary', size, className = '', ...props }) {
  return <button className={`button button-${variant}${size === 'small' ? ' button-small' : ''}${className ? ` ${className}` : ''}`} {...props}>{children}</button>;
}

export function Avatar({ name, size = '', className = '' }) {
  return <span className={`avatar${size ? ` avatar-${size}` : ''}${className ? ` ${className}` : ''}`} aria-label={name}>{initials(name)}</span>;
}

export function PageHeader({ eyebrow, title, description, action }) {
  return (
    <div className="page-heading">
      <div>
        {eyebrow && <span className="eyebrow">{eyebrow}</span>}
        <h2>{title}</h2>
        {description && <p>{description}</p>}
      </div>
      {action}
    </div>
  );
}

export function Modal({ title, description, children, onClose, footer, width }) {
  const dialogRef = useRef(null);
  const onCloseRef = useRef(onClose);

  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  useEffect(() => {
    const previousActiveElement = document.activeElement;
    const dialog = dialogRef.current;
    dialog?.focus();

    const onKeyDown = (event) => {
      if (event.key === 'Escape') {
        onCloseRef.current?.();
        return;
      }

      if (event.key !== 'Tab' || !dialog) return;
      const focusable = Array.from(dialog.querySelectorAll(
        'a[href], button:not([disabled]), input:not([type="hidden"]):not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
      )).filter((element) => element.tabIndex >= 0);
      if (!focusable.length) {
        event.preventDefault();
        dialog.focus();
        return;
      }

      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && (document.activeElement === first || document.activeElement === dialog || !dialog.contains(document.activeElement))) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && (document.activeElement === last || !dialog.contains(document.activeElement))) {
        event.preventDefault();
        first.focus();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      if (previousActiveElement instanceof HTMLElement && previousActiveElement.isConnected) {
        previousActiveElement.focus();
      }
    };
  }, []);

  return (
    <div className="modal-backdrop" onMouseDown={(event) => event.target === event.currentTarget && onClose?.()}>
      <section ref={dialogRef} className="modal" style={width ? { maxWidth: width } : undefined} role="dialog" aria-modal="true" aria-labelledby="modal-title" tabIndex={-1}>
        <header className="modal-header">
          <div><h2 id="modal-title">{title}</h2>{description && <p>{description}</p>}</div>
          <button className="icon-button" onClick={onClose} aria-label="Close dialog"><X size={17} /></button>
        </header>
        <div className="modal-body">{children}</div>
        {footer && <footer className="modal-footer">{footer}</footer>}
      </section>
    </div>
  );
}

export function ConfirmDialog({ title = 'Are you sure?', description, confirmLabel = 'Confirm', danger = false, onCancel, onConfirm }) {
  return (
    <Modal title={title} description={description} onClose={onCancel} width="430px"
      footer={<><Button variant="secondary" onClick={onCancel}>Cancel</Button><Button variant={danger ? 'danger' : 'primary'} onClick={onConfirm}>{confirmLabel}</Button></>}>
      <div className={`confirm-icon${danger ? ' danger' : ''}`}><AlertTriangle size={21} /></div>
      <p className="confirm-copy">{description || 'This action cannot be undone.'}</p>
    </Modal>
  );
}

export function StatusBadge({ status }) {
  const slug = status?.toLowerCase().replace(/\s+/g, '-') || 'pending';
  return <span className={`status-pill status-${slug}`}>{status}</span>;
}

export function EmptyState({ title, description, action, icon: Icon = FileSearch }) {
  return <div className="empty-state"><Icon size={28} /><h3>{title}</h3><p>{description}</p>{action}</div>;
}

export function SectionTitle({ title, subtitle, action }) {
  return <div className="section-title"><div><h3>{title}</h3>{subtitle && <p>{subtitle}</p>}</div>{action}</div>;
}

export function TabList({ label, value, options, onChange, className = 'tabs' }) {
  const handleKeyDown = (event, index) => {
    let nextIndex;
    if (event.key === 'ArrowRight') nextIndex = (index + 1) % options.length;
    else if (event.key === 'ArrowLeft') nextIndex = (index - 1 + options.length) % options.length;
    else if (event.key === 'Home') nextIndex = 0;
    else if (event.key === 'End') nextIndex = options.length - 1;
    else return;

    event.preventDefault();
    event.currentTarget.parentElement.querySelectorAll('[role="tab"]')[nextIndex].focus();
    onChange(options[nextIndex].value);
  };

  return (
    <div className={className} role="tablist" aria-label={label}>
      {options.map((option, index) => (
        <button
          type="button"
          key={option.value}
          className={`tab-button${value === option.value ? ' active' : ''}`}
          role="tab"
          aria-selected={value === option.value}
          tabIndex={value === option.value ? 0 : -1}
          onClick={() => onChange(option.value)}
          onKeyDown={(event) => handleKeyDown(event, index)}
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}

export function SuccessMark() {
  return <CheckCircle2 className="success-mark" size={38} />;
}
