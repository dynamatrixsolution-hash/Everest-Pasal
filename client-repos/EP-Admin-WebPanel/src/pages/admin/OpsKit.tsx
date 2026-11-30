// ==============================================================================
// EVEREST PASAL - SYSTEM OPERATIONS SHARED UI KIT
// Reusable building blocks for the System Operations module screens
// ==============================================================================

import React, { useCallback, useEffect, useState } from 'react';
import { ApiClient } from '../../api/client.js';
import { openExportDialog } from '../../utils/documentExport.js';

export const FONT = "'Poppins', sans-serif";
export const REF_TEXT = 'Example operational data · 13 Nov 2026, 10:30 NPT (UTC+05:45)';

export type Tone = 'green' | 'amber' | 'red' | 'blue' | 'gray';

const TONES: Record<Tone, { bg: string; fg: string; bd: string }> = {
  green: { bg: '#ECFDF5', fg: '#047857', bd: '#A7F3D0' },
  amber: { bg: '#FFFBEB', fg: '#B45309', bd: '#FDE68A' },
  red: { bg: '#FEF2F2', fg: '#B91C1C', bd: '#FECACA' },
  blue: { bg: '#EFF6FF', fg: '#1D4ED8', bd: '#BFDBFE' },
  gray: { bg: '#F8FAFC', fg: '#475569', bd: '#E2E8F0' },
};

const BANNER_TONES: Record<Tone, { bg: string; bd: string }> = {
  green: { bg: '#ECFDF5', bd: '#BBF7D0' },
  amber: { bg: '#FFFBEB', bd: '#FDE68A' },
  red: { bg: '#FEF2F2', bd: '#FECACA' },
  blue: { bg: '#EFF6FF', bd: '#DBEAFE' },
  gray: { bg: '#F8FAFC', bd: '#E2E8F0' },
};

/** Generic status → tone mapper shared across screens. */
export const toneFor = (label: string): Tone => {
  const l = label.toLowerCase();
  if (['connected', 'delivered', 'completed', 'passed', 'operational', 'resolved', 'healthy', 'verified', 'success'].includes(l)) return 'green';
  if (['degraded', 'retrying', 'investigating', 'monitoring', 'medium', 'warning', 'queued', 'running'].includes(l)) return 'amber';
  if (['failed', 'exhausted', 'critical', 'open', 'timeout', 'down'].includes(l)) return 'red';
  if (['high'].includes(l)) return 'red';
  return 'gray';
};

export const Pill: React.FC<{ label: string; tone: Tone; dot?: boolean }> = ({ label, tone, dot = true }) => (
  <span
    style={{
      display: 'inline-flex',
      alignItems: 'center',
      gap: '6px',
      padding: '3px 10px',
      borderRadius: '6px',
      fontSize: '11px',
      fontWeight: 600,
      backgroundColor: TONES[tone].bg,
      color: TONES[tone].fg,
      border: `1px solid ${TONES[tone].bd}`,
      whiteSpace: 'nowrap',
    }}
  >
    {dot && <span style={{ width: 5, height: 5, borderRadius: '50%', backgroundColor: TONES[tone].fg }} />}
    {label}
  </span>
);

export const Btn: React.FC<{
  children: React.ReactNode;
  onClick?: () => void;
  variant?: 'primary' | 'secondary' | 'danger';
  disabled?: boolean;
}> = ({ children, onClick, variant = 'secondary', disabled }) => {
  const styles: Record<string, React.CSSProperties> = {
    primary: { backgroundColor: '#0B4EA2', color: '#FFFFFF', border: '1px solid #0B4EA2' },
    secondary: { backgroundColor: '#FFFFFF', color: '#0F172A', border: '1px solid #CBD5E1' },
    danger: { backgroundColor: '#DC2626', color: '#FFFFFF', border: '1px solid #DC2626' },
  };
  return (
    <button
      type="button"
      disabled={disabled}
      onClick={onClick}
      style={{
        padding: '8px 16px',
        borderRadius: '7px',
        fontSize: '12.5px',
        fontWeight: 600,
        cursor: disabled ? 'not-allowed' : 'pointer',
        opacity: disabled ? 0.55 : 1,
        fontFamily: FONT,
        ...styles[variant],
      }}
    >
      {children}
    </button>
  );
};

