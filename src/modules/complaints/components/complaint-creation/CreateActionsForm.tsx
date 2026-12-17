
import type { ComplaintActionCreate } from '../../models';
import { useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { Dialog, DialogContent, DialogTitle } from '@mui/material';
import { Button, Progress } from '@heroui/react';
import { AutocompleteInput, TextInput, TextareaInput } from '@/components/inputs';
import { DatePickerElement } from 'react-hook-form-mui/date-pickers';

interface Props {
  open: boolean;
  onClose: () => void;
  onSubmit: (data: ComplaintActionCreate) => void;
  defaultValues: ComplaintActionCreate;
  isLoading: boolean;
  isDisabled: boolean;
}

export const CreateActionsForm = ({
  open,
  onClose,
  onSubmit,
  defaultValues,
  isLoading,
  isDisabled,
}: Props) => {

  const { control, handleSubmit, reset } = useForm<ComplaintActionCreate>({
    defaultValues,
  });

  useEffect(() => {
    if (open) {
      reset(defaultValues);
    }
  }, [open, defaultValues, reset]);

  return (
    <Dialog
      open={open}
      onClose={onClose}
      fullWidth
      maxWidth="sm"
    >
      <DialogTitle>
        {defaultValues.id ? 'Editar acción' : 'Registrar acción'}
      </DialogTitle>

      <DialogContent className="px-5 py-5 mt-4">

        {isLoading && (
          <Progress isIndeterminate size="sm" className="mb-4" />
        )}

        <div className="space-y-5">

          <AutocompleteInput
            control={control}
            name="type"
            isDisabled
            label="Tipo"
            variant="faded"
            size="sm"
            rules={{ required: 'Obligatorio' }}
            items={[
              { key: 'plan de accion', value: 'Plan de acción' },
              { key: 'accion inmediata', value: 'Acción inmediata' },
            ]}
          />

          <TextareaInput
            control={control}
            name="action_plan"
            label="Acción a realizar"
            size="sm"
            variant="faded"
            rules={{ required: 'Obligatorio' }}
            isDisabled={isDisabled}
          />

          <TextInput
            control={control}
            name="responsible"
            label="Responsable"
            size="sm"
            variant="faded"
            rules={{ required: 'Obligatorio' }}
            isDisabled={isDisabled}
          />

          <DatePickerElement
            control={control}
            name="commitment_date"
            label="Fecha compromiso"
            disabled={isDisabled}
            inputProps={{ size: 'small' }}
            rules={{ required: 'Fecha compromiso requerida' }}
          />

        </div>

      </DialogContent>

      <div className="flex items-center justify-end gap-2 border-t border-default-200 px-5 py-4">

        <Button variant="flat" onPress={onClose}>
          Cancelar
        </Button>

        <Button
          onPress={() => handleSubmit(onSubmit)()}
          isLoading={isLoading}
          color="primary"
          className="font-medium text-white"
          isDisabled={isDisabled || isLoading}
        >
          Registrar acción
        </Button>

      </div>
    </Dialog>
  );
};
