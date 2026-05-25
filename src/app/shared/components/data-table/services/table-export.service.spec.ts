import { TestBed } from '@angular/core/testing';
import { TableExportService } from './table-export.service';
import { TableColumn } from '../models/table-column.model';

interface Row {
  id: number;
  name: string;
  notes?: string;
  active: boolean;
}

describe('TableExportService', () => {
  let service: TableExportService;
  let blob: Blob | null;
  let createdAnchors: HTMLAnchorElement[];

  const COLUMNS: TableColumn<Row>[] = [
    { field: 'id', header: 'ID' },
    { field: 'name', header: 'Name' },
    { field: 'notes', header: 'Notes' },
    { field: 'active', header: 'Active', exportable: false },
  ];

  beforeEach(() => {
    TestBed.configureTestingModule({});
    service = TestBed.inject(TableExportService);
    blob = null;
    createdAnchors = [];

    spyOn(URL, 'createObjectURL').and.callFake((b: Blob) => {
      blob = b;
      return 'blob:mock';
    });
    spyOn(URL, 'revokeObjectURL').and.stub();

    // file-saver builds an <a>, sets `download`, and dispatches a click event.
    // Capture the anchor at creation so we can inspect the download filename
    // without relying on a click intercept (file-saver uses dispatchEvent, not .click()).
    const realCreate = document.createElement.bind(document);
    spyOn(document, 'createElement').and.callFake((tag: string) => {
      const el = realCreate(tag) as HTMLElement;
      if (tag.toLowerCase() === 'a') createdAnchors.push(el as HTMLAnchorElement);
      return el;
    });
    // Stop the synthetic click from triggering an actual download in headless Chrome.
    spyOn(HTMLAnchorElement.prototype, 'dispatchEvent').and.returnValue(true);
  });

  it('exports CSV with headers + rows in column order', async () => {
    const rows: Row[] = [
      { id: 1, name: 'Jane', notes: 'OK', active: true },
      { id: 2, name: 'John', notes: undefined, active: false },
    ];
    service.exportCsv(rows, COLUMNS, 'users');

    const text = await blob?.text();
    expect(text).toContain('ID,Name,Notes');
    expect(text).toContain('1,Jane,OK');
    expect(text).toContain('2,John,');
    expect(text).not.toContain('Active');
    expect(createdAnchors[0].download).toBe('users.csv');
  });

  it('escapes commas, quotes and newlines in CSV cells', async () => {
    const rows: Row[] = [
      { id: 1, name: 'Doe, Jane', notes: 'has "quote"\nand newline', active: true },
    ];
    service.exportCsv(rows, COLUMNS, 'users.csv');

    const text = await blob?.text();
    expect(text).toContain('"Doe, Jane"');
    expect(text).toContain('"has ""quote""\nand newline"');
  });

  it('appends extension only when missing', () => {
    service.exportCsv([], COLUMNS, 'already.csv');
    expect(createdAnchors[0].download).toBe('already.csv');
  });

  it('runs column formatter when provided', async () => {
    const formatted: TableColumn<Row>[] = [
      { field: 'name', header: 'Name', formatter: (_v, row) => `${row.id}-${row.name}` },
    ];
    service.exportCsv([{ id: 7, name: 'Jane', active: true }], formatted, 'x');

    const text = await blob?.text();
    expect(text).toContain('7-Jane');
  });
});