export const LinkBtn: React.FC<{ children: React.ReactNode; onClick?: () => void }> = ({ children, onClick }) => (
  <button
    type="button"
    onClick={(e) => {
      e.stopPropagation();
      onClick?.();
    }}
    style={{
      background: 'none',
      border: 'none',
      padding: 0,
      color: '#0B4EA2',
      fontSize: '12px',
      fontWeight: 600,
      cursor: 'pointer',
      fontFamily: FONT,
      whiteSpace: 'nowrap',
    }}
  >
    {children}
  </button>
);

export const exportTable = (title: string, headers: string[], rows: (string | number)[][]) => {
  openExportDialog({
    title: `Everest Pasal — ${title}`,
    subtitle: `${REF_TEXT} · Restricted to authorized administrators`,
    filename: `everest-pasal-${title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`,
    headers,
    rows: rows.map((r) => r.map(String)),
  });
};

// ------------------------------------------------------------------ Persistence

export function usePersisted<T>(section: string, initial: T[]): [T[], (next: T[]) => void] {
  const [rows, setRows] = useState<T[]>(initial);

  useEffect(() => {
    ApiClient.get(`/api/v1/admin/system-operations/${section}`)
      .then((res: any) => {
        const list = res?.records || res?.data?.records;
        if (Array.isArray(list) && list.length > 0) setRows(list as T[]);
      })
      .catch(() => {});
  }, [section]);

  const save = useCallback(
    (next: T[]) => {
      setRows(next);
      ApiClient.post(`/api/v1/admin/system-operations/${section}`, { records: next }).catch(() => {});
    },
    [section]
  );

  return [rows, save];
}

// ------------------------------------------------------------------ Toast & Modal

export function useToast(): [React.ReactNode, (msg: string) => void] {
  const [msg, setMsg] = useState<string | null>(null);
  const show = useCallback((m: string) => {
    setMsg(m);
    setTimeout(() => setMsg(null), 3400);
  }, []);
  const node = msg ? (
    <div
      style={{
        position: 'fixed',
        bottom: '24px',
        right: '24px',
        backgroundColor: '#0F172A',
        color: '#FFFFFF',
        padding: '11px 18px',
        borderRadius: '8px',
        fontSize: '12.5px',
        fontWeight: 500,
        zIndex: 200,
        boxShadow: '0 10px 25px rgba(15,23,42,0.25)',
        fontFamily: FONT,
        maxWidth: '420px',
      }}
    >
      {msg}
    </div>
  ) : null;
  return [node, show];
}

export const Modal: React.FC<{
  title: string;
  subtitle?: string;
  onClose: () => void;
  children: React.ReactNode;
  footer?: React.ReactNode;
  width?: number;
}> = ({ title, subtitle, onClose, children, footer, width = 480 }) => (
  <div
    onClick={onClose}
    style={{
      position: 'fixed',
      inset: 0,
      backgroundColor: 'rgba(15,23,42,0.45)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      zIndex: 150,
      padding: '16px',
      fontFamily: FONT,
    }}
  >
    <div
      onClick={(e) => e.stopPropagation()}
      style={{
        backgroundColor: '#FFFFFF',
        borderRadius: '12px',
        width: '100%',
        maxWidth: `${width}px`,
        padding: '22px 24px',
        boxShadow: '0 20px 40px rgba(15,23,42,0.18)',
        maxHeight: '90vh',
        overflowY: 'auto',
      }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '14px' }}>
        <div>
          <div style={{ fontSize: '15px', fontWeight: 700, color: '#0F172A' }}>{title}</div>
          {subtitle && <div style={{ fontSize: '12px', color: '#64748B', marginTop: '2px' }}>{subtitle}</div>}
        </div>
        <button type="button" onClick={onClose} style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: '18px', color: '#64748B' }}>
          ×
        </button>
      </div>
      <div style={{ fontSize: '12.5px', color: '#1E293B', lineHeight: 1.6 }}>{children}</div>
      {footer && <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '18px' }}>{footer}</div>}
    </div>
  </div>
);

