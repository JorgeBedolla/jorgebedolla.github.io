import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from '../router/RouterContext.jsx';
import InventoryCharts from '../components/InventoryCharts.jsx';
import InventoryFormModal from '../components/InventoryFormModal.jsx';
import {
  WARRANTY_SOON_DAYS,
  downloadInventoryTxt,
  formatWarrantyDate,
  getWarrantyInfo,
  isAssigned,
  loadInventory,
  parseInventoryText,
  resetInventoryToSeed,
  saveInventory,
  serializeInventoryText,
} from '../utils/inventoryUtils.js';

const INITIAL_FILTERS = {
  search: '',
  brand: 'all',
  assignment: 'all',
  warranty: 'all',
  model: 'all',
};

function InventoryDashboard() {
  const [items, setItems] = useState(loadInventory);
  const [filters, setFilters] = useState(INITIAL_FILTERS);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [pendingDeleteId, setPendingDeleteId] = useState(null);
  const [showRawTxt, setShowRawTxt] = useState(false);
  const [notice, setNotice] = useState('');
  const fileInputRef = useRef(null);

  useEffect(() => {
    saveInventory(items);
  }, [items]);

  useEffect(() => {
    if (!notice) return undefined;
    const timer = window.setTimeout(() => setNotice(''), 3500);
    return () => window.clearTimeout(timer);
  }, [notice]);

  const kpis = useMemo(() => {
    let assigned = 0;
    let unassigned = 0;
    let expiringSoon = 0;

    for (const item of items) {
      if (isAssigned(item)) assigned += 1;
      else unassigned += 1;

      const { status } = getWarrantyInfo(item.garantia);
      if (status === 'por_vencer') expiringSoon += 1;
    }

    return {
      total: items.length,
      assigned,
      unassigned,
      expiringSoon,
    };
  }, [items]);

  const brandSuggestions = useMemo(
    () =>
      Array.from(new Set(items.map((item) => item.marca))).sort((a, b) =>
        a.localeCompare(b, 'es')
      ),
    [items]
  );

  const modelSuggestions = useMemo(
    () =>
      Array.from(new Set(items.map((item) => item.modelo))).sort((a, b) =>
        a.localeCompare(b, 'es')
      ),
    [items]
  );

  const existingSerials = useMemo(
    () => new Set(items.map((item) => item.numeroSerie.toLowerCase())),
    [items]
  );

  const filteredItems = useMemo(() => {
    const term = filters.search.trim().toLowerCase();

    return items.filter((item) => {
      if (filters.brand !== 'all' && item.marca !== filters.brand) {
        return false;
      }

      if (filters.model !== 'all' && item.modelo !== filters.model) {
        return false;
      }

      if (filters.assignment === 'assigned' && !isAssigned(item)) {
        return false;
      }

      if (filters.assignment === 'unassigned' && isAssigned(item)) {
        return false;
      }

      if (filters.warranty !== 'all') {
        const { status } = getWarrantyInfo(item.garantia);
        if (status !== filters.warranty) return false;
      }

      if (term) {
        const haystack = [
          item.marca,
          item.modelo,
          item.usuarioAsignado || 'sin asignar',
          item.numeroSerie,
          item.garantia,
        ]
          .join(' ')
          .toLowerCase();
        if (!haystack.includes(term)) return false;
      }

      return true;
    });
  }, [items, filters]);

  const hasActiveFilters =
    filters.search.trim() !== '' ||
    filters.brand !== 'all' ||
    filters.assignment !== 'all' ||
    filters.warranty !== 'all' ||
    filters.model !== 'all';

  const handleToggleFilter = (key, value) => {
    setFilters((prev) => {
      const nextValue = prev[key] === value ? 'all' : value;
      const next = { ...prev, [key]: nextValue };
      if (key === 'brand' && nextValue !== prev.brand) {
        next.model = 'all';
      }
      return next;
    });
  };

  const clearFilters = () => setFilters(INITIAL_FILTERS);

  const openCreateModal = () => {
    setEditingItem(null);
    setModalOpen(true);
  };

  const openEditModal = (item) => {
    setPendingDeleteId(null);
    setEditingItem(item);
    setModalOpen(true);
  };

  const handleSaveItem = (savedItem) => {
    if (editingItem) {
      setItems((prev) =>
        prev.map((item) => (item.id === editingItem.id ? savedItem : item))
      );
      setNotice(`Equipo "${savedItem.numeroSerie}" actualizado.`);
    } else {
      setItems((prev) => [savedItem, ...prev]);
      setNotice(`Equipo "${savedItem.numeroSerie}" agregado al inventario.`);
    }
    setModalOpen(false);
    setEditingItem(null);
  };

  const handleDeleteItem = (id) => {
    const target = items.find((item) => item.id === id);
    setItems((prev) => prev.filter((item) => item.id !== id));
    setPendingDeleteId(null);
    if (target) {
      setNotice(`Equipo "${target.numeroSerie}" eliminado.`);
    }
  };

  const handleImportTxt = (event) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      const parsed = parseInventoryText(String(reader.result ?? ''));
      if (parsed.length === 0) {
        setNotice('El archivo .txt no contiene registros válidos.');
        return;
      }
      setItems(parsed);
      setFilters(INITIAL_FILTERS);
      setNotice(`Se importaron ${parsed.length} equipos desde "${file.name}".`);
    };
    reader.readAsText(file, 'utf-8');
  };

  const handleReset = () => {
    const seedItems = resetInventoryToSeed();
    setItems(seedItems);
    setFilters(INITIAL_FILTERS);
    setPendingDeleteId(null);
    setNotice('Inventario restaurado desde inventario.txt.');
  };

  const rawTxtPreview = useMemo(
    () => (showRawTxt ? serializeInventoryText(items) : ''),
    [showRawTxt, items]
  );

  const activeChips = [];
  if (filters.brand !== 'all') {
    activeChips.push({ key: 'brand', label: `Marca: ${filters.brand}` });
  }
  if (filters.assignment !== 'all') {
    activeChips.push({
      key: 'assignment',
      label:
        filters.assignment === 'assigned' ? 'Estado: Asignados' : 'Estado: Sin asignar',
    });
  }
  if (filters.warranty !== 'all') {
    const warrantyLabels = {
      por_vencer: `Garantía: Próximas a vencer`,
      vencida: 'Garantía: Vencidas',
      vigente: 'Garantía: Vigentes',
    };
    activeChips.push({
      key: 'warranty',
      label: warrantyLabels[filters.warranty] ?? filters.warranty,
    });
  }
  if (filters.model !== 'all') {
    activeChips.push({ key: 'model', label: `Modelo: ${filters.model}` });
  }

  return (
    <section className="page-section inv-page">
      <div className="inv-container">
        <header className="inv-header">
          <div>
            <Link to="/proyectos" activeClassName="" className="inv-back-link">
              ← Volver a Proyectos
            </Link>
            <h1>Dashboard de Inventario de Equipos de Cómputo</h1>
            <p>
              Demostración CRUD en frontend con gráficas interactivas. Los datos
              base se cargan desde un archivo temporal <code>inventario.txt</code>{' '}
              y los cambios se conservan en el navegador con opción de exportar o
              importar el archivo de texto.
            </p>
          </div>
          <div className="inv-header-actions">
            <button
              type="button"
              className="btn-primary"
              onClick={openCreateModal}
            >
              + Nuevo equipo
            </button>
          </div>
        </header>

        {/* Tarjetas KPI (también actúan como filtros rápidos) */}
        <div className="inv-kpi-grid" aria-label="Resumen rápido del inventario">
          <button
            type="button"
            className={`inv-kpi-card ${!hasActiveFilters ? 'is-active' : ''}`}
            onClick={clearFilters}
          >
            <span className="inv-kpi-label">Total de equipos</span>
            <strong className="inv-kpi-value">{kpis.total}</strong>
          </button>

          <button
            type="button"
            className={`inv-kpi-card ${
              filters.assignment === 'assigned' ? 'is-active' : ''
            }`}
            onClick={() => handleToggleFilter('assignment', 'assigned')}
          >
            <span className="inv-kpi-label">Asignados</span>
            <strong className="inv-kpi-value">{kpis.assigned}</strong>
          </button>

          <button
            type="button"
            className={`inv-kpi-card ${
              filters.assignment === 'unassigned' ? 'is-active' : ''
            }`}
            onClick={() => handleToggleFilter('assignment', 'unassigned')}
          >
            <span className="inv-kpi-label">Sin asignar</span>
            <strong className="inv-kpi-value">{kpis.unassigned}</strong>
          </button>

          <button
            type="button"
            className={`inv-kpi-card inv-kpi-card--warning ${
              filters.warranty === 'por_vencer' ? 'is-active' : ''
            }`}
            onClick={() => handleToggleFilter('warranty', 'por_vencer')}
          >
            <span className="inv-kpi-label">
              Garantías ≤ {WARRANTY_SOON_DAYS} días
            </span>
            <strong className="inv-kpi-value">{kpis.expiringSoon}</strong>
          </button>
        </div>

        {notice && (
          <div className="inv-notice" role="status">
            {notice}
          </div>
        )}

        {/* Layout principal: Tabla a la izquierda, Gráficas a la derecha */}
        <div className="inv-layout">
          <div className="inv-table-panel">
            <div className="inv-toolbar">
              <div className="inv-search-wrap">
                <input
                  type="search"
                  className="inv-search-input"
                  value={filters.search}
                  onChange={(e) =>
                    setFilters((prev) => ({ ...prev, search: e.target.value }))
                  }
                  placeholder="Buscar por marca, modelo, usuario o serie…"
                  aria-label="Buscar equipos"
                />
              </div>

              <div className="inv-file-actions">
                <button
                  type="button"
                  className="inv-tool-btn"
                  onClick={() => downloadInventoryTxt(items)}
                >
                  Exportar .txt
                </button>
                <button
                  type="button"
                  className="inv-tool-btn"
                  onClick={() => fileInputRef.current?.click()}
                >
                  Importar .txt
                </button>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".txt,text/plain"
                  className="sr-only"
                  onChange={handleImportTxt}
                />
                <button
                  type="button"
                  className="inv-tool-btn"
                  onClick={handleReset}
                >
                  Restaurar
                </button>
              </div>
            </div>

            <div className="inv-meta-row">
              <span className="inv-count-text">
                Mostrando <strong>{filteredItems.length}</strong> de{' '}
                <strong>{items.length}</strong> equipos
              </span>

              {hasActiveFilters && (
                <div className="inv-chips">
                  {activeChips.map((chip) => (
                    <button
                      key={chip.key}
                      type="button"
                      className="inv-chip"
                      onClick={() =>
                        setFilters((prev) => ({ ...prev, [chip.key]: 'all' }))
                      }
                      aria-label={`Quitar filtro ${chip.label}`}
                    >
                      {chip.label} <span aria-hidden="true">×</span>
                    </button>
                  ))}
                  <button
                    type="button"
                    className="inv-chip-clear"
                    onClick={clearFilters}
                  >
                    Limpiar filtros
                  </button>
                </div>
              )}
            </div>

            <div className="inv-table-scroll">
              <table className="inv-table">
                <thead>
                  <tr>
                    <th>Marca</th>
                    <th>Modelo</th>
                    <th>Usuario asignado</th>
                    <th>Número de serie</th>
                    <th>Garantía</th>
                    <th className="inv-th-actions">Acciones</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredItems.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="inv-table-empty">
                        No hay equipos que coincidan con los filtros actuales.
                      </td>
                    </tr>
                  ) : (
                    filteredItems.map((item) => {
                      const assigned = isAssigned(item);
                      const warranty = getWarrantyInfo(item.garantia);
                      const isConfirming = pendingDeleteId === item.id;

                      return (
                        <tr key={item.id}>
                          <td className="inv-cell-brand">{item.marca}</td>
                          <td>{item.modelo}</td>
                          <td>
                            {assigned ? (
                              <div className="inv-user-cell">
                                <span className="inv-badge inv-badge--assigned">
                                  Asignado
                                </span>
                                <span className="inv-user-name">
                                  {item.usuarioAsignado}
                                </span>
                              </div>
                            ) : (
                              <span className="inv-badge inv-badge--unassigned">
                                Sin asignar
                              </span>
                            )}
                          </td>
                          <td>
                            <code className="inv-serial">{item.numeroSerie}</code>
                          </td>
                          <td>
                            <div className="inv-warranty-cell">
                              <span>{formatWarrantyDate(item.garantia)}</span>
                              <span
                                className={`inv-badge inv-badge--${warranty.status}`}
                              >
                                {warranty.label}
                                {warranty.status === 'por_vencer' &&
                                warranty.daysRemaining !== null
                                  ? ` (${warranty.daysRemaining}d)`
                                  : ''}
                              </span>
                            </div>
                          </td>
                          <td className="inv-cell-actions">
                            {isConfirming ? (
                              <div className="inv-row-actions">
                                <button
                                  type="button"
                                  className="inv-action-btn inv-action-btn--danger"
                                  onClick={() => handleDeleteItem(item.id)}
                                >
                                  Confirmar
                                </button>
                                <button
                                  type="button"
                                  className="inv-action-btn"
                                  onClick={() => setPendingDeleteId(null)}
                                >
                                  No
                                </button>
                              </div>
                            ) : (
                              <div className="inv-row-actions">
                                <button
                                  type="button"
                                  className="inv-action-btn"
                                  onClick={() => openEditModal(item)}
                                >
                                  Editar
                                </button>
                                <button
                                  type="button"
                                  className="inv-action-btn inv-action-btn--danger-outline"
                                  onClick={() => setPendingDeleteId(item.id)}
                                >
                                  Eliminar
                                </button>
                              </div>
                            )}
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>

            <div className="inv-raw-toggle-row">
              <button
                type="button"
                className="inv-raw-toggle"
                onClick={() => setShowRawTxt((prev) => !prev)}
                aria-expanded={showRawTxt}
              >
                {showRawTxt
                  ? 'Ocultar contenido de inventario.txt'
                  : 'Ver contenido actual en formato .txt'}
              </button>
            </div>

            {showRawTxt && (
              <pre className="inv-raw-preview" aria-label="Vista previa de inventario.txt">
                {rawTxtPreview}
              </pre>
            )}
          </div>

          <InventoryCharts
            items={items}
            filters={filters}
            onToggleFilter={handleToggleFilter}
          />
        </div>
      </div>

      <InventoryFormModal
        isOpen={modalOpen}
        initialItem={editingItem}
        existingSerials={existingSerials}
        brandSuggestions={brandSuggestions}
        modelSuggestions={modelSuggestions}
        onClose={() => {
          setModalOpen(false);
          setEditingItem(null);
        }}
        onSave={handleSaveItem}
      />
    </section>
  );
}

export default InventoryDashboard;
