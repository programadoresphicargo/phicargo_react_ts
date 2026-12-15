import type { ComplaintPriority, ComplaintStatus } from '../complaints-models';
import type { UserReadApi } from '@/modules/users-management/models';

interface Customer {
  id: number;
  name: string;
}

export interface ComplaintBaseApi {
  phicargo_company: string;
  responsible: string;
  area: string;
  complaint_type: string;
  complaint_description: string;
  complaint_suggestion: string;
  priority: ComplaintPriority;
  response: string | null;
  response_date: string | null;
  origin: string;
  complaint_date: string;
  customer_id: number | null;
  elaboro_id: number | null;
  reviso_id: number | null;
  autorizo_id: number | null;
  id_folio: number | null;
  requisito: string | null;
}

export interface ComplaintCreateApi extends ComplaintBaseApi {
  customer_id: number | null;
}

export type ComplaintUpdateApi = Partial<ComplaintBaseApi> & {
  status?: ComplaintStatus;
};

export interface ComplaintApi extends ComplaintBaseApi {
  id: number;
  status: ComplaintStatus;
  created_at: string;
  created_by: UserReadApi;
  customer: Customer | null;
}

