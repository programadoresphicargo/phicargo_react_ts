import odooApi from '@/api/odoo-api';
import { useQuery } from '@tanstack/react-query';

export const useGetSolicitud = <SolicitudEquipo>(
 endpoint: string,
 queryKey: string,
 enabled: boolean = true
) => {
 return useQuery<SolicitudEquipo>({
  queryKey: [queryKey],
  queryFn: async () => {
   const response = await odooApi.get<SolicitudEquipo>(endpoint);
   return response.data;
  },
  enabled,
 });
};