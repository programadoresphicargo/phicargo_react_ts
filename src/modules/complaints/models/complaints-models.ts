import { ComplaintActionForm } from './complaint-actions-models';
import type { Dayjs } from 'dayjs';
import type { UserRead } from '@/modules/users-management/models';

interface Customer {
  id: number;
  name: string;
}

export type ComplaintStatus = 'open' | 'closed' | 'in_process' | 'resolved';
export type ComplaintPriority = 'low' | 'medium' | 'high';

export interface ComplaintBase {
  phicargo_company: string;
  responsible: string;
  area: string;
  complaint_type: string;
  complaint_description: string;
  complaint_suggestion: string;
  priority: ComplaintPriority;
  response: string | null;
  response_date: Dayjs | null;
  origin: string;
  complaint_date: Dayjs;
  customer_id: number | null;
  elaboro_id: number | null;
  reviso_id: number | null;
  autorizo_id: number | null;
  id_folio: number | null;
  requisito: string | null;
}

export type ComplaintUpdate = Partial<ComplaintBase> & {
  actions?: ComplaintActionForm[];
  status?: ComplaintStatus;
};

export interface IshikawaCause {
  category: string;
  description: string;
}

export interface IshikawaForm {
  problem_effect: string;
  causes: IshikawaCause[];
}

export interface CausaRaizPorque {
  descripcion: string;
}

export interface CausaRaizForm {
  descripcion: string;
  porques: CausaRaizPorque[];
}

export interface ComplaintForm extends ComplaintBase {
  actions?: ComplaintActionForm[];
  status?: ComplaintStatus;
  ishikawa?: IshikawaForm | null;
  causa_raiz: CausaRaizForm;
}

export interface Complaint extends ComplaintBase {
  id: number;
  status: ComplaintStatus;
  createdAt: Dayjs;
  createdBy: UserRead;
  customer: Customer | null;
}

