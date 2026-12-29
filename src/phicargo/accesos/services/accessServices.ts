import odooApi from "@/api/odoo-api";
import { Acceso, EmpresaVisitante, EmpresaVisitanteCreate } from "../types/types";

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