import odooApi from '@/api/odoo-api';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { ReservasUnidad } from '../types/type';

interface Params {
 id: number;
 data: ReservasUnidad;
}

export const useDevolverReserva = () => {
 const queryClient = useQueryClient();

 return useMutation({
  mutationFn: async ({ id, data }: Params) => {
   const response = await odooApi.patch(
    `/tms_travel/solicitudes_equipo/devolver/reserva/${id}`,
    {
     reservas: [data],
    }
   );

   return response.data;
  },
  onSuccess: (_, variables) => {
   queryClient.invalidateQueries({
    queryKey: [`solicitud-${variables.id}`],
   });
  },
 });
};