import odooApi from "@/api/odoo-api"
import { useQuery } from "@tanstack/react-query"
import { Asignaciones } from "../types/asignaciones";


export const useAsignaciones = () => {
 return useQuery({
  queryKey: ['contactos'],
  queryFn: async () => {
   const response = await odooApi.get<Asignaciones[]>(
    '/inventarioti/asignaciones/tipo/celular'
   );

   return response.data.filter(
    item => ![1, 12, 13, 14].includes(item.id_departamento)
   );
  },
  staleTime: 0,
  gcTime: 0,
 });
}