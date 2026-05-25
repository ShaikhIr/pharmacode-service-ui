import { TestBed } from '@angular/core/testing';
import { StorageService } from './storage.service';

describe('StorageService', () => {
  let service: StorageService;

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({});
    service = TestBed.inject(StorageService);
  });

  it('returns null for an unset key', () => {
    expect(service.read('missing')).toBeNull();
  });

  it('round-trips JSON-serializable values', () => {
    service.write('user', { id: 1, name: 'Jane' });
    expect(service.read<{ id: number; name: string }>('user')).toEqual({ id: 1, name: 'Jane' });
  });

  it('removes a single entry without touching the rest', () => {
    service.write('a', 1);
    service.write('b', 2);
    service.remove('a');
    expect(service.read('a')).toBeNull();
    expect(service.read('b')).toBe(2);
  });

  it('clear() only deletes prefixed entries', () => {
    localStorage.setItem('external', 'untouched');
    service.write('mine', 'yes');
    service.clear();
    expect(service.read('mine')).toBeNull();
    expect(localStorage.getItem('external')).toBe('untouched');
  });

  it('returns null when the stored value is corrupt JSON', () => {
    localStorage.setItem('phc:bad', '{not-json');
    expect(service.read('bad')).toBeNull();
  });
});
