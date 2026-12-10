import odooApi from "@/api/odoo-api";
import { Maniobra } from "../types/type";

type Params = {
 estado: string;
 fecha_inicio?: string;
 fecha_fin?: string;
};

export const ESTADOS_CON_FECHA = [
 "borrador",
 "finalizada",
 "cancelada",
];

export const getManiobras = async (
 dateStart: string | undefined,
 dateEnd: string | undefined,
 estado: string
): Promise<Maniobra[]> => {

 const params: Params = { estado };

 if (ESTADOS_CON_FECHA.includes(estado) && dateStart && dateEnd) {
  params.fecha_inicio = dateStart;
  params.fecha_fin = dateEnd;
 }

 const { data } = await odooApi.get<Maniobra[]>(
  "/maniobras/estado/",
  { params }
 );

 return data;
};