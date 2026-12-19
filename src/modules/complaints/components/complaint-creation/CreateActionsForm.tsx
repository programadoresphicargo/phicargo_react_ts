
import type { ComplaintActionCreate } from '../../models';
import { useEffect } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { Dialog, DialogContent, DialogTitle } from '@mui/material';
import { Button, Progress } from '@heroui/react';
import { AutocompleteInput, TextInput, TextareaInput } from '@/components/inputs';
import { DatePickerElement } from 'react-hook-form-mui/date-pickers';
import { Upload, UploadProps } from 'antd';
import ViewerFiles from '@/phicargo/onedrive/ViewerFiles';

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

  const uploadProps: UploadProps = {
    name: "file",
    multiple: true,
    listType: 'picture-card',
    beforeUpload: () => false,
  };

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

          {defaultValues.id && (
            <ViewerFiles id={defaultValues.id} table='x_complaint_actions'></ViewerFiles>
          )}

          <Controller
            control={control}
            name="attachments"
            render={({ field }) => (
              <Upload
                {...uploadProps}
                disabled={isDisabled}
                fileList={field.value ?? []}
                onChange={({ fileList }) => field.onChange(fileList)}
              >
                + Agregar
              </Upload>
            )}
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
          color={defaultValues.id ? 'primary' : 'success'}
          className="font-medium text-white"
          isDisabled={isDisabled || isLoading}
        >
          {defaultValues.id ? 'Guardar cambios' : 'Registrar acción'}
        </Button>

      </div>
    </Dialog>
  );
};
