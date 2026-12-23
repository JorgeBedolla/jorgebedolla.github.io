import { useEffect, useState } from 'react';
import { isAssigned } from '../utils/inventoryUtils.js';

/**
 * Modal de creación y edición de equipos de cómputo.
 */
function InventoryFormModal({
  isOpen,
  initialItem,
  existingSerials,
  brandSuggestions,
  modelSuggestions,
  onClose,
  onSave,
}) {
  const isEditing = Boolean(initialItem);

  const [marca, setMarca] = useState('');
  const [modelo, setModelo] = useState('');
  const [estadoAsignacion, setEstadoAsignacion] = useState('unassigned');
  const [usuarioAsignado, setUsuarioAsignado] = useState('');
  const [numeroSerie, setNumeroSerie] = useState('');
  const [garantia, setGarantia] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isOpen) return;

    if (initialItem) {
      setMarca(initialItem.marca ?? '');
      setModelo(initialItem.modelo ?? '');
      const assigned = isAssigned(initialItem);
      setEstadoAsignacion(assigned ? 'assigned' : 'unassigned');
      setUsuarioAsignado(assigned ? initialItem.usuarioAsignado : '');
      setNumeroSerie(initialItem.numeroSerie ?? '');
      setGarantia(initialItem.garantia ?? '');
    } else {
      setMarca('');
      setModelo('');
      setEstadoAsignacion('unassigned');
      setUsuarioAsignado('');
      setNumeroSerie('');
      setGarantia('');
    }
    setError('');
  }, [isOpen, initialItem]);

  useEffect(() => {
    if (!isOpen) return undefined;

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleSubmit = (event) => {
    event.preventDefault();

    const cleanMarca = marca.trim();
    const cleanModelo = modelo.trim();
    const cleanSerie = numeroSerie.trim();
    const cleanUsuario =
      estadoAsignacion === 'assigned' ? usuarioAsignado.trim() : '';

    if (!cleanMarca || !cleanModelo || !cleanSerie || !garantia) {
      setError('Completa los campos obligatorios: marca, modelo, serie y garantía.');
      return;
    }

    if (estadoAsignacion === 'assigned' && !cleanUsuario) {
      setError('Indica el nombre del usuario asignado o cambia a "Sin asignar".');
      return;
    }

    const serialLower = cleanSerie.toLowerCase();
    const originalSerialLower = initialItem?.numeroSerie?.toLowerCase();
    if (
      serialLower !== originalSerialLower &&
      existingSerials.has(serialLower)
    ) {
      setError(`Ya existe un equipo con el número de serie "${cleanSerie}".`);
      return;
    }

    onSave({
      id: initialItem?.id ?? `eq-${Date.now()}`,
      marca: cleanMarca,
      modelo: cleanModelo,
      usuarioAsignado: cleanUsuario,
      numeroSerie: cleanSerie,
      garantia,
    });
  };

  return (
    <div
      className="inv-modal-backdrop"
      role="presentation"
      onClick={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div
        className="inv-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="inv-modal-title"
      >
        <div className="inv-modal-header">
          <h2 id="inv-modal-title">
            {isEditing ? 'Editar equipo' : 'Registrar nuevo equipo'}
          </h2>
          <button
            type="button"
            className="inv-modal-close"
            onClick={onClose}
            aria-label="Cerrar formulario"
          >
            ×
          </button>
        </div>

        <form className="inv-form" onSubmit={handleSubmit} noValidate>
          <div className="inv-form-grid">
            <label className="inv-field">
              <span>Marca *</span>
              <input
                type="text"
                list="inv-brand-list"
                value={marca}
                onChange={(e) => setMarca(e.target.value)}
                placeholder="Ej. Dell, HP, Lenovo"
                required
              />
              <datalist id="inv-brand-list">
                {brandSuggestions.map((b) => (
                  <option key={b} value={b} />
                ))}
              </datalist>
            </label>

            <label className="inv-field">
              <span>Modelo *</span>
              <input
                type="text"
                list="inv-model-list"
                value={modelo}
                onChange={(e) => setModelo(e.target.value)}
                placeholder="Ej. Latitude 5440"
                required
              />
              <datalist id="inv-model-list">
                {modelSuggestions.map((m) => (
                  <option key={m} value={m} />
                ))}
              </datalist>
            </label>
          </div>

          <div className="inv-form-grid">
            <label className="inv-field">
              <span>Número de serie *</span>
              <input
                type="text"
                value={numeroSerie}
                onChange={(e) => setNumeroSerie(e.target.value)}
                placeholder="Ej. DL-5440-015"
                required
              />
            </label>

            <label className="inv-field">
              <span>Vencimiento de garantía *</span>
              <input
                type="date"
                value={garantia}
                onChange={(e) => setGarantia(e.target.value)}
                required
              />
            </label>
          </div>

          <div className="inv-form-grid">
            <label className="inv-field">
              <span>Estado de asignación *</span>
              <select
                value={estadoAsignacion}
                onChange={(e) => setEstadoAsignacion(e.target.value)}
              >
                <option value="unassigned">Sin asignar</option>
                <option value="assigned">Asignado</option>
              </select>
            </label>

            {estadoAsignacion === 'assigned' && (
              <label className="inv-field">
                <span>Usuario asignado *</span>
                <input
                  type="text"
                  value={usuarioAsignado}
                  onChange={(e) => setUsuarioAsignado(e.target.value)}
                  placeholder="Nombre del usuario"
                  required
                />
              </label>
            )}
          </div>

          {error && (
            <p className="inv-form-error" role="alert">
              {error}
            </p>
          )}

          <div className="inv-form-actions">
            <button
              type="button"
              className="btn-secondary"
              onClick={onClose}
            >
              Cancelar
            </button>
            <button type="submit" className="btn-primary">
              {isEditing ? 'Guardar cambios' : 'Agregar equipo'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export default InventoryFormModal;
