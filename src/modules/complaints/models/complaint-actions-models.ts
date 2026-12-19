import type { Dayjs } from 'dayjs';
import type { UserRead } from '@/modules/users-management/models';
import { UploadFile } from 'antd';

export interface AttachmentUpload {
  file: File;
  entity_type: 'complaint' | 'x_complaint_actions' | 'causa_raiz';
  entity_id: number;
  client_id: string;
}

export type ComplaintActionStatus =
  | 'pending'
  | 'in_progress'
  | 'completed'
  | 'canceled';

export interface ComplaintActionBase {
  complaint_id?: number | null;
  action_plan: string;
  responsible: string;
  commitment_date: Dayjs;
  type: string;
  id?: number;
  client_id?: string;
}

export interface ComplaintActionForm extends ComplaintActionBase {
  status: ComplaintActionStatus;
  created_at?: Dayjs;
  created_by?: UserRead;
  attachments?: UploadFile[];
}

export interface ComplaintAction extends ComplaintActionBase {
  id: number;
  complaint_id: number;
  status: ComplaintActionStatus;
  createdAt?: Dayjs;
  createdBy?: UserRead;
  attachments?: UploadFile[];
}

export type ComplaintActionCreate = ComplaintActionBase & {
  attachments?: UploadFile[];
};

export type ComplaintActionUpdate = Partial<
  Pick<
    ComplaintAction,
    'status' | 'commitment_date' | 'action_plan' | 'responsible' | 'complaint_id' | 'attachments'
  >
>;

