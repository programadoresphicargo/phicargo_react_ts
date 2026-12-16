import type {
  Complaint,
} from '../models/complaints-models';
import type {
  ComplaintApi,
} from '../models/api';
import { UserAdapter } from '@/modules/users-management/adapters';
import dayjs from 'dayjs';

export class ComplaintsAdapter {
  static toComplaint(data: ComplaintApi): Complaint {
    return {
      id: data.id,
      status: data.status,
      complaint_date: dayjs(data.complaint_date),
      createdBy: UserAdapter.userReadToLocal(data.created_by),
      customer: data.customer,
      phicargo_company: data.phicargo_company,
      responsible: data.responsible,
      area: data.area,
      complaint_type: data.complaint_type,
      complaint_description: data.complaint_description,
      complaint_suggestion: data.complaint_suggestion,
      priority: data.priority,
      response: data.response,
      response_date: data.response_date ? dayjs(data.response_date) : null,
      origin: data.origin,
      createdAt: dayjs(data.created_at),
      customer_id: data.customer_id,
      elaboro_id: data.elaboro_id,
      reviso_id: data.reviso_id,
      autorizo_id: data.autorizo_id,
      id_folio: data.id_folio,
      requisito: data.requisito
    };
  }
}

