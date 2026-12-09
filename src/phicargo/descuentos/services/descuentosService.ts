import odooApi from "@/api/odoo-api";
import { Descuento } from "../type/descuento.types";

export const getDescuentos = async (): Promise<Descuento[]> => {
 const { data } = await odooApi.get<Descuento[]>('/descuentos/');
 return data;
}