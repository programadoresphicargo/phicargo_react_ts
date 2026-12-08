import odooApi from "@/api/odoo-api";
import { Acceso } from "../types/types";

export const getAccesos = async (tipo: string): Promise<Acceso[]> => {
 const { data } = await odooApi.get<Acceso[]>(`/accesos/tipo_acceso/${tipo}`);
 return data;
}