import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiService } from '@core/http/api.service';
import { SpringPage } from '@core/models/page.model';
import { PharmaCodeGroup } from '@core/models/pharma-code.model';
import { TableQuery, toSpringParams } from '@shared/components/data-table/models/table-query.model';

export interface CreatePharmaCodeGroupRequest {
  name: string;
  displayName: string;
}

export interface UpdatePharmaCodeGroupRequest {
  name: string;
  displayName: string;
}

@Injectable({ providedIn: 'root' })
export class PharmaCodeGroupsService {
  private readonly api = inject(ApiService);

  list(query: TableQuery): Observable<SpringPage<PharmaCodeGroup>> {
    return this.api.get<SpringPage<PharmaCodeGroup>>('/pharma-code-groups', { params: toSpringParams(query) });
  }

  create(request: CreatePharmaCodeGroupRequest): Observable<PharmaCodeGroup> {
    return this.api.post<PharmaCodeGroup, CreatePharmaCodeGroupRequest>('/pharma-code-groups', request);
  }

  update(id: number, request: UpdatePharmaCodeGroupRequest): Observable<PharmaCodeGroup> {
    return this.api.put<PharmaCodeGroup, UpdatePharmaCodeGroupRequest>(`/pharma-code-groups/${id}`, request);
  }

  delete(id: number): Observable<void> {
    return this.api.delete<void>(`/pharma-code-groups/${id}`);
  }
}
