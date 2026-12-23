import rawInventoryText from '../data/inventario.txt?raw';

export const INVENTORY_STORAGE_KEY = 'portafolio_inventario_txt_v1';
export const WARRANTY_SOON_DAYS = 90;
const TXT_HEADER = 'marca|modelo|usuarioAsignado|numeroSerie|garantia';

/**
 * Convierte un archivo de texto delimitado por `|` en un arreglo de equipos.
 */
export function parseInventoryText(rawText) {
  if (typeof rawText !== 'string') return [];

  const lines = rawText
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line.length > 0 && !line.startsWith('#'));

  const items = [];

  for (let i = 0; i < lines.length; i += 1) {
    const line = lines[i];
    if (i === 0 && line.toLowerCase().startsWith('marca|')) {
      continue;
    }

    const parts = line.split('|').map((part) => part.trim());
    if (parts.length < 5) continue;

    const [marca, modelo, usuarioAsignado, numeroSerie, garantia] = parts;
    if (!marca || !modelo || !numeroSerie) continue;

    items.push({
      id: `eq-${numeroSerie}-${i}`,
      marca,
      modelo,
      usuarioAsignado: usuarioAsignado || '',
      numeroSerie,
      garantia: garantia || '',
    });
  }

  return items;
}

/**
 * Serializa el inventario a formato de texto plano (`|` como separador).
 */
export function serializeInventoryText(items) {
  const sanitize = (value) => String(value ?? '').replace(/\|/g, '/').trim();
  const rows = items.map((item) =>
    [
      sanitize(item.marca),
      sanitize(item.modelo),
      sanitize(item.usuarioAsignado),
      sanitize(item.numeroSerie),
      sanitize(item.garantia),
    ].join('|')
  );

  return [TXT_HEADER, ...rows].join('\n');
}

/**
 * Carga el inventario desde localStorage (texto temporal) o usa `src/data/inventario.txt`.
 */
export function loadInventory() {
  try {
    const saved = window.localStorage.getItem(INVENTORY_STORAGE_KEY);
    if (saved !== null) {
      return parseInventoryText(saved);
    }
  } catch {
    // Si localStorage no está disponible, se usa el archivo base.
  }

  return parseInventoryText(rawInventoryText);
}

export function saveInventory(items) {
  try {
    window.localStorage.setItem(
      INVENTORY_STORAGE_KEY,
      serializeInventoryText(items)
    );
  } catch {
    // Ignorar si el almacenamiento del navegador está bloqueado.
  }
}

export function resetInventoryToSeed() {
  try {
    window.localStorage.removeItem(INVENTORY_STORAGE_KEY);
  } catch {
    // Ignorar errores de almacenamiento.
  }
  return parseInventoryText(rawInventoryText);
}

export function isAssigned(item) {
  return Boolean(item.usuarioAsignado && item.usuarioAsignado.trim().length > 0);
}

/**
 * Calcula los días restantes de garantía respecto a la fecha actual (UTC local media noche).
 */
export function getWarrantyInfo(garantiaDateStr, soonDays = WARRANTY_SOON_DAYS) {
  if (!garantiaDateStr) {
    return { status: 'sin_fecha', label: 'Sin fecha', daysRemaining: null };
  }

  const parts = garantiaDateStr.split('-').map(Number);
  if (parts.length !== 3 || parts.some(Number.isNaN)) {
    return { status: 'sin_fecha', label: 'Fecha inválida', daysRemaining: null };
  }

  const [year, month, day] = parts;
  const targetDate = new Date(year, month - 1, day);
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const diffMs = targetDate.getTime() - today.getTime();
  const daysRemaining = Math.round(diffMs / (1000 * 60 * 60 * 24));

  if (daysRemaining < 0) {
    return { status: 'vencida', label: 'Vencida', daysRemaining };
  }

  if (daysRemaining <= soonDays) {
    return { status: 'por_vencer', label: 'Por vencer', daysRemaining };
  }

  return { status: 'vigente', label: 'Vigente', daysRemaining };
}

export function formatWarrantyDate(garantiaDateStr) {
  if (!garantiaDateStr) return '—';
  const parts = garantiaDateStr.split('-').map(Number);
  if (parts.length !== 3 || parts.some(Number.isNaN)) return garantiaDateStr;

  const [year, month, day] = parts;
  const date = new Date(year, month - 1, day);
  return date.toLocaleDateString('es-MX', {
    year: 'numeric',
    month: 'short',
    day: '2-digit',
  });
}

export function groupCounts(items, keyFn) {
  const counts = new Map();
  for (const item of items) {
    const key = keyFn(item);
    counts.set(key, (counts.get(key) ?? 0) + 1);
  }

  return Array.from(counts.entries())
    .map(([label, count]) => ({ label, count }))
    .sort((a, b) => b.count - a.count || a.label.localeCompare(b.label, 'es'));
}

export function downloadInventoryTxt(items) {
  const content = serializeInventoryText(items);
  const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = 'inventario.txt';
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  URL.revokeObjectURL(url);
}
