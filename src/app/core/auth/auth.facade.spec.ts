import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { provideHttpClient } from '@angular/common/http';
import { MessageService } from 'primeng/api';
import { AuthFacade } from './auth.facade';
import { TokenStorageService } from './token-storage.service';
import { AuthSession } from '@core/models/auth.model';
import { RoleName } from '@core/models/role.model';
import { provideTranslateStub } from '@testing/translate-stub';

describe('AuthFacade', () => {
  let facade: AuthFacade;
  let storage: TokenStorageService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(),
        provideRouter([]),
        MessageService,
        provideTranslateStub(),
      ],
    });
    storage = TestBed.inject(TokenStorageService);
    storage.clear();
    facade = TestBed.inject(AuthFacade);
  });

  it('starts unauthenticated when no session is persisted', () => {
    expect(facade.isAuthenticated()).toBe(false);
    expect(facade.user()).toBeNull();
    expect(facade.roles()).toEqual([]);
  });

  it('exposes role membership via hasAnyRole', () => {
    const session: AuthSession = {
      accessToken: 'a',
      refreshToken: 'r',
      expiresAt: Date.now() + 60_000,
      user: {
        id: 1,
        firstName: 'Jane',
        lastName: 'Doe',
        username: 'jane',
        email: 'jane@x.com',
        enabled: true,
        roles: [{ id: 1, name: RoleName.ADMIN }],
        createdAt: '',
        updatedAt: '',
      },
    };
    storage.save(session);
    facade['_session'].set(session);

    expect(facade.hasAnyRole([RoleName.ADMIN])).toBe(true);
    expect(facade.hasAnyRole([RoleName.USER])).toBe(false);
    expect(facade.hasAnyRole([])).toBe(true);
  });

  it('derives initials and displayName from user', () => {
    facade['_session'].set({
      accessToken: 'a',
      refreshToken: 'r',
      expiresAt: 0,
      user: {
        id: 1,
        firstName: 'Jane',
        lastName: 'Doe',
        username: 'jane.doe',
        email: 'j@x.com',
        enabled: true,
        roles: [],
        createdAt: '',
        updatedAt: '',
      },
    });
    expect(facade.displayName()).toBe('Jane Doe');
    expect(facade.initials()).toBe('JD');
  });
});
