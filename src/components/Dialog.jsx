import { useEffect, useRef } from 'react';
import { useLang } from '../i18n';

/** Native dialog: focus trap, Escape and inert background come from the browser. */
export default function Dialog({ label, onClose, children }) {
  const ref = useRef(null);
  const { t } = useLang();

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog.open) dialog.showModal();
    return () => dialog.close();
  }, []);

  return (
    <dialog
      ref={ref}
      aria-label={label}
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onClick={(e) => e.target === ref.current && onClose()}
    >
      <div className="sheet">
        <button type="button" className="close" onClick={onClose} aria-label={t.close}>
          <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5l14 14M19 5L5 19" /></svg>
        </button>
        {children}
      </div>
    </dialog>
  );
}