export const TextArea: React.FC<{ value: string; onChange: (v: string) => void; placeholder?: string }> = ({ value, onChange, placeholder }) => (
  <textarea
    value={value}
    onChange={(e) => onChange(e.target.value)}
    placeholder={placeholder}
    rows={3}
    style={{
      width: '100%',
      boxSizing: 'border-box',
      padding: '9px 12px',
      border: '1px solid #CBD5E1',
      borderRadius: '8px',
      fontSize: '12.5px',
      fontFamily: FONT,
      resize: 'vertical',
    }}
  />
);

// ------------------------------------------------------------------ Page chrome

export const OpsPage: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <div style={{ fontFamily: FONT, color: '#0F172A' }}>
    {children}
    <div
      style={{
        display: 'flex',
        justifyContent: 'space-between',
        flexWrap: 'wrap',
        gap: '8px',
        fontSize: '11px',
        color: '#94A3B8',
        paddingTop: '18px',
      }}
    >
      <span>Everest Pasal · System Operations · Restricted to authorized administrators.</span>
      <span>All times NPT · Audit trail enabled</span>
    </div>
  </div>
);

export const OpsHeader: React.FC<{
  title: string;
  subtitle: string;
  onExport: () => void;
  primaryLabel: string;
  onPrimary: () => void;
}> = ({ title, subtitle, onExport, primaryLabel, onPrimary }) => (
  <div style={{ marginBottom: '14px' }}>
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '16px', flexWrap: 'wrap' }}>
      <div>
        <h1 style={{ fontSize: '24px', fontWeight: 700, margin: 0 }}>{title}</h1>
        <p style={{ fontSize: '13px', color: '#64748B', margin: '4px 0 0 0' }}>{subtitle}</p>
      </div>
      <div style={{ display: 'flex', gap: '10px' }}>
        <Btn onClick={onExport}>Export</Btn>
        <Btn variant="primary" onClick={onPrimary}>
          {primaryLabel}
        </Btn>
      </div>
    </div>
    <div style={{ fontSize: '11.5px', color: '#64748B', marginTop: '8px' }}>{REF_TEXT}</div>
  </div>
);

const selectStyle: React.CSSProperties = {
  backgroundColor: '#FFFFFF',
  border: '1px solid #E2E8F0',
  borderRadius: '8px',
  padding: '8px 12px',
  fontSize: '12px',
  color: '#334155',
  fontFamily: FONT,
  cursor: 'pointer',
  minWidth: '130px',
};

export interface FilterSelect {
  value: string;
  onChange: (v: string) => void;
  options: string[];
}

export const FilterBar: React.FC<{
  search?: string;
  onSearch?: (v: string) => void;
  placeholder?: string;
  back?: { label: string; onClick: () => void };
  selects: FilterSelect[];
  onReset: () => void;
}> = ({ search, onSearch, placeholder, back, selects, onReset }) => (
  <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap', marginBottom: '16px' }}>
    {back ? (
      <button
        type="button"
        onClick={back.onClick}
        style={{
          ...selectStyle,
          minWidth: '230px',
          textAlign: 'left',
          color: '#0F172A',
          fontWeight: 600,
        }}
      >
        {back.label}
      </button>
    ) : (
      <input
        type="text"
        value={search || ''}
        onChange={(e) => onSearch?.(e.target.value)}
        placeholder={placeholder}
        style={{ ...selectStyle, minWidth: '240px', cursor: 'text', outline: 'none' }}
      />
    )}
    {selects.map((s, i) => (
      <select key={i} value={s.value} onChange={(e) => s.onChange(e.target.value)} style={selectStyle}>
        {s.options.map((o) => (
          <option key={o} value={o}>
            {o}
          </option>
        ))}
      </select>
    ))}
    <LinkBtn onClick={onReset}>Reset filters</LinkBtn>
    <span style={{ marginLeft: 'auto', fontSize: '11.5px', color: '#94A3B8' }}>Auto-refresh · 30 sec</span>
  </div>
);

