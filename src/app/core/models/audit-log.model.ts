export interface AuditLogUserRef {
  id: number;
  username: string;
}

export interface AuditLog {
  id: number;
  entityType: string;
  entityId: number;
  action: string;
  performedBy: AuditLogUserRef;
  performedAt: string;
  oldValues: string | null;
  newValues: string | null;
  remarks: string | null;
  ipAddress: string | null;
}
