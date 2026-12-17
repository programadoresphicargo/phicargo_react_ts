import { useMutation, useQueryClient } from '@tanstack/react-query';
import { ComplaintsService } from '../../services';
import toast from 'react-hot-toast';
import { COMPLAINTS_QUERY_KEY } from '../queries';


export const useUpdateComplaintActionMutation = () => {
  const queryClient = useQueryClient();

  const updateComplaintActionMutation = useMutation({
    mutationFn: ComplaintsService.updateComplaintAction,
    onSuccess: async (_, variables) => {
      await queryClient.invalidateQueries({
        queryKey: [COMPLAINTS_QUERY_KEY, 'complaint', variables.updatedItem.complaint_id],
      });
      toast.success('Queja actualizada correctamente');
    },
    onError: (error) => {
      toast.error(error.message);
    },
  });

  return {
    updateComplaintActionMutation,
  };
};

