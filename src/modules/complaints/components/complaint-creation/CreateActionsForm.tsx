import type { ComplaintActionCreate } from '../../models';
import {
  Control, Path, useWatch,
} from 'react-hook-form';
import { Dialog, DialogContent, DialogTitle } from '@mui/material';
import { Button, Progress } from '@heroui/react';
import { AutocompleteInput, TextInput, TextareaInput } from '@/components/inputs';
import { DatePickerElement } from 'react-hook-form-mui/date-pickers';
import { useUpdateComplaintActionMutation } from '../../hooks/mutations/useUpdateComplaintActionMutation';


interface Props<T extends ComplaintActionCreate> {
  open: boolean;
  onClose: () => void;
  onClick: () => void;
  isLoading: boolean;
  control: Control<T, any>;
  getValues: () => T;
  isDisabled: boolean;
}

export const CreateActionsForm = <T extends ComplaintActionCreate>({
  open,
  onClose,
  onClick,
  isLoading,
  control,
  getValues,
  isDisabled
}: Props<T>) => {

  const id = useWatch({
    control,
    name: `id` as Path<T>,
  }) as number;

  const {
    updateComplaintActionMutation: { mutate, isPending },
  } = useUpdateComplaintActionMutation();

  const onUpdate = () => {
    const data = getValues();
    mutate(
      {
        id,
        updatedItem: data,
      },
      {
        onSuccess: () => {
          onClose();
        },
        onError: (error) => {
          console.error(error);
        },
      }
    );
  };

  return (
    <>
      <Dialog
        open={open}
        onClose={onClose}
        fullWidth
        maxWidth="sm"
      >
        <DialogTitle className="border-b border-default-200 px-5 py-4" sx={{ fontFamily: 'Inter' }}>
          <div className="flex items-center gap-3">

            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-primary-50 text-primary">
              <i className="bi bi-clipboard-check text-xl"></i>
            </div>

            <div>
              <h3 className="text-base font-semibold text-foreground">
                {id ? "Editar acción" : "Registrar acción"}
              </h3>

              <p className="text-xs text-default-500">
                Gestión de calidad y seguimiento
              </p>
            </div>

          </div>
        </DialogTitle>

        <DialogContent className="px-5 py-5 mt-4">

          {(isPending || isLoading) && (
            <Progress
              isIndeterminate
              size="sm"
              color={isPending ? "success" : "primary"}
              className="mb-4"
            />
          )}

          <div className="space-y-5">

            {/* Información general */}
            <section className="space-y-4">

              <div>
                <h4 className="text-sm font-semibold text-foreground">
                  Información de la acción
                </h4>

                <p className="text-xs text-default-500 mt-1">
                  Define la actividad, el responsable y el plazo de ejecución.
                </p>
              </div>

              <AutocompleteInput
                control={control}
                name={`type` as Path<T>}
                isDisabled
                label="Tipo"
                variant="faded"
                size="sm"
                rules={{ required: "Obligatorio" }}
                items={[
                  { key: 'plan de accion', value: 'Plan de acción' },
                  { key: 'accion inmediata', value: 'Acción inmediata' },
                ]}
              />

              <TextareaInput
                control={control}
                name={`actionPlan` as Path<T>}
                label="Acción a realizar"
                size="sm"
                variant="faded"
                rules={{ required: "Obligatorio" }}
                isDisabled={isDisabled}
              />

              <TextInput
                control={control}
                name={`responsible` as Path<T>}
                label="Responsable"
                size="sm"
                variant="faded"
                rules={{ required: "Obligatorio" }}
                isDisabled={isDisabled}
              />

              <DatePickerElement
                control={control}
                name={`commitmentDate` as Path<T>}
                label="Fecha compromiso"
                disabled={isDisabled}
                inputProps={{
                  size: 'small',
                }}
                required
                rules={{ required: 'Fecha compromiso requerida' }}
              />

            </section>

          </div>

        </DialogContent>

        {/* Acciones */}
        <div className="flex items-center justify-end gap-2 border-t border-default-200 px-5 py-4">

          <Button
            variant="flat"
            color="default"
            radius="lg"
            onPress={onClose}
          >
            Cancelar
          </Button>

          <Button
            onPress={id ? () => onUpdate() : onClick}
            isLoading={isLoading || isPending}
            radius="lg"
            color={id ? "success" : "primary"}
            className="font-medium text-white"
            isDisabled={isDisabled || isLoading || isPending}
          >
            <i className="bi bi-check2-circle"></i>
            {id ? "Guardar cambios" : "Registrar acción"}
          </Button>

        </div>

      </Dialog>
    </>
  );
};

