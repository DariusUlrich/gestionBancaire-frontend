// src/app/shared/models/audit-log.model.ts
export interface AuditLog {
  id: string;
  user: string;
  action: string;
  target: string;
  ip: string;
  date: string;
  severity: 'LOW' | 'MEDIUM' | 'HIGH';
}
