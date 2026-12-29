import { useMutation, useQueryClient } from '@tanstack/react-query';
import { createEmpresaVisitante } from '../../services/accessServices';

export const useCreateEmpresaVisitante = () => {
 const queryClient = useQueryClient();

 return useMutation({
  mutationFn: createEmpresaVisitante,
  onSuccess: () => {
   queryClient.invalidateQueries({
    queryKey: ['empresas_visitantes'],
   });
  },
  onError: (error) => {
   console.error('Error al crear empresa visitante:', error);
  },
 });
};