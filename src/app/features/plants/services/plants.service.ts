import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiService } from '@core/http/api.service';
import { SpringPage } from '@core/models/page.model';
import { Plant } from '@core/models/plant.model';
import { TableQuery, toSpringParams } from '@shared/components/data-table/models/table-query.model';

export interface CreatePlantRequest {
  code: string;
  name: string;
  companyCodeId?: number | null;
}

export interface UpdatePlantRequest {
  code: string;
  name: string;
  companyCodeId?: number | null;
}

@Injectable({ providedIn: 'root' })
export class PlantsService {
  private readonly api = inject(ApiService);

  list(query: TableQuery): Observable<SpringPage<Plant>> {
    return this.api.get<SpringPage<Plant>>('/plants', { params: toSpringParams(query) });
  }

  getById(id: number): Observable<Plant> {
    return this.api.get<Plant>(`/plants/${id}`);
  }

  create(request: CreatePlantRequest): Observable<Plant> {
    return this.api.post<Plant, CreatePlantRequest>('/plants', request);
  }

  update(id: number, request: UpdatePlantRequest): Observable<Plant> {
    return this.api.put<Plant, UpdatePlantRequest>(`/plants/${id}`, request);
  }

  delete(id: number): Observable<void> {
    return this.api.delete<void>(`/plants/${id}`);
  }
}
