import { useMemo } from 'react';
import {
  WARRANTY_SOON_DAYS,
  getWarrantyInfo,
  groupCounts,
  isAssigned,
} from '../utils/inventoryUtils.js';

const DONUT_RADIUS = 44;
const DONUT_CIRCUMFERENCE = 2 * Math.PI * DONUT_RADIUS;

/**
 * Panel derecho de gráficas analíticas interactivas (SVG + CSS puro).
 * Permite hacer clic en cualquier barra, segmento o etiqueta para filtrar la tabla.
 */
function InventoryCharts({ items, filters, onToggleFilter }) {
  const assignmentStats = useMemo(() => {
    let assigned = 0;
    let unassigned = 0;
    for (const item of items) {
      if (isAssigned(item)) {
        assigned += 1;
      } else {
        unassigned += 1;
      }
    }
    const total = items.length;
    const assignedPct = total > 0 ? Math.round((assigned / total) * 100) : 0;
    const unassignedPct = total > 0 ? 100 - assignedPct : 0;
    return { assigned, unassigned, total, assignedPct, unassignedPct };
  }, [items]);

  const brandGroups = useMemo(
    () => groupCounts(items, (item) => item.marca),
    [items]
  );

  const warrantyStats = useMemo(() => {
    const stats = {
      por_vencer: 0,
      vencida: 0,
      vigente: 0,
      sin_fecha: 0,
    };
    for (const item of items) {
      const { status } = getWarrantyInfo(item.garantia);
      stats[status] = (stats[status] ?? 0) + 1;
    }
    return stats;
  }, [items]);

  const modelGroups = useMemo(() => {
    const source =
      filters.brand !== 'all'
        ? items.filter((item) => item.marca === filters.brand)
        : items;

    const counts = new Map();
    for (const item of source) {
      const existing = counts.get(item.modelo);
      if (existing) {
        existing.count += 1;
      } else {
        counts.set(item.modelo, {
          label: item.modelo,
          brand: item.marca,
          count: 1,
        });
      }
    }

    return Array.from(counts.values()).sort(
      (a, b) => b.count - a.count || a.label.localeCompare(b.label, 'es')
    );
  }, [items, filters.brand]);

  const maxBrandCount = Math.max(1, ...brandGroups.map((g) => g.count));
  const maxModelCount = Math.max(1, ...modelGroups.map((g) => g.count));
  const totalItems = Math.max(1, items.length);

  const assignedDash =
    assignmentStats.total > 0
      ? (assignmentStats.assigned / assignmentStats.total) * DONUT_CIRCUMFERENCE
      : 0;
  const unassignedDash =
    assignmentStats.total > 0
      ? DONUT_CIRCUMFERENCE - assignedDash
      : DONUT_CIRCUMFERENCE;

  const warrantyRows = [
    {
      key: 'por_vencer',
      label: `Próximas a vencer (≤ ${WARRANTY_SOON_DAYS} días)`,
      count: warrantyStats.por_vencer,
      colorClass: 'bar-fill--warning',
    },
    {
      key: 'vencida',
      label: 'Vencidas',
      count: warrantyStats.vencida,
      colorClass: 'bar-fill--danger',
    },
    {
      key: 'vigente',
      label: 'Vigentes',
      count: warrantyStats.vigente,
      colorClass: 'bar-fill--ok',
    },
  ];

  return (
    <aside className="inv-charts-panel" aria-label="Gráficas analíticas del inventario">
      {/* Gráfica 1: Asignados vs Sin asignar */}
      <div className="inv-chart-card">
        <div className="inv-chart-header">
          <h2>Estado de asignación</h2>
          <span className="inv-chart-hint">Clic para filtrar</span>
        </div>

        <div className="inv-donut-layout">
          <svg
            className="inv-donut-svg"
            viewBox="0 0 120 120"
            role="img"
            aria-label={`Asignados: ${assignmentStats.assigned}, Sin asignar: ${assignmentStats.unassigned}`}
          >
            <circle
              cx="60"
              cy="60"
              r={DONUT_RADIUS}
              fill="none"
              stroke="#e2e8f0"
              strokeWidth="16"
            />
            {assignmentStats.total > 0 && (
              <>
                <circle
                  cx="60"
                  cy="60"
                  r={DONUT_RADIUS}
                  fill="none"
                  stroke="#cbd5e1"
                  strokeWidth="16"
                  strokeDasharray={`${unassignedDash} ${DONUT_CIRCUMFERENCE}`}
                  strokeDashoffset={-assignedDash}
                  transform="rotate(-90 60 60)"
                  className={`inv-donut-segment ${
                    filters.assignment === 'unassigned' ? 'is-selected' : ''
                  } ${
                    filters.assignment === 'assigned' ? 'is-dimmed' : ''
                  }`}
                  onClick={() => onToggleFilter('assignment', 'unassigned')}
                />
                <circle
                  cx="60"
                  cy="60"
                  r={DONUT_RADIUS}
                  fill="none"
                  stroke="#062451"
                  strokeWidth="16"
                  strokeDasharray={`${assignedDash} ${DONUT_CIRCUMFERENCE}`}
                  strokeDashoffset={0}
                  transform="rotate(-90 60 60)"
                  className={`inv-donut-segment ${
                    filters.assignment === 'assigned' ? 'is-selected' : ''
                  } ${
                    filters.assignment === 'unassigned' ? 'is-dimmed' : ''
                  }`}
                  onClick={() => onToggleFilter('assignment', 'assigned')}
                />
              </>
            )}
            <text
              x="60"
              y="57"
              textAnchor="middle"
              className="inv-donut-total"
            >
              {assignmentStats.total}
            </text>
            <text
              x="60"
              y="72"
              textAnchor="middle"
              className="inv-donut-caption"
            >
              equipos
            </text>
          </svg>

          <div className="inv-donut-legend">
            <button
              type="button"
              className={`inv-legend-btn ${
                filters.assignment === 'assigned' ? 'is-active' : ''
              }`}
              onClick={() => onToggleFilter('assignment', 'assigned')}
              aria-pressed={filters.assignment === 'assigned'}
            >
              <span className="inv-swatch inv-swatch--assigned" aria-hidden="true" />
              <span className="inv-legend-label">Asignados</span>
              <strong className="inv-legend-value">
                {assignmentStats.assigned} ({assignmentStats.assignedPct}%)
              </strong>
            </button>

            <button
              type="button"
              className={`inv-legend-btn ${
                filters.assignment === 'unassigned' ? 'is-active' : ''
              }`}
              onClick={() => onToggleFilter('assignment', 'unassigned')}
              aria-pressed={filters.assignment === 'unassigned'}
            >
              <span className="inv-swatch inv-swatch--unassigned" aria-hidden="true" />
              <span className="inv-legend-label">Sin asignar</span>
              <strong className="inv-legend-value">
                {assignmentStats.unassigned} ({assignmentStats.unassignedPct}%)
              </strong>
            </button>
          </div>
        </div>
      </div>

      {/* Gráfica 2: Por marca */}
      <div className="inv-chart-card">
        <div className="inv-chart-header">
          <h2>Equipos por marca</h2>
          <span className="inv-chart-hint">{brandGroups.length} marcas</span>
        </div>

        {brandGroups.length === 0 ? (
          <p className="inv-chart-empty">Sin datos para mostrar.</p>
        ) : (
          <div className="inv-bar-list">
            {brandGroups.map((group) => {
              const isActive = filters.brand === group.label;
              const widthPct = Math.max(4, (group.count / maxBrandCount) * 100);
              return (
                <button
                  key={group.label}
                  type="button"
                  className={`inv-bar-row ${isActive ? 'is-active' : ''}`}
                  onClick={() => onToggleFilter('brand', group.label)}
                  aria-pressed={isActive}
                >
                  <div className="inv-bar-meta">
                    <span className="inv-bar-name">{group.label}</span>
                    <span className="inv-bar-count">{group.count}</span>
                  </div>
                  <div className="inv-bar-track">
                    <div
                      className="inv-bar-fill bar-fill--primary"
                      style={{ width: `${widthPct}%` }}
                    />
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* Gráfica 3: Garantías próximas a vencer */}
      <div className="inv-chart-card">
        <div className="inv-chart-header">
          <h2>Estado de garantías</h2>
          <span className="inv-chart-hint">Filtra vencimientos</span>
        </div>

        <div className="inv-bar-list">
          {warrantyRows.map((row) => {
            const isActive = filters.warranty === row.key;
            const widthPct =
              row.count > 0 ? Math.max(4, (row.count / totalItems) * 100) : 0;
            return (
              <button
                key={row.key}
                type="button"
                className={`inv-bar-row ${isActive ? 'is-active' : ''}`}
                onClick={() => onToggleFilter('warranty', row.key)}
                aria-pressed={isActive}
              >
                <div className="inv-bar-meta">
                  <span className="inv-bar-name">{row.label}</span>
                  <span className="inv-bar-count">{row.count}</span>
                </div>
                <div className="inv-bar-track">
                  <div
                    className={`inv-bar-fill ${row.colorClass}`}
                    style={{ width: `${widthPct}%` }}
                  />
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Gráfica 4: Conteo por tipo de modelo */}
      <div className="inv-chart-card">
        <div className="inv-chart-header">
          <h2>Conteo por modelo</h2>
          <span className="inv-chart-hint">
            {filters.brand !== 'all' ? filters.brand : `${modelGroups.length} modelos`}
          </span>
        </div>

        {modelGroups.length === 0 ? (
          <p className="inv-chart-empty">Sin modelos para la selección actual.</p>
        ) : (
          <div className="inv-bar-list inv-bar-list--scroll">
            {modelGroups.map((group) => {
              const isActive = filters.model === group.label;
              const widthPct = Math.max(4, (group.count / maxModelCount) * 100);
              return (
                <button
                  key={`${group.brand}-${group.label}`}
                  type="button"
                  className={`inv-bar-row ${isActive ? 'is-active' : ''}`}
                  onClick={() => onToggleFilter('model', group.label)}
                  aria-pressed={isActive}
                >
                  <div className="inv-bar-meta">
                    <span className="inv-bar-name">
                      {group.label}
                      {filters.brand === 'all' && (
                        <small className="inv-bar-sub">{group.brand}</small>
                      )}
                    </span>
                    <span className="inv-bar-count">{group.count}</span>
                  </div>
                  <div className="inv-bar-track">
                    <div
                      className="inv-bar-fill bar-fill--slate"
                      style={{ width: `${widthPct}%` }}
                    />
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </div>
    </aside>
  );
}

export default InventoryCharts;
