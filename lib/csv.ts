type Cell = string | number | null | undefined;

function escapeCell(value: Cell) {
  if (value === null || value === undefined) return "";
  const text = String(value);
  // Evita inyección de fórmulas al abrir el CSV en Excel/Sheets
  const safe = /^[=+\-@\t\r]/.test(text) && Number.isNaN(Number(text)) ? `'${text}` : text;
  return /[",\n\r]/.test(safe) ? `"${safe.replace(/"/g, '""')}"` : safe;
}

export function toCsv(headers: string[], rows: Cell[][]) {
  return [headers, ...rows].map((row) => row.map(escapeCell).join(",")).join("\r\n");
}

export function downloadFile(content: string, filename: string, type = "text/csv;charset=utf-8") {
  // BOM para que Excel detecte UTF-8 (acentos)
  const blob = new Blob(["﻿", content], { type });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  link.click();
  URL.revokeObjectURL(url);
}
