import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiService } from '@core/http/api.service';
import { SpringPage } from '@core/models/page.model';
import { Material } from '@core/models/material.model';
import { TableQuery, toSpringParams } from '@shared/components/data-table/models/table-query.model';

export interface CreateMaterialRequest {
  materialCode: string;
  materialGroup: string;
  description: string;
  plantId: number;
  decommissioned?: boolean;
}

export interface UpdateMaterialRequest {
  materialCode: string;
  materialGroup: string;
  description: string;
  plantId: number;
  decommissioned?: boolean;
}

@Injectable({ providedIn: 'root' })
export class MaterialsService {
  private readonly api = inject(ApiService);

  list(query: TableQuery): Observable<SpringPage<Material>> {
    return this.api.get<SpringPage<Material>>('/materials', { params: toSpringParams(query) });
  }

  getById(id: number): Observable<Material> {
    return this.api.get<Material>(`/materials/${id}`);
  }

  create(request: CreateMaterialRequest): Observable<Material> {
    return this.api.post<Material, CreateMaterialRequest>('/materials', request);
  }

  update(id: number, request: UpdateMaterialRequest): Observable<Material> {
    return this.api.put<Material, UpdateMaterialRequest>(`/materials/${id}`, request);
  }

  delete(id: number): Observable<void> {
    return this.api.delete<void>(`/materials/${id}`);
  }
}
