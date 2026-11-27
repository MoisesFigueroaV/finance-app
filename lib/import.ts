import { isValid, parse } from "date-fns";

// Formatos de fecha habituales en extractos bancarios, en orden de prioridad
export const IMPORT_DATE_FORMATS = [
  "yyyy-MM-dd HH:mm:ss",
  "yyyy-MM-dd'T'HH:mm:ss",
  "yyyy-MM-dd",
  "yyyy/MM/dd",
  "dd/MM/yyyy",
  "dd-MM-yyyy",
  "dd.MM.yyyy",
  "MM/dd/yyyy",
  "d/M/yyyy",
  "M/d/yyyy",
  "dd/MM/yy",
  "MMM d, yyyy",
  "d MMM yyyy",
] as const;

/** Intenta interpretar una fecha con varios formatos. Devuelve null si ninguno encaja. */
export function parseImportDate(value: string, referenceDate = new Date()): Date | null {
  const input = value.trim();
  if (!input) return null;

  for (const format of IMPORT_DATE_FORMATS) {
    const date = parse(input, format, referenceDate);
    if (isValid(date) && date.getFullYear() > 1900) {
      return date;
    }
  }

  return null;
}

/**
 * Convierte importes tipo "1,234.56", "1.234,56", "$ -12.50" o "(45.00)" a número.
 * Devuelve NaN si no es un número válido.
 */
export function parseImportAmount(value: string): number {
  let input = value.trim();
  if (!input) return NaN;

  const isNegativeParens = /^\(.*\)$/.test(input);
  input = input.replace(/[()\s]/g, "").replace(/[^\d.,-]/g, "");

  const lastComma = input.lastIndexOf(",");
  const lastDot = input.lastIndexOf(".");

  if (lastComma > lastDot) {
    // Coma decimal: 1.234,56
    input = input.replace(/\./g, "").replace(",", ".");
  } else {
    // Punto decimal: 1,234.56
    input = input.replace(/,/g, "");
  }

  const amount = Number(input);
  if (input === "" || input === "-" || Number.isNaN(amount)) return NaN;

  return isNegativeParens ? -Math.abs(amount) : amount;
}

/** Clave para detectar duplicados: misma cuenta, día, importe y beneficiario. */
export function transactionFingerprint(t: {
  accountId: string;
  date: Date;
  amount: number;
  payee: string;
}) {
  const day = t.date.toISOString().slice(0, 10);
  return `${t.accountId}|${day}|${t.amount}|${t.payee.trim().toLowerCase()}`;
}
