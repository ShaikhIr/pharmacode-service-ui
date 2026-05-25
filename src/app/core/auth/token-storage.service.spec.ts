import { TestBed } from '@angular/core/testing';
import { TokenStorageService } from './token-storage.service';
import { AuthSession } from '@core/models/auth.model';
import { RoleName } from '@core/models/role.model';

const SESSION: AuthSession = {
  accessToken: 'access-xyz',
  refreshToken: 'refresh-xyz',
  expiresAt: 1_700_000_000_000,
  user: {
    id: 1,
    firstName: 'Jane',
    lastName: 'Doe',
    username: 'jane.doe',
    email: 'jane@x.com',
    enabled: true,
    roles: [{ id: 1, name: RoleName.USER }],
    createdAt: '',
    updatedAt: '',
  },
};

describe('TokenStorageService', () => {
  let service: TokenStorageService;

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({});
    service = TestBed.inject(TokenStorageService);
  });

  it('returns null when no session is persisted', () => {
    expect(service.load()).toBeNull();
    expect(service.accessToken()).toBeNull();
    expect(service.refreshToken()).toBeNull();
  });

  it('round-trips a saved session', () => {
    service.save(SESSION);
    expect(service.load()).toEqual(SESSION);
    expect(service.accessToken()).toBe('access-xyz');
    expect(service.refreshToken()).toBe('refresh-xyz');
  });

  it('clear() removes the persisted session', () => {
    service.save(SESSION);
    service.clear();
    expect(service.load()).toBeNull();
    expect(service.accessToken()).toBeNull();
  });
});
