import { Injectable, inject } from '@angular/core';
import { AuthSession } from '@core/models/auth.model';
import { StorageService } from '@core/services/storage.service';

const SESSION_KEY = 'session';

@Injectable({ providedIn: 'root' })
export class TokenStorageService {
  private readonly storage = inject(StorageService);

  load(): AuthSession | null {
    return this.storage.read<AuthSession>(SESSION_KEY);
  }

  save(session: AuthSession): void {
    this.storage.write(SESSION_KEY, session);
  }

  clear(): void {
    this.storage.remove(SESSION_KEY);
  }

  accessToken(): string | null {
    return this.load()?.accessToken ?? null;
  }

  refreshToken(): string | null {
    return this.load()?.refreshToken ?? null;
  }
}
