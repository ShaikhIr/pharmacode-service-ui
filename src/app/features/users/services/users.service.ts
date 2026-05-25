import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiService } from '@core/http/api.service';
import { SpringPage } from '@core/models/page.model';
import { RoleName } from '@core/models/role.model';
import { User } from '@core/models/user.model';
import { TableQuery, toSpringParams } from '@shared/components/data-table/models/table-query.model';

export interface CreateUserRequest {
  firstName: string;
  lastName: string;
  username: string;
  email: string;
  password: string;
}

@Injectable({ providedIn: 'root' })
export class UsersService {
  private readonly api = inject(ApiService);

  list(query: TableQuery): Observable<SpringPage<User>> {
    return this.api.get<SpringPage<User>>('/users', { params: toSpringParams(query) });
  }

  getById(id: number): Observable<User> {
    return this.api.get<User>(`/users/${id}`);
  }

  create(request: CreateUserRequest): Observable<User> {
    return this.api.post<User, CreateUserRequest>('/users', request);
  }

  assignRoles(id: number, roles: RoleName[]): Observable<User> {
    return this.api.put<User, { roles: RoleName[] }>(`/users/${id}/roles`, { roles });
  }
}
