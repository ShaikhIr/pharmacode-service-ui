import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiService } from '@core/http/api.service';
import { SpringPage } from '@core/models/page.model';
import { CompanyCode } from '@core/models/company-code.model';
import { TableQuery, toSpringParams } from '@shared/components/data-table/models/table-query.model';

export interface CreateCompanyCodeRequest {
  code: string;
  name: string;
}

export interface UpdateCompanyCodeRequest {
  code: string;
  name: string;
}

@Injectable({ providedIn: 'root' })
export class CompanyCodesService {
  private readonly api = inject(ApiService);

  list(query: TableQuery): Observable<SpringPage<CompanyCode>> {
    return this.api.get<SpringPage<CompanyCode>>('/company-codes', { params: toSpringParams(query) });
  }

  getById(id: number): Observable<CompanyCode> {
    return this.api.get<CompanyCode>(`/company-codes/${id}`);
  }

  create(request: CreateCompanyCodeRequest): Observable<CompanyCode> {
    return this.api.post<CompanyCode, CreateCompanyCodeRequest>('/company-codes', request);
  }

  update(id: number, request: UpdateCompanyCodeRequest): Observable<CompanyCode> {
    return this.api.put<CompanyCode, UpdateCompanyCodeRequest>(`/company-codes/${id}`, request);
  }

  delete(id: number): Observable<void> {
    return this.api.delete<void>(`/company-codes/${id}`);
  }
}
