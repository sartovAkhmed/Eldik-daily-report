import { FormEvent, useEffect, useRef } from "react";

interface AddLocationDialogProps {
  open: boolean;
  value: string;
  onChange: (value: string) => void;
  onCancel: () => void;
  onSubmit: () => void;
}

export const AddLocationDialog = ({
  open,
  value,
  onChange,
  onCancel,
  onSubmit,
}: AddLocationDialogProps) => {
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (open) {
      setTimeout(() => inputRef.current?.focus(), 0);
    }
  }, [open]);

  if (!open) {
    return null;
  }

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    onSubmit();
  };

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true">
      <form className="modal" onSubmit={handleSubmit}>
        <h3>Новая точка</h3>
        <div className="field">
          <label htmlFor="locationName">Название</label>
          <input
            id="locationName"
            ref={inputRef}
            value={value}
            onChange={(event) => onChange(event.target.value)}
            placeholder="Например, Центральная • Ларёк 1"
          />
        </div>
        <div className="modal-actions">
          <button
            type="button"
            className="button button--secondary"
            onClick={onCancel}
          >
            Отмена
          </button>
          <button
            type="submit"
            className="button button--primary"
            disabled={!value.trim()}
          >
            Добавить
          </button>
        </div>
      </form>
    </div>
  );
};