export const Kpis: React.FC<{
  items: { label: string; value: string; sub: string; tone?: Tone }[];
}> = ({ items }) => (
  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(190px, 1fr))', gap: '14px', marginBottom: '16px' }}>
    {items.map((k) => (
      <div key={k.label} style={{ backgroundColor: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '10px', padding: '16px 18px' }}>
        <div style={{ fontSize: '11.5px', color: '#64748B', marginBottom: '6px' }}>{k.label}</div>
        <div style={{ fontSize: '26px', fontWeight: 700, lineHeight: 1.15, color: k.tone ? TONES[k.tone].fg : '#0F172A' }}>{k.value}</div>
        <div style={{ fontSize: '11.5px', color: '#64748B', marginTop: '6px' }}>{k.sub}</div>
      </div>
    ))}
  </div>
);

export const Banner: React.FC<{
  tone: Tone;
  title: string;
  text?: string;
  action?: string;
  onAction?: () => void;
}> = ({ tone, title, text, action, onAction }) => (
  <div
    style={{
      backgroundColor: BANNER_TONES[tone].bg,
      border: `1px solid ${BANNER_TONES[tone].bd}`,
      borderRadius: '10px',
      padding: '13px 18px',
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      gap: '12px',
      marginBottom: '18px',
      flexWrap: 'wrap',
    }}
  >
    <div>
      <div style={{ fontSize: '12.5px', fontWeight: 700 }}>{title}</div>
      {text && <div style={{ fontSize: '11.5px', color: '#475569', marginTop: '2px' }}>{text}</div>}
    </div>
    {action && <LinkBtn onClick={onAction}>{action}</LinkBtn>}
  </div>
);

export const Card: React.FC<{
  title: string;
  subtitle?: string;
  right?: React.ReactNode;
  children: React.ReactNode;
  pad?: boolean;
  style?: React.CSSProperties;
}> = ({ title, subtitle, right, children, pad = true, style }) => (
  <div style={{ backgroundColor: '#FFFFFF', border: '1px solid #E2E8F0', borderRadius: '10px', overflow: 'hidden', ...style }}>
    <div style={{ padding: '16px 20px 10px 20px', display: 'flex', justifyContent: 'space-between', gap: '8px', alignItems: 'flex-start' }}>
      <div>
        <div style={{ fontSize: '14px', fontWeight: 700 }}>{title}</div>
        {subtitle && <div style={{ fontSize: '11.5px', color: '#64748B', marginTop: '2px' }}>{subtitle}</div>}
      </div>
      {right}
    </div>
    <div style={pad ? { padding: '4px 20px 18px 20px' } : {}}>{children}</div>
  </div>
);

export const Grid: React.FC<{ cols?: string; children: React.ReactNode; gap?: number; mb?: number }> = ({
  cols = 'minmax(0, 1.6fr) minmax(280px, 1fr)',
  children,
  gap = 16,
  mb = 18,
}) => <div style={{ display: 'grid', gridTemplateColumns: cols, gap: `${gap}px`, marginBottom: `${mb}px` }}>{children}</div>;

export const KV: React.FC<{ rows: [string, React.ReactNode][] }> = ({ rows }) => (
  <div>
    {rows.map(([k, v], i) => (
      <div
        key={k}
        style={{
          display: 'grid',
          gridTemplateColumns: 'minmax(110px, 0.9fr) 1.3fr',
          gap: '12px',
          padding: '10px 0',
          borderBottom: i < rows.length - 1 ? '1px solid #F1F5F9' : 'none',
          fontSize: '12px',
          alignItems: 'center',
        }}
      >
        <span style={{ color: '#64748B' }}>{k}</span>
        <span style={{ fontWeight: 600, color: '#0F172A' }}>{v}</span>
      </div>
    ))}
  </div>
);

