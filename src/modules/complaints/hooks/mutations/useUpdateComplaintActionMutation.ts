import { useMutation } from '@tanstack/react-query';
import { ComplaintsService } from '../../services';
import toast from 'react-hot-toast';

export const useUpdateComplaintActionMutation = () => {

  const updateComplaintActionMutation = useMutation({
    mutationFn: ComplaintsService.updateComplaintAction,
    onSuccess: () => {
      ComplaintsService.getComplaint,
      toast.success('Acción actualizada correctamente');
    },
    onError: (error) => {
      toast.error(error.message);
    },
  });

  return {
    updateComplaintActionMutation,
  };
};

