import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiService } from '@core/http/api.service';
import { SpringPage } from '@core/models/page.model';
import { AuditLog } from '@core/models/audit-log.model';
import { TableQuery, toSpringParams } from '@shared/components/data-table/models/table-query.model';

export interface AuditLogFilters {
  entityType?: string;
  action?: string;
  performedBy?: number;
  from?: string;
  to?: string;
}

@Injectable({ providedIn: 'root' })
export class AuditLogsService {
  private readonly api = inject(ApiService);

  list(query: TableQuery, filters?: AuditLogFilters): Observable<SpringPage<AuditLog>> {
    const params: Record<string, string | number | boolean> = toSpringParams(query);

    if (filters?.entityType) params['entityType'] = filters.entityType;
    if (filters?.action) params['action'] = filters.action;
    if (filters?.performedBy) params['performedBy'] = filters.performedBy;
    if (filters?.from) params['from'] = filters.from;
    if (filters?.to) params['to'] = filters.to;

    return this.api.get<SpringPage<AuditLog>>('/audit-logs', { params });
  }

  getById(id: number): Observable<AuditLog> {
    return this.api.get<AuditLog>(`/audit-logs/${id}`);
  }

  getEntityHistory(entityType: string, entityId: number, query: TableQuery): Observable<SpringPage<AuditLog>> {
    return this.api.get<SpringPage<AuditLog>>(
      `/audit-logs/entity/${entityType}/${entityId}`,
      { params: toSpringParams(query) },
    );
  }
}
