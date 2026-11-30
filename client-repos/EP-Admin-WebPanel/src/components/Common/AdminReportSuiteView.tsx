// ==============================================================================
// EVEREST PASAL - SYSTEM ADMIN CONTROL CENTER
// Shared Reports & Analytics Presentation Engine (11-Screen Unified Visual Spec)
// ==============================================================================

import React, { useState, useEffect, useMemo } from 'react';
import {
  Download,
  Calendar,
  Info,
  AlertTriangle,
  CheckCircle2,
} from 'lucide-react';
import { ApiClient } from '../../api/client.js';
import { openExportDialog } from '../../utils/documentExport.js';

export type ReportCell =
  | string
  | {
      text: string;
      subText?: string;
      tone?: 'default' | 'danger' | 'success' | 'warning';
    };

export interface SecondaryFilterSpec {
  id: string;
  options: string[];
  /** Optional index in primaryTable rows to filter against when non-default option is chosen */
  filterTableColIdx?: number;
}

export interface ReportKpiSpec {
  label: string;
  value: string;
  sub: string;
  valueTone?: 'default' | 'danger';
  subTone?: 'default' | 'success' | 'danger' | 'warning';
}

export interface TrendBarPoint {
  period: string;
  primaryVal: number;
  primaryLabel: string;
  secondaryVal?: number;
  secondaryLabel?: string;
}

export interface MixBarSpec {
  label: string;
  stat: string;
  pct: number;
}

export interface ReportTableSpec {
  id: string;
  title: string;
  subtitle: string;
  headers: string[];
  rows: ReportCell[][];
  summaryRow?: string[];
  footerLeft: string;
  footerRight?: string;
}

export interface ReportDefinitionCol {
  heading: string;
  body: string;
}

export interface AdminReportSuiteSpec {
  reportKey: string;
  docRef: string;
  title: string;
  subtitle: string;
  updatedLine?: string;
  rightContextLine?: string;
  primaryDateOptions: string[];
  compareOptions: string[];
  groupingOptions: string[];
  secondaryFilters: SecondaryFilterSpec[];
  kpis: ReportKpiSpec[];
  banner: {
    tone: 'info' | 'warning';
    title: string;
    description: string;
  };
  trendChart: {
    title: string;
    subtitle: string;
    primaryLegend: string;
    secondaryLegend?: string;
    unitLabel: string;
    yMax: number;
    yTicks: [string, string, string];
    bars: TrendBarPoint[];
  };
  mixCard: {
    title: string;
    subtitle: string;
    items: MixBarSpec[];
    footnote?: string;
  };
  primaryTable: ReportTableSpec;
  secondaryTable: ReportTableSpec;
  definitions: [ReportDefinitionCol, ReportDefinitionCol, ReportDefinitionCol];
}

function cellText(c: ReportCell): string {
  if (typeof c === 'string') return c;
  return c.subText ? `${c.text} ${c.subText}` : c.text;
}