export const Meter: React.FC<{ label: string; value: string; pct: number; color?: string }> = ({ label, value, pct, color = '#0B4EA2' }) => (
  <div style={{ marginBottom: '14px' }}>
    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', marginBottom: '5px' }}>
      <span>{label}</span>
      <span style={{ fontWeight: 700 }}>{value}</span>
    </div>
    <div style={{ height: '6px', backgroundColor: '#E2E8F0', borderRadius: '999px', overflow: 'hidden' }}>
      <div style={{ width: `${Math.min(100, pct)}%`, height: '100%', backgroundColor: color, borderRadius: '999px' }} />
    </div>
  </div>
);

export const Bars: React.FC<{
  values: number[];
  labels?: string[];
  color?: string;
  height?: number;
  showValues?: boolean;
  barWidth?: number;
}> = ({ values, labels, color = '#0B4EA2', height = 140, showValues = false, barWidth }) => {
  const max = Math.max(...values, 1);
  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'flex-end', gap: '6px', height: `${height}px`, borderBottom: '1px solid #E2E8F0' }}>
        {values.map((v, i) => (
          <div key={i} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'flex-end', height: '100%' }}>
            {showValues && <span style={{ fontSize: '10px', color: '#64748B', marginBottom: '3px' }}>{v}</span>}
            <div
              style={{
                width: barWidth ? `${barWidth}px` : '100%',
                maxWidth: '34px',
                height: `${Math.max(3, (v / max) * (height - (showValues ? 22 : 6)))}px`,
                backgroundColor: color,
                borderRadius: '3px 3px 0 0',
              }}
            />
          </div>
        ))}
      </div>
      {labels && (
        <div style={{ display: 'flex', gap: '6px', marginTop: '6px' }}>
          {labels.map((l, i) => (
            <span key={i} style={{ flex: 1, textAlign: 'center', fontSize: '10px', color: '#94A3B8' }}>
              {l}
            </span>
          ))}
        </div>
      )}
    </div>
  );
};

// ------------------------------------------------------------------ Table

export interface Col<T> {
  label: string;
  render: (r: T) => React.ReactNode;
  width?: string;
}

