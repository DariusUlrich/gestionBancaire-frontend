// src/app/shared/models/notification.model.ts
export interface Notification {
  id: string;
  title: string;
  message: string;
  type: 'SUCCESS' | 'WARNING' | 'ERROR' | 'INFO';
  read: boolean;
  date: string;
  actionUrl?: string;
}
