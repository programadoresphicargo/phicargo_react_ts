import { useMutation, useQueryClient } from '@tanstack/react-query';
import { updateVehiculoVisitante } from '../../services/accessServices';
import toast from 'react-hot-toast';

export const useUpdateVehiculoVisitante = () => {
 const queryClient = useQueryClient();

 return useMutation({
  mutationFn: updateVehiculoVisitante,
  onSuccess: (response) => {
   toast.success(response.data.message);
   queryClient.invalidateQueries({
    queryKey: ['vehiculos_visitantes'],
   });
  },
  onError: (error: any) => {
   toast.error(error.response?.data?.detail || 'Ocurrió un error');
   console.error('Error al actualizar vehiculo visitante:', error);
  },
 });
};