export const AdminReportSuiteView: React.FC<{ spec: AdminReportSuiteSpec }> = ({ spec }) => {
  const [datePeriod, setDatePeriod] = useState(spec.primaryDateOptions[0]);
  const [comparePeriod, setComparePeriod] = useState(spec.compareOptions[0]);
  const [grouping, setGrouping] = useState(spec.groupingOptions[0]);
  const [filterValues, setFilterValues] = useState<Record<string, string>>(() => {
    const init: Record<string, string> = {};
    for (const f of spec.secondaryFilters) {
      init[f.id] = f.options[0];
    }
    return init;
  });
  const [hoveredPeriod, setHoveredPeriod] = useState<string | null>(null);
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const [liveReport, setLiveReport] = useState<any>(null);
  const [isLoadingLive, setIsLoadingLive] = useState<boolean>(false);

  useEffect(() => {
    setDatePeriod(spec.primaryDateOptions[0]);
    setComparePeriod(spec.compareOptions[0]);
    setGrouping(spec.groupingOptions[0]);
    const init: Record<string, string> = {};
    for (const f of spec.secondaryFilters) {
      init[f.id] = f.options[0];
    }
    setFilterValues(init);
  }, [spec]);

  useEffect(() => {
    let active = true;
    setIsLoadingLive(true);
    const params = new URLSearchParams({
      datePeriod: datePeriod || '',
      comparePeriod: comparePeriod || '',
      grouping: grouping || '',
    });
    ApiClient.get(`/api/v1/admin/reports/${spec.reportKey}?${params.toString()}`)
      .then((res: any) => {
        if (!active) return;
        const payload = res?.data || res;
        if (payload && typeof payload === 'object') {
          setLiveReport(payload);
        }
      })
      .catch(() => {
        if (active) setLiveReport(null);
      })
      .finally(() => {
        if (active) setIsLoadingLive(false);
      });
    return () => {
      active = false;
    };
  }, [spec.reportKey, datePeriod, comparePeriod, grouping]);

  const resolvedSpec: AdminReportSuiteSpec = useMemo(() => {
    if (!liveReport) return spec;
    const liveKpis =
      Array.isArray(liveReport.kpis) && liveReport.kpis.length > 0 ? liveReport.kpis : spec.kpis;

    const liveBars =
      liveReport.trendChart && Array.isArray(liveReport.trendChart.bars) && liveReport.trendChart.bars.length > 0
        ? liveReport.trendChart.bars
        : spec.trendChart.bars;
    const maxLiveBar = Math.max(1, ...liveBars.map((b: any) => Number(b.primaryVal || 0)));

    const resolvedTrend =
      liveReport.trendChart && Array.isArray(liveReport.trendChart.bars) && liveReport.trendChart.bars.length > 0
        ? {
            ...spec.trendChart,
            title: liveReport.trendChart.title || spec.trendChart.title,
            subtitle: liveReport.trendChart.subtitle || spec.trendChart.subtitle,
            bars: liveBars,
            yMax: maxLiveBar,
            yTicks: [
              maxLiveBar.toLocaleString(),
              Math.round(maxLiveBar / 2).toLocaleString(),
              '0',
            ] as [string, string, string],
          }
        : spec.trendChart;

    const resolvedMix =
      liveReport.mixCard && Array.isArray(liveReport.mixCard.items) && liveReport.mixCard.items.length > 0
        ? {
            ...spec.mixCard,
            title: liveReport.mixCard.title || spec.mixCard.title,
            subtitle: liveReport.mixCard.subtitle || spec.mixCard.subtitle,
            items: liveReport.mixCard.items,
          }
        : spec.mixCard;

    const resolvedPrimaryRows =
      Array.isArray(liveReport.primaryTableRows) && liveReport.primaryTableRows.length > 0
        ? liveReport.primaryTableRows
        : spec.primaryTable.rows;

    return {
      ...spec,
      updatedLine: liveReport.updatedLine || spec.updatedLine,
      rightContextLine: isLoadingLive ? 'Syncing PostgreSQL...' : liveReport.rightContextLine || spec.rightContextLine,
      kpis: liveKpis,
      trendChart: resolvedTrend,
      mixCard: resolvedMix,
      primaryTable: {
        ...spec.primaryTable,
        rows: resolvedPrimaryRows,
      },
    };
  }, [spec, liveReport, isLoadingLive]);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 3200);
  };

  const handleResetFilters = () => {
    setDatePeriod(spec.primaryDateOptions[0]);
    setComparePeriod(spec.compareOptions[0]);
    setGrouping(spec.groupingOptions[0]);
    const resetMap: Record<string, string> = {};
    for (const f of spec.secondaryFilters) {
      resetMap[f.id] = f.options[0];
    }
    setFilterValues(resetMap);
    showToast('Filters reset to default reporting cohort');
  };

  const filteredPrimaryRows = useMemo(() => {
    return resolvedSpec.primaryTable.rows.filter((row) => {
      for (const f of resolvedSpec.secondaryFilters) {
        const chosen = filterValues[f.id];
        if (chosen && chosen !== f.options[0] && typeof f.filterTableColIdx === 'number') {
          const val = cellText(row[f.filterTableColIdx] || '').toLowerCase();
          if (!val.includes(chosen.toLowerCase())) {
            return false;
          }
        }
      }
      return true;
    });
  }, [resolvedSpec.primaryTable.rows, resolvedSpec.secondaryFilters, filterValues]);

  const handleExportFullReport = (mode: 'pdf' | 'report') => {
    const totalsObj: Record<string, string> = {};
    for (const k of resolvedSpec.kpis) {
      totalsObj[k.label] = `${k.value} (${k.sub})`;
    }
    openExportDialog({
      filename: `everest-pasal-${resolvedSpec.reportKey}-${mode}-report`,
      title: `Everest Pasal — ${resolvedSpec.title}`,
      subtitle: `${datePeriod} · ${comparePeriod} · Nepal Standard Time (UTC+05:45)`,
      docReference: resolvedSpec.docRef,
      headers: resolvedSpec.primaryTable.headers,
      rows: filteredPrimaryRows.map((r) => r.map((c) => cellText(c))),
      totals: totalsObj,
    });
  };

  const handleExportTableCsv = (table: ReportTableSpec, rowsToUse: ReportCell[][]) => {
    const exportRows = rowsToUse.map((r) => r.map((c) => cellText(c)));
    if (table.summaryRow) {
      exportRows.push(table.summaryRow);
    }
    openExportDialog({
      filename: `everest-pasal-${spec.reportKey}-${table.id}-csv`,
      title: `${spec.title} — ${table.title}`,
      subtitle: `${table.subtitle} (${datePeriod})`,
      docReference: `${spec.docRef}-${table.id.toUpperCase()}`,
      headers: table.headers,
      rows: exportRows,
    });
  };

  const renderSubToneColor = (tone?: ReportKpiSpec['subTone']) => {
    if (tone === 'success') return '#15803D';
    if (tone === 'danger') return '#DC2626';
    if (tone === 'warning') return '#B45309';
    return '#64748B';
  };

  const renderTableCard = (table: ReportTableSpec, rows: ReportCell[][]) => (
    <div
      style={{
        backgroundColor: '#FFFFFF',
        border: '1px solid #E2E8F0',
        borderRadius: '12px',
        marginBottom: '16px',
        overflow: 'hidden',
      }}
    >
      {/* Card Header */}
      <div
        style={{
          padding: '18px 24px 14px 24px',
          borderBottom: '1px solid #F1F5F9',
          display: 'flex',
          alignItems: 'flex-start',
          justifyContent: 'space-between',
          gap: '12px',
          flexWrap: 'wrap',
        }}
      >
        <div>
          <div style={{ fontSize: '14px', fontWeight: 700, color: '#0F172A' }}>{table.title}</div>
          <div style={{ fontSize: '11.5px', color: '#64748B', marginTop: '2px' }}>{table.subtitle}</div>
        </div>
        <button
          type="button"
          onClick={() => handleExportTableCsv(table, rows)}
          style={{
            background: 'none',
            border: 'none',
            color: '#0B4EA2',
            fontSize: '12px',
            fontWeight: 600,
            cursor: 'pointer',
            padding: 0,
            fontFamily: "'Poppins', sans-serif",
            whiteSpace: 'nowrap',
          }}
        >
          Export CSV ↓
        </button>
      </div>

      {/* Data Table */}
      <div style={{ overflowX: 'auto' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
          <thead>
            <tr style={{ backgroundColor: '#F8FAFC', borderBottom: '1px solid #F1F5F9' }}>
              {table.headers.map((h) => (
                <th
                  key={h}
                  style={{
                    padding: '11px 22px',
                    fontSize: '10.5px',
                    fontWeight: 700,
                    color: '#64748B',
                    letterSpacing: '0.4px',
                    whiteSpace: 'nowrap',
                    textTransform: 'uppercase',
                  }}
                >
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row, rIdx) => (
              <tr key={rIdx} style={{ borderBottom: '1px solid #F1F5F9' }}>
                {row.map((cell, cIdx) => {
                  const isObj = typeof cell === 'object';
                  const text = isObj ? cell.text : cell;
                  const sub = isObj ? cell.subText : undefined;
                  const tone = isObj ? cell.tone : 'default';
                  const color =
                    tone === 'danger'
                      ? '#DC2626'
                      : tone === 'success'
                      ? '#15803D'
                      : tone === 'warning'
                      ? '#B45309'
                      : cIdx === 0
                      ? '#0F172A'
                      : '#334155';
                  return (
                    <td
                      key={cIdx}
                      style={{
                        padding: '13.5px 22px',
                        fontSize: '12px',
                        fontWeight: cIdx === 0 || tone === 'danger' ? 600 : 500,
                        color,
                        whiteSpace: 'nowrap',
                      }}
                    >
                      <div>{text}</div>
                      {sub && (
                        <div style={{ fontSize: '11.5px', fontWeight: 600, color: '#0F172A', marginTop: '1px' }}>
                          {sub}
                        </div>
                      )}
                    </td>
                  );
                })}
              </tr>
            ))}

            {table.summaryRow && (
              <tr style={{ backgroundColor: '#EFF6FF', borderBottom: '1px solid #DBEAFE' }}>
                {table.summaryRow.map((val, idx) => (
                  <td
                    key={idx}
                    style={{
                      padding: '13.5px 22px',
                      fontSize: '12px',
                      fontWeight: 700,
                      color: '#0F172A',
                      whiteSpace: 'nowrap',
                    }}
                  >
                    {val}
                  </td>
                ))}
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Card Footer */}
      <div
        style={{
          padding: '12px 24px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '8px',
          fontSize: '11px',
          color: '#64748B',
        }}
      >
        <span>{table.footerLeft}</span>
        <span>{table.footerRight || 'Read-only report'}</span>
      </div>
    </div>
  );

  const isWarningBanner = spec.banner.tone === 'warning';
  const hasSecondaryBars = Boolean(spec.trendChart.secondaryLegend);

  return (
    <div style={{ fontFamily: "'Poppins', sans-serif", color: '#0F172A' }}>
      {toastMsg && (
        <div
          style={{
            position: 'fixed',
            bottom: '24px',
            right: '24px',
            backgroundColor: '#0F172A',
            color: '#FFFFFF',
            padding: '12px 18px',
            borderRadius: '10px',
            fontSize: '12.5px',
            fontWeight: 500,
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            zIndex: 9999,
            boxShadow: '0 10px 25px rgba(15, 23, 42, 0.18)',
          }}
        >
          <CheckCircle2 size={16} color="#22C55E" />
          <span>{toastMsg}</span>
        </div>
      )}

      {/* Top Page Header */}
      <div
        style={{
          display: 'flex',
          alignItems: 'flex-start',
          justifyContent: 'space-between',
          gap: '16px',
          flexWrap: 'wrap',
          marginBottom: '12px',
        }}
      >
        <div>
          <h1 style={{ fontSize: '24px', fontWeight: 700, color: '#0F172A', margin: '0 0 4px 0' }}>
            {spec.title}
          </h1>
          <p style={{ fontSize: '13px', color: '#64748B', margin: 0 }}>{spec.subtitle}</p>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <button
            type="button"
            onClick={() => handleExportFullReport('pdf')}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '7px',
              padding: '9px 15px',
              backgroundColor: '#FFFFFF',
              border: '1px solid #E2E8F0',
              borderRadius: '8px',
              fontSize: '12px',
              fontWeight: 600,
              color: '#0F172A',
              cursor: 'pointer',
              fontFamily: "'Poppins', sans-serif",
            }}
          >
            <Download size={13.5} color="#475569" />
            <span>Export PDF</span>
          </button>

          <button
            type="button"
            onClick={() => handleExportFullReport('report')}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '7px',
              padding: '9px 16px',
              backgroundColor: '#0B4EA2',
              border: '1px solid #0B4EA2',
              borderRadius: '8px',
              fontSize: '12px',
              fontWeight: 600,
              color: '#FFFFFF',
              cursor: 'pointer',
              fontFamily: "'Poppins', sans-serif",
            }}
          >
            <Download size={13.5} />
            <span>Export report</span>
          </button>
        </div>
      </div>

      {/* Updated Timestamp Metadata Line */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '8px',
          fontSize: '11.5px',
          color: '#64748B',
          marginBottom: '14px',
        }}
      >
        <span>
          {resolvedSpec.updatedLine || 'Updated live from PostgreSQL'}
        </span>
        <span>{resolvedSpec.rightContextLine || 'Live PostgreSQL · NPR · Nepal marketplace'}</span>
      </div>

      {/* Filter Bar Row 1: Date Range + Compare + Grouping + Reset */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '10px',
          flexWrap: 'wrap',
          marginBottom: '10px',
        }}
      >
        <div
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '7px',
            backgroundColor: '#FFFFFF',
            border: '1px solid #E2E8F0',
            borderRadius: '8px',
            padding: '7.5px 12px',
          }}
        >
          <Calendar size={13.5} color="#64748B" />
          <select
            value={datePeriod}
            onChange={(e) => setDatePeriod(e.target.value)}
            style={{
              border: 'none',
              outline: 'none',
              background: 'transparent',
              fontSize: '12px',
              fontWeight: 600,
              color: '#0F172A',
              cursor: 'pointer',
              fontFamily: "'Poppins', sans-serif",
            }}
          >
            {spec.primaryDateOptions.map((opt) => (
              <option key={opt} value={opt}>
                {opt}
              </option>
            ))}
          </select>
        </div>

        <select
          value={comparePeriod}
          onChange={(e) => setComparePeriod(e.target.value)}
          style={{
            padding: '8px 12px',
            backgroundColor: '#FFFFFF',
            border: '1px solid #E2E8F0',
            borderRadius: '8px',
            fontSize: '12px',
            fontWeight: 500,
            color: '#0F172A',
            cursor: 'pointer',
            fontFamily: "'Poppins', sans-serif",
          }}
        >
          {spec.compareOptions.map((opt) => (
            <option key={opt} value={opt}>
              {opt}
            </option>
          ))}
        </select>

        <select
          value={grouping}
          onChange={(e) => setGrouping(e.target.value)}
          style={{
            padding: '8px 12px',
            backgroundColor: '#FFFFFF',
            border: '1px solid #E2E8F0',
            borderRadius: '8px',
            fontSize: '12px',
            fontWeight: 500,
            color: '#0F172A',
            cursor: 'pointer',
            fontFamily: "'Poppins', sans-serif",
          }}
        >
          {spec.groupingOptions.map((opt) => (
            <option key={opt} value={opt}>
              {opt}
            </option>
          ))}
        </select>

        <button
          type="button"
          onClick={handleResetFilters}
          style={{
            background: 'none',
            border: 'none',
            color: '#0B4EA2',
            fontSize: '12px',
            fontWeight: 600,
            cursor: 'pointer',
            padding: '4px 6px',
            fontFamily: "'Poppins', sans-serif",
          }}
        >
          Reset filters
        </button>
      </div>

      {/* Filter Bar Row 2: Secondary Cohort Selectors */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '10px',
          flexWrap: 'wrap',
          marginBottom: '16px',
        }}
      >
        {spec.secondaryFilters.map((f) => (
          <select
            key={f.id}
            value={filterValues[f.id] || f.options[0]}
            onChange={(e) =>
              setFilterValues((prev) => ({
                ...prev,
                [f.id]: e.target.value,
              }))
            }
            style={{
              padding: '8px 12px',
              backgroundColor: '#FFFFFF',
              border: '1px solid #E2E8F0',
              borderRadius: '8px',
              fontSize: '12px',
              fontWeight: 500,
              color: '#0F172A',
              cursor: 'pointer',
              fontFamily: "'Poppins', sans-serif",
            }}
          >
            {f.options.map((opt) => (
              <option key={opt} value={opt}>
                {opt}
              </option>
            ))}
          </select>
        ))}

        <span style={{ fontSize: '11.5px', color: '#94A3B8', marginLeft: '4px' }}>All times in NPT</span>
      </div>

      {/* Unified 4-Column KPI Strip */}
      <div
        style={{
          backgroundColor: '#FFFFFF',
          border: '1px solid #E2E8F0',
          borderRadius: '12px',
          padding: '20px 24px',
          marginBottom: '16px',
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(205px, 1fr))',
          gap: '20px',
        }}
      >
        {resolvedSpec.kpis.map((kpi) => (
          <div key={kpi.label}>
            <div style={{ fontSize: '12px', color: '#64748B', marginBottom: '6px' }}>{kpi.label}</div>
            <div
              style={{
                fontSize: '26px',
                fontWeight: 700,
                color: kpi.valueTone === 'danger' ? '#DC2626' : '#0F172A',
                lineHeight: 1.2,
                marginBottom: '5px',
              }}
            >
              {kpi.value}
            </div>
            <div
              style={{
                fontSize: '11.5px',
                fontWeight: kpi.subTone && kpi.subTone !== 'default' ? 500 : 400,
                color: renderSubToneColor(kpi.subTone),
              }}
            >
              {kpi.sub}
            </div>
          </div>
        ))}
      </div>

      {/* Reconciliation / Methodology Callout Banner */}
      <div
        style={{
          backgroundColor: isWarningBanner ? '#FFFBEB' : '#F0F7FF',
          border: isWarningBanner ? '1px solid #FDE68A' : '1px solid #DBEAFE',
          borderRadius: '10px',
          padding: '13px 18px',
          marginBottom: '16px',
          display: 'flex',
          alignItems: 'flex-start',
          gap: '12px',
        }}
      >
        {isWarningBanner ? (
          <AlertTriangle size={17} color="#B45309" style={{ flexShrink: 0, marginTop: '2px' }} />
        ) : (
          <Info size={17} color="#0B4EA2" style={{ flexShrink: 0, marginTop: '2px' }} />
        )}
        <div>
          <div style={{ fontSize: '12.5px', fontWeight: 700, color: '#0F172A' }}>{spec.banner.title}</div>
          <div style={{ fontSize: '11.5px', color: '#64748B', marginTop: '2px', lineHeight: 1.45 }}>
            {spec.banner.description}
          </div>
        </div>
      </div>

      {/* 2-Column Visual Analytics Row */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(340px, 1fr))',
          gap: '16px',
          marginBottom: '16px',
        }}
      >
        {/* Left: Trend Bar Chart */}
        <div
          style={{
            backgroundColor: '#FFFFFF',
            border: '1px solid #E2E8F0',
            borderRadius: '12px',
            padding: '20px 24px',
          }}
        >
          <div style={{ fontSize: '14px', fontWeight: 700, color: '#0F172A' }}>{resolvedSpec.trendChart.title}</div>
          <div style={{ fontSize: '11.5px', color: '#64748B', marginTop: '2px', marginBottom: '12px' }}>
            {resolvedSpec.trendChart.subtitle}
          </div>

          {/* Legend */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '16px',
              fontSize: '11.5px',
              marginBottom: '18px',
              flexWrap: 'wrap',
            }}
          >
            <span
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                color: '#0B4EA2',
                fontWeight: 600,
              }}
            >
              <span
                style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: '#0B4EA2' }}
              />
              {resolvedSpec.trendChart.primaryLegend}
            </span>

            {resolvedSpec.trendChart.secondaryLegend && (
              <span
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px',
                  color: '#15803D',
                  fontWeight: 600,
                }}
              >
                <span
                  style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: '#6EA899' }}
                />
                {resolvedSpec.trendChart.secondaryLegend}
              </span>
            )}

            <span style={{ color: '#64748B' }}>{resolvedSpec.trendChart.unitLabel}</span>
          </div>

          {/* Plot Canvas */}
          <div style={{ position: 'relative', paddingLeft: '40px', paddingTop: '8px' }}>
            {resolvedSpec.trendChart.yTicks.map((tick, idx) => (
              <div
                key={idx}
                style={{
                  position: 'absolute',
                  left: 0,
                  right: 0,
                  top: `${idx * 72 + 8}px`,
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                }}
              >
                <span style={{ width: '32px', fontSize: '10.5px', color: '#94A3B8', textAlign: 'right' }}>
                  {tick}
                </span>
                <div style={{ flex: 1, borderTop: '1px solid #F1F5F9' }} />
              </div>
            ))}

            <div
              style={{
                display: 'grid',
                gridTemplateColumns: `repeat(${resolvedSpec.trendChart.bars.length}, 1fr)`,
                gap: '16px',
                height: '154px',
                alignItems: 'flex-end',
                position: 'relative',
                zIndex: 2,
              }}
            >
              {resolvedSpec.trendChart.bars.map((bar) => {
                const pH = Math.max(8, Math.round((bar.primaryVal / resolvedSpec.trendChart.yMax) * 144));
                const sH =
                  typeof bar.secondaryVal === 'number'
                    ? Math.max(8, Math.round((bar.secondaryVal / resolvedSpec.trendChart.yMax) * 144))
                    : 0;
                const isHovered = hoveredPeriod === bar.period;
                return (
                  <div
                    key={bar.period}
                    onMouseEnter={() => setHoveredPeriod(bar.period)}
                    onMouseLeave={() => setHoveredPeriod(null)}
                    style={{
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      opacity: hoveredPeriod && !isHovered ? 0.78 : 1,
                      transition: 'opacity 0.15s ease',
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'flex-end', gap: '8px', height: '144px' }}>
                      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '4px' }}>
                        <span style={{ fontSize: '10.5px', color: '#475569', fontWeight: 500 }}>
                          {bar.primaryLabel}
                        </span>
                        <div
                          style={{
                            width: hasSecondaryBars ? '26px' : '42px',
                            height: `${pH}px`,
                            backgroundColor: '#0B4EA2',
                            borderRadius: '4px 4px 0 0',
                          }}
                        />
                      </div>

                      {hasSecondaryBars && typeof bar.secondaryVal === 'number' && (
                        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '4px' }}>
                          <span style={{ fontSize: '10.5px', color: '#475569', fontWeight: 500 }}>
                            {bar.secondaryLabel}
                          </span>
                          <div
                            style={{
                              width: '26px',
                              height: `${sH}px`,
                              backgroundColor: '#6EA899',
                              borderRadius: '4px 4px 0 0',
                            }}
                          />
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>

            <div
              style={{
                display: 'grid',
                gridTemplateColumns: `repeat(${resolvedSpec.trendChart.bars.length}, 1fr)`,
                gap: '16px',
                marginTop: '10px',
                textAlign: 'center',
              }}
            >
              {resolvedSpec.trendChart.bars.map((bar) => (
                <div key={bar.period} style={{ fontSize: '11px', color: '#64748B' }}>
                  {bar.period}
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right: Mix / Share Card */}
        <div
          style={{
            backgroundColor: '#FFFFFF',
            border: '1px solid #E2E8F0',
            borderRadius: '12px',
            padding: '20px 24px',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
          }}
        >
          <div>
            <div style={{ fontSize: '14px', fontWeight: 700, color: '#0F172A' }}>{resolvedSpec.mixCard.title}</div>
            <div style={{ fontSize: '11.5px', color: '#64748B', marginTop: '2px', marginBottom: '18px' }}>
              {resolvedSpec.mixCard.subtitle}
            </div>

            {resolvedSpec.mixCard.items.map((item) => (
              <div key={item.label} style={{ marginBottom: '14px' }}>
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    gap: '12px',
                    fontSize: '12px',
                    marginBottom: '6px',
                  }}
                >
                  <span style={{ color: '#0F172A', fontWeight: 500 }}>{item.label}</span>
                  <span style={{ color: '#0F172A', fontWeight: 700, whiteSpace: 'nowrap' }}>{item.stat}</span>
                </div>
                <div
                  style={{
                    height: '7px',
                    backgroundColor: '#F1F5F9',
                    borderRadius: '999px',
                    overflow: 'hidden',
                  }}
                >
                  <div
                    style={{
                      width: `${Math.min(100, Math.max(2, item.pct))}%`,
                      height: '100%',
                      backgroundColor: '#0B4EA2',
                      borderRadius: '999px',
                    }}
                  />
                </div>
              </div>
            ))}
          </div>

          {resolvedSpec.mixCard.footnote && (
            <div
              style={{
                borderTop: '1px solid #F1F5F9',
                paddingTop: '12px',
                fontSize: '11px',
                color: '#64748B',
                lineHeight: 1.5,
              }}
            >
              {resolvedSpec.mixCard.footnote}
            </div>
          )}
        </div>
      </div>

      {/* Primary Table Card */}
      {renderTableCard(resolvedSpec.primaryTable, filteredPrimaryRows)}

      {/* Secondary Table Card */}
      {renderTableCard(resolvedSpec.secondaryTable, resolvedSpec.secondaryTable.rows)}

      {/* Reporting Definitions & Data Quality Card */}
      <div
        style={{
          backgroundColor: '#FFFFFF',
          border: '1px solid #E2E8F0',
          borderRadius: '12px',
          padding: '20px 24px',
          marginBottom: '20px',
        }}
      >
        <div style={{ fontSize: '14px', fontWeight: 700, color: '#0F172A' }}>
          Reporting definitions &amp; data quality
        </div>
        <div style={{ fontSize: '11.5px', color: '#64748B', marginTop: '2px', marginBottom: '16px' }}>
          Use these rules when interpreting this report.
        </div>

        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
            gap: '22px',
          }}
        >
          {spec.definitions.map((def) => (
            <div key={def.heading}>
              <div style={{ fontSize: '12px', fontWeight: 700, color: '#0F172A', marginBottom: '5px' }}>
                {def.heading}
              </div>
              <div style={{ fontSize: '11.5px', color: '#64748B', lineHeight: 1.55 }}>{def.body}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Bottom Page Footer Line */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '8px',
          fontSize: '11px',
          color: '#94A3B8',
          paddingTop: '2px',
        }}
      >
        <span>Illustrative data · Static filters and export controls · No live actions</span>
        <span>Everest Pasal / Reports &amp; Analytics / {spec.title}</span>
      </div>
    </div>
  );
};
