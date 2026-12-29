import { useMutation, useQueryClient } from '@tanstack/react-query';
import { createVisitante } from '../../services/accessServices';

export const useCreateVisitante = () => {
 const queryClient = useQueryClient();

 return useMutation({
  mutationFn: createVisitante,
  onSuccess: (_, variables) => {
   queryClient.invalidateQueries({
    queryKey: ['visitantes', variables.id_empresa],
   });
  },
  onError: (error) => {
   console.error('Error al crear visitante:', error);
  },
 });
};