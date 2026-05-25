import { Injectable } from '@angular/core';
import { saveAs } from 'file-saver';
import { TableColumn } from '../models/table-column.model';

export type ExportFormat = 'csv' | 'xlsx' | 'pdf';

@Injectable({ providedIn: 'root' })
export class TableExportService {
  exportCsv<T>(rows: T[], columns: TableColumn<T>[], filename: string): void {
    const exportable = this.exportableColumns(columns);
    const lines = [
      exportable.map((c) => this.escapeCsv(c.header)).join(','),
      ...rows.map((row) =>
        exportable
          .map((col) => this.escapeCsv(this.cellString(row, col)))
          .join(','),
      ),
    ];
    const blob = new Blob([lines.join('\n')], { type: 'text/csv;charset=utf-8;' });
    saveAs(blob, this.ensureExt(filename, 'csv'));
  }

  /** Lazy-load xlsx so the (~700kB) library only ships when used. */
  async exportXlsx<T>(rows: T[], columns: TableColumn<T>[], filename: string): Promise<void> {
    const xlsx = await import('xlsx');
    const exportable = this.exportableColumns(columns);
    const aoa: unknown[][] = [
      exportable.map((c) => c.header),
      ...rows.map((row) => exportable.map((col) => this.cellValueForExcel(row, col))),
    ];
    const sheet = xlsx.utils.aoa_to_sheet(aoa);
    const book = xlsx.utils.book_new();
    xlsx.utils.book_append_sheet(book, sheet, 'Sheet1');
    const buffer = xlsx.write(book, { type: 'array', bookType: 'xlsx' }) as ArrayBuffer;
    const blob = new Blob([buffer], {
      type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    });
    saveAs(blob, this.ensureExt(filename, 'xlsx'));
  }

  /** Lazy-load jspdf + autotable so the chunk only ships when PDF is requested. */
  async exportPdf<T>(rows: T[], columns: TableColumn<T>[], filename: string): Promise<void> {
    const { jsPDF } = await import('jspdf');
    const autoTable = (await import('jspdf-autotable')).default;
    const exportable = this.exportableColumns(columns);
    const doc = new jsPDF({ orientation: 'landscape' });
    autoTable(doc, {
      head: [exportable.map((c) => c.header)],
      body: rows.map((row) => exportable.map((col) => this.cellString(row, col))),
      styles: { fontSize: 9 },
      headStyles: { fillColor: [29, 78, 216] },
      margin: { top: 16 },
    });
    doc.save(this.ensureExt(filename, 'pdf'));
  }

  private exportableColumns<T>(columns: TableColumn<T>[]): TableColumn<T>[] {
    return columns.filter((c) => c.exportable !== false && !c.hidden);
  }

  private cellString<T>(row: T, col: TableColumn<T>): string {
    const raw = this.read(row, col.field);
    const value = col.formatter ? col.formatter(raw, row) : raw;
    return this.stringify(value);
  }

  private cellValueForExcel<T>(row: T, col: TableColumn<T>): unknown {
    const raw = this.read(row, col.field);
    if (col.formatter) return col.formatter(raw, row);
    if (raw instanceof Date) return raw;
    if (typeof raw === 'number' || typeof raw === 'boolean') return raw;
    return this.stringify(raw);
  }

  private read<T>(row: T, path: string): unknown {
    return path.split('.').reduce<unknown>((acc, key) => {
      if (acc === null || acc === undefined) return acc;
      return (acc as Record<string, unknown>)[key];
    }, row as unknown);
  }

  private stringify(value: unknown): string {
    if (value === null || value === undefined) return '';
    if (value instanceof Date) return value.toISOString();
    if (typeof value === 'object') return JSON.stringify(value);
    return String(value);
  }

  private escapeCsv(value: string): string {
    return /[",\n\r]/.test(value) ? `"${value.replace(/"/g, '""')}"` : value;
  }

  private ensureExt(filename: string, ext: ExportFormat): string {
    const dot = `.${ext}`;
    return filename.toLowerCase().endsWith(dot) ? filename : `${filename}${dot}`;
  }
}
