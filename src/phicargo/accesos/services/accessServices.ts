import odooApi from "@/api/odoo-api";
import { Acceso, EmpresaVisitante, EmpresaVisitanteCreate, VehiculoVisitante, VehiculoVisitanteCreate, Visitante, VisitanteCreate } from "../types/types";

export const getAccesos = async (tipo: string): Promise<Acceso[]> => {
 const { data } = await odooApi.get<Acceso[]>(`/accesos/tipo_acceso/${tipo}`);
 return data;
}

export const getEmpresasVisitantes = async (): Promise<EmpresaVisitante[]> => {
 const { data } = await odooApi.get<EmpresaVisitante[]>(`/empresas_visitantes/`);
 return data;
}

export const createEmpresaVisitante = async (data: EmpresaVisitanteCreate) => {
 const response = await odooApi.post('/empresas_visitantes/', data);
 return response.data;
};

export const getVisitantes = async (id_empresa: number): Promise<Visitante[]> => {
 const { data } = await odooApi.get<Visitante[]>(`/visitantes/empresas/${id_empresa}`);
 return data;
}

export const createVisitante = async (data: VisitanteCreate) => {
 const response = await odooApi.post(`/visitantes/`, data);
 return response.data;
}

export const getVehiculosVisitantes = async (): Promise<VehiculoVisitante[]> => {
 const { data } = await odooApi.get<VehiculoVisitante[]>(`/vehiculos_visitantes/`);
 return data;
}

export const createVehiculoVisitante = async (data: VehiculoVisitanteCreate) => {
 const response = await odooApi.post(`/vehiculos_visitantes/`, data);
 return response.data;
}

export const updateVehiculoVisitante = async (data: VehiculoVisitanteCreate) => {
 const response = await odooApi.patch(`/vehiculos_visitantes/`, data);
 return response.data;
}