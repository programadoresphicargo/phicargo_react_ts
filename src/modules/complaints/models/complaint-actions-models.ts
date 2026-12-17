import type { Dayjs } from 'dayjs';
import type { UserRead } from '@/modules/users-management/models';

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
}

export interface ComplaintActionForm extends ComplaintActionBase {
  status: ComplaintActionStatus;
  created_at?: Dayjs;
  created_by?: UserRead;
}

export interface ComplaintAction extends ComplaintActionBase {
  id: number;
  complaint_id: number;
  status: ComplaintActionStatus;
  createdAt?: Dayjs;
  createdBy?: UserRead;
}

export type ComplaintActionCreate = ComplaintActionBase;

export type ComplaintActionUpdate = Partial<
  Pick<
    ComplaintAction,
    'status' | 'commitment_date' | 'action_plan' | 'responsible' | 'complaint_id'
  >
>;

