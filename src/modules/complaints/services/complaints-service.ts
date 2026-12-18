import type {
  Complaint,
  ComplaintAction,
  ComplaintActionUpdate,
  ComplaintForm,
  ComplaintUpdate,
} from '../models';

import { AxiosError } from 'axios';
import type { UpdatableItem } from '@/types';
import odooApi from '@/api/odoo-api';


export class ComplaintsService {
  static async getComplaints(): Promise<Complaint[]> {
    try {
      const response = await odooApi.get('/complaints');
      return response.data;
    } catch (error) {
      console.error(error);
      if (error instanceof AxiosError) {
        throw new Error(
          error.response?.data.detail || 'Error al obtener las quejas',
        );
      }
      throw new Error('Error al obtener las quejas');
    }
  }

  static async createComplaint(complaint: ComplaintForm): Promise<Complaint> {
    try {
      const response = await odooApi.post('/complaints', complaint);
      return response.data;
    } catch (error) {
      console.error(error);
      if (error instanceof AxiosError) {
        throw new Error(
          error.response?.data.detail || 'Error al crear la queja',
        );
      }
      throw new Error('Error al crear la queja');
    }
  }

  static async updateComplaint({
    id,
    updatedItem,
  }: UpdatableItem<ComplaintUpdate>): Promise<Complaint> {
    try {
      const formData = new FormData();
      formData.append('data', JSON.stringify(updatedItem));
      const response = await odooApi.patch(
        `/complaints/${id}`,
        formData,
      );
      return response.data;
    } catch (error) {
      console.error(error);
      if (error instanceof AxiosError) {
        throw new Error(
          error.response?.data.detail || 'Error al actualizar la queja',
        );
      }
      throw new Error('Error al actualizar la queja');
    }
  }

  static async getComplaint(
    complaintId: number,
  ): Promise<Complaint> {
    try {
      const response = await odooApi.get(
        `/complaints/${complaintId}`,
      );
      return response.data;
    } catch (error) {
      console.error(error);
      if (error instanceof AxiosError) {
        throw new Error(
          error.response?.data.detail ||
          'Error al obtener las acciones de la queja',
        );
      }
      throw new Error('Error al obtener las acciones de la queja');
    }
  }

  static async getComplaintActions(
  ): Promise<ComplaintAction[]> {
    try {
      const response = await odooApi.get(
        `/complaints/actions/`,
      );
      return response.data;
    } catch (error) {
      console.error(error);
      if (error instanceof AxiosError) {
        throw new Error(
          error.response?.data.detail ||
          'Error al obtener las acciones',
        );
      }
      throw new Error('Error al obtener las acciones');
    }
  }

  static async updateComplaintAction({
    id,
    updatedItem,
  }: UpdatableItem<ComplaintActionUpdate>): Promise<ComplaintAction> {
    try {
      const response = await odooApi.patch(
        `/complaints/actions/${id}`,
        updatedItem,
      );
      return response.data;
    } catch (error) {
      console.error(error);
      if (error instanceof AxiosError) {
        throw new Error(
          error.response?.data.detail ||
          'Error al actualizar la acción de la queja',
        );
      }
      throw new Error('Error al actualizar la acción de la queja');
    }
  }
}

