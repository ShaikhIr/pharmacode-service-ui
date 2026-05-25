import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiService } from '@core/http/api.service';
import { SpringPage } from '@core/models/page.model';
import { PharmaCodeAllocation } from '@core/models/pharma-code.model';
import { TableQuery, toSpringParams } from '@shared/components/data-table/models/table-query.model';

export interface AllocateSequentialRequest {
  digitOptionId: number;
  materialId: number | null;
  productName: string;
  sapMaterialCode: string;
  block: boolean;
  remarks: string | null;
}

export interface AllocateCustomRequest {
  digitOptionId: number;
  pharmaCode: number;
  materialId: number | null;
  productName: string;
  sapMaterialCode: string;
  block: boolean;
  remarks: string | null;
}

export interface PharmaCodeActionRequest {
  remarks: string | null;
}

export interface UnallocateByCodeRequest {
  digitOptionId: number;
  pharmaCode: number;
  remarks: string | null;
}

export interface AllocateFromAvailableRequest {
  digitOptionId: number;
  pharmaCode: number;
  materialId: number | null;
  productName: string;
  sapMaterialCode: string;
  block: boolean;
  remarks: string | null;
}

@Injectable({ providedIn: 'root' })
export class PharmaCodesService {
  private readonly api = inject(ApiService);

  list(query: TableQuery): Observable<SpringPage<PharmaCodeAllocation>> {
    return this.api.get<SpringPage<PharmaCodeAllocation>>('/pharma-codes', { params: toSpringParams(query) });
  }

  getById(id: number): Observable<PharmaCodeAllocation> {
    return this.api.get<PharmaCodeAllocation>(`/pharma-codes/${id}`);
  }

  allocateSequential(request: AllocateSequentialRequest): Observable<PharmaCodeAllocation> {
    return this.api.post<PharmaCodeAllocation, AllocateSequentialRequest>('/pharma-codes/allocate/sequential', request);
  }

  allocateCustom(request: AllocateCustomRequest): Observable<PharmaCodeAllocation> {
    return this.api.post<PharmaCodeAllocation, AllocateCustomRequest>('/pharma-codes/allocate/custom', request);
  }

  unallocate(id: number, request: PharmaCodeActionRequest): Observable<PharmaCodeAllocation> {
    return this.api.post<PharmaCodeAllocation, PharmaCodeActionRequest>(`/pharma-codes/${id}/unallocate`, request);
  }

  unallocateByCode(request: UnallocateByCodeRequest): Observable<PharmaCodeAllocation> {
    return this.api.post<PharmaCodeAllocation, UnallocateByCodeRequest>('/pharma-codes/unallocate-by-code', request);
  }

  allocateFromAvailable(request: AllocateFromAvailableRequest): Observable<PharmaCodeAllocation> {
    return this.api.post<PharmaCodeAllocation, AllocateFromAvailableRequest>('/pharma-codes/allocate/from-available', request);
  }

  block(id: number, request: PharmaCodeActionRequest): Observable<PharmaCodeAllocation> {
    return this.api.post<PharmaCodeAllocation, PharmaCodeActionRequest>(`/pharma-codes/${id}/block`, request);
  }

  unblock(id: number, request: PharmaCodeActionRequest): Observable<PharmaCodeAllocation> {
    return this.api.post<PharmaCodeAllocation, PharmaCodeActionRequest>(`/pharma-codes/${id}/unblock`, request);
  }

  approve(id: number, request: PharmaCodeActionRequest): Observable<PharmaCodeAllocation> {
    return this.api.post<PharmaCodeAllocation, PharmaCodeActionRequest>(`/pharma-codes/${id}/approve`, request);
  }

  reject(id: number, request: PharmaCodeActionRequest): Observable<PharmaCodeAllocation> {
    return this.api.post<PharmaCodeAllocation, PharmaCodeActionRequest>(`/pharma-codes/${id}/reject`, request);
  }
}