export function OpsTable<T>({
  cols,
  rows,
  rowKey,
  pageSize,
  onRowClick,
  selectedKey,
  noun = 'results',
  total,
  emptyText = 'No matching records',
}: {
  cols: Col<T>[];
  rows: T[];
  rowKey: (r: T) => string;
  pageSize?: number;
  onRowClick?: (r: T) => void;
  selectedKey?: string;
  noun?: string;
  total?: number;
  emptyText?: string;
}) {
  const [page, setPage] = useState(1);
  const size = pageSize || rows.length || 1;
  const pageCount = Math.max(1, Math.ceil(rows.length / size));
  const safePage = Math.min(page, pageCount);
  const slice = rows.slice((safePage - 1) * size, safePage * size);
  const from = rows.length === 0 ? 0 : (safePage - 1) * size + 1;
  const to = (safePage - 1) * size + slice.length;

  return (
    <div>
      <div style={{ overflowX: 'auto' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
          <thead>
            <tr style={{ borderTop: '1px solid #E2E8F0', borderBottom: '1px solid #E2E8F0', backgroundColor: '#F8FAFC' }}>
              {cols.map((c) => (
                <th
                  key={c.label}
                  style={{
                    padding: '10px 20px',
                    fontSize: '10.5px',
                    fontWeight: 700,
                    color: '#64748B',
                    textTransform: 'uppercase',
                    letterSpacing: '0.4px',
                    width: c.width,
                    whiteSpace: 'nowrap',
                  }}
                >
                  {c.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {slice.length === 0 && (
              <tr>
                <td colSpan={cols.length} style={{ padding: '28px', textAlign: 'center', fontSize: '12.5px', color: '#64748B' }}>
                  {emptyText}
                </td>
              </tr>
            )}
            {slice.map((r) => {
              const key = rowKey(r);
              return (
                <tr
                  key={key}
                  onClick={() => onRowClick?.(r)}
                  style={{
                    borderBottom: '1px solid #F1F5F9',
                    backgroundColor: selectedKey === key ? '#EFF6FF' : '#FFFFFF',
                    cursor: onRowClick ? 'pointer' : 'default',
                  }}
                >
                  {cols.map((c) => (
                    <td key={c.label} style={{ padding: '14px 20px', fontSize: '12.5px', verticalAlign: 'middle' }}>
                      {c.render(r)}
                    </td>
                  ))}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <div
        style={{
          padding: '12px 20px',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          fontSize: '11.5px',
          color: '#64748B',
        }}
      >
        <span>
          Showing {from === to ? to : `${from}–${to}`} of {total ?? rows.length} {noun} · Updated 10:30 NPT
        </span>
        <span style={{ display: 'inline-flex', gap: '12px', alignItems: 'center' }}>
          <button
            type="button"
            disabled={safePage <= 1}
            onClick={() => setPage(safePage - 1)}
            style={{ background: 'none', border: 'none', color: safePage <= 1 ? '#94A3B8' : '#0B4EA2', fontWeight: 600, fontSize: '11.5px', cursor: safePage <= 1 ? 'default' : 'pointer', fontFamily: FONT }}
          >
            Previous
          </button>
          <span style={{ fontWeight: 700, color: '#0F172A' }}>{safePage}</span>
          <button
            type="button"
            disabled={safePage >= pageCount}
            onClick={() => setPage(safePage + 1)}
            style={{ background: 'none', border: 'none', color: safePage >= pageCount ? '#94A3B8' : '#0B4EA2', fontWeight: 600, fontSize: '11.5px', cursor: safePage >= pageCount ? 'default' : 'pointer', fontFamily: FONT }}
          >
            Next
          </button>
        </span>
      </div>
    </div>
  );
}

/** Two-line cell: bold primary + muted secondary. */
export const Two: React.FC<{ top: React.ReactNode; sub?: React.ReactNode; bold?: boolean }> = ({ top, sub, bold = true }) => (
  <div>
    <div style={{ fontWeight: bold ? 700 : 500, color: '#0F172A' }}>{top}</div>
    {sub && <div style={{ fontSize: '11px', color: '#64748B', marginTop: '2px' }}>{sub}</div>}
  </div>
);

export const CodeBox: React.FC<{ children: React.ReactNode; minHeight?: number }> = ({ children, minHeight = 160 }) => (
  <pre
    style={{
      backgroundColor: '#F8FAFC',
      border: '1px solid #E2E8F0',
      borderRadius: '8px',
      padding: '16px 18px',
      fontSize: '11.5px',
      lineHeight: 1.7,
      color: '#1E293B',
      margin: 0,
      minHeight: `${minHeight}px`,
      overflowX: 'auto',
      fontFamily: "'JetBrains Mono', 'Consolas', monospace",
      whiteSpace: 'pre-wrap',
    }}
  >
    {children}
  </pre>
);

export const NumList: React.FC<{ items: string[] }> = ({ items }) => (
  <div style={{ display: 'grid', gap: '14px', fontSize: '12.5px' }}>
    {items.map((t, i) => (
      <div key={t}>
        {i + 1}. {t}
      </div>
    ))}
  </div>
);

export const timeShift = (hhmmss: string, deltaSec: number): string => {
  const [h, m, s] = hhmmss.split(':').map(Number);
  let total = h * 3600 + m * 60 + (s || 0) + deltaSec;
  if (total < 0) total += 86400;
  const hh = String(Math.floor(total / 3600) % 24).padStart(2, '0');
  const mm = String(Math.floor((total % 3600) / 60)).padStart(2, '0');
  const ss = String(total % 60).padStart(2, '0');
  return `${hh}:${mm}:${ss}`;
};
