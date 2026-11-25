/**
 * Escapes a single CSV value and neutralizes OWASP CSV/Spreadsheet Formula Injection
 * (cells starting with =, +, -, @, tab, or carriage return).
 */
export function escapeCsvCell(raw: string | number | null | undefined): string {
  if (raw === null || raw === undefined) return '""';
  let text = String(raw).replace(/\r\n|\r|\n/g, " ");
  if (/^[\s]*[=+\-@|]/.test(text)) {
    text = `'${text}`;
  }
  const escaped = text.replace(/"/g, '""');
  return `"${escaped}"`;
}

export function buildCsvDocument(
  headers: string[],
  rows: Array<Array<string | number | null | undefined>>
): string {
  const headerLine = headers.map(escapeCsvCell).join(",");
  const bodyLines = rows.map((row) => row.map(escapeCsvCell).join(","));
  // Prefix UTF-8 BOM so Microsoft Excel renders Indonesian characters cleanly
  return `\uFEFF${[headerLine, ...bodyLines].join("\r\n")}\r\n`;
}
