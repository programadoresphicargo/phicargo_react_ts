import { useMutation, useQueryClient } from '@tanstack/react-query';
import { createVehiculoVisitante } from '../../services/accessServices';
import toast from 'react-hot-toast';

export const useCreateVehiculoVisitante = () => {
 const queryClient = useQueryClient();

 return useMutation({
  mutationFn: createVehiculoVisitante,
  onSuccess: () => {
   toast.success("Registro creado correctamente.");
   queryClient.invalidateQueries({
    queryKey: ['vehiculos_visitantes'],
   });
  },
  onError: (error: any) => {
   toast.error(error.response?.data?.detail || 'Ocurrió un error');
   console.error('Error al crear vehiculo visitante:', error);
  },
 });
};