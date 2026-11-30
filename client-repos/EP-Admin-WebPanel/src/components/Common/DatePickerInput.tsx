import React, { useRef } from 'react';
import { Calendar } from 'lucide-react';

export interface DatePickerInputProps {
  value: string;
  onChange: (value: string) => void;
  required?: boolean;
  min?: string;
  max?: string;
  placeholder?: string;
  style?: React.CSSProperties;
}

/**
 * Date input paired with an explicit calendar date-selection button so clicking
 * either the field or the button opens the browser date picker reliably.
 */
export const DatePickerInput: React.FC<DatePickerInputProps> = ({
  value,
  onChange,
  required = false,
  min,
  max,
  style,
}) => {
  const inputRef = useRef<HTMLInputElement>(null);

  const openPicker = () => {
    const el = inputRef.current;
    if (!el) return;
    if (typeof (el as any).showPicker === 'function') {
      try {
        (el as any).showPicker();
        return;
      } catch {}
    }
    el.focus();
  };

  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', width: '100%' }}>
      <input
        ref={inputRef}
        type="date"
        value={value}
        min={min}
        max={max}
        required={required}
        onChange={(e) => onChange(e.target.value)}
        style={{
          flex: 1,
          minWidth: 0,
          padding: '10px 12px',
          borderRadius: '8px',
          border: '1px solid #CBD5E1',
          fontSize: '13px',
          color: '#111827',
          outline: 'none',
          backgroundColor: '#FFFFFF',
          boxSizing: 'border-box',
          ...style,
        }}
      />
      <button
        type="button"
        onClick={openPicker}
        title="Select date"
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: '5px',
          padding: '10px 12px',
          borderRadius: '8px',
          border: '1px solid #CBD5E1',
          backgroundColor: '#F8FAFC',
          color: '#0B4EA2',
          fontSize: '12px',
          fontWeight: 600,
          cursor: 'pointer',
          whiteSpace: 'nowrap',
          flexShrink: 0,
        }}
      >
        <Calendar size={14} />
        <span>Select Date</span>
      </button>
    </div>
  );
};
