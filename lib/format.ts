const TIME_ZONE = "America/Sao_Paulo";
const SAO_PAULO_OFFSET = "-03:00";
const EMPTY = "—";

export const MINUS_SIGN = "−";

const dateFormatter = new Intl.DateTimeFormat("pt-BR", {
  day: "2-digit",
  month: "2-digit",
  year: "numeric",
  timeZone: TIME_ZONE,
});

const timeFormatter = new Intl.DateTimeFormat("pt-BR", {
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
  timeZone: TIME_ZONE,
});

const decimalFormatters = new Map<number, Intl.NumberFormat>();

function decimalFormatter(fractionDigits: number): Intl.NumberFormat {
  let formatter = decimalFormatters.get(fractionDigits);
  if (!formatter) {
    formatter = new Intl.NumberFormat("pt-BR", {
      minimumFractionDigits: fractionDigits,
      maximumFractionDigits: fractionDigits,
      useGrouping: false,
      signDisplay: "negative",
    });
    decimalFormatters.set(fractionDigits, formatter);
  }
  return formatter;
}

export function formatDecimal(value: number, fractionDigits = 1): string {
  return decimalFormatter(fractionDigits).format(value).replace("-", MINUS_SIGN);
}

export function formatWithUnit(value: number, unit: string, fractionDigits = 1): string {
  return `${formatDecimal(value, fractionDigits)} ${unit}`;
}

type DateInput = Date | string | null | undefined;

function toDate(value: DateInput): Date | null {
  if (value === null || value === undefined || value === "") return null;
  if (value instanceof Date) return Number.isNaN(value.getTime()) ? null : value;
  let text = value.trim();
  if (/^\d{4}-\d{2}-\d{2}$/.test(text)) text = `${text}T12:00:00${SAO_PAULO_OFFSET}`;
  else if (/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(:\d{2}(\.\d+)?)?$/.test(text)) text = `${text}${SAO_PAULO_OFFSET}`;
  const date = new Date(text);
  return Number.isNaN(date.getTime()) ? null : date;
}

export function formatDate(value: DateInput): string {
  const date = toDate(value);
  return date ? dateFormatter.format(date) : EMPTY;
}

export function formatTime(value: DateInput): string {
  const date = toDate(value);
  return date ? timeFormatter.format(date) : EMPTY;
}

function cpfDigits(cpf: string | null | undefined): string | null {
  const digits = (cpf ?? "").replace(/\D/g, "");
  return digits.length === 11 ? digits : null;
}

export function isValidCPF(cpf: string | null | undefined): boolean {
  const d = cpfDigits(cpf);
  if (!d || /^(\d)\1{10}$/.test(d)) return false;
  const check = (length: number) => {
    let sum = 0;
    for (let i = 0; i < length; i++) sum += Number(d[i]) * (length + 1 - i);
    const rest = (sum * 10) % 11;
    return rest === 10 ? 0 : rest;
  };
  return check(9) === Number(d[9]) && check(10) === Number(d[10]);
}

export function formatCPF(cpf: string | null | undefined): string {
  const d = cpfDigits(cpf);
  if (!d) return EMPTY;
  return `${d.slice(0, 3)}.${d.slice(3, 6)}.${d.slice(6, 9)}-${d.slice(9)}`;
}

export function maskCPF(cpf: string | null | undefined): string {
  const d = cpfDigits(cpf);
  if (!d) return EMPTY;
  return `***.${d.slice(3, 6)}.${d.slice(6, 9)}-**`;
}
