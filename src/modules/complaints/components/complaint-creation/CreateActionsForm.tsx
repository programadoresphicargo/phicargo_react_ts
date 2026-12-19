
import type { ComplaintActionCreate } from '../../models';
import { useEffect } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { Dialog, DialogContent, DialogTitle } from '@mui/material';
import { Button, Progress } from '@heroui/react';
import {
  AutocompleteInput,
  TextInput,
  TextareaInput
} from '@/components/inputs';
import { DatePickerElement } from 'react-hook-form-mui/date-pickers';
import { Upload, UploadProps } from 'antd';
import {
  ClipboardCheck,
  Zap,
  CalendarDays,
  UserRound,
  FileUp,
  Paperclip,
  X,
} from 'lucide-react';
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

  const isEditing = Boolean(defaultValues.id);
  const isActionPlan = defaultValues.type === 'plan de accion';

  const uploadProps: UploadProps = {
    name: 'file',
    multiple: true,
    listType: 'picture',
    beforeUpload: () => false,
    showUploadList: {
      showPreviewIcon: true,
      showRemoveIcon: true,
      showDownloadIcon: false,
    },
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
      PaperProps={{
        className: '!rounded-2xl !shadow-2xl',
      }}
    >
      {/* Encabezado */}
      <DialogTitle className="!border-b !border-default-200 !px-6 !py-5" sx={{ fontFamily: "Inter" }}>
        <div className="flex items-center gap-3">
          <div className={`flex size-11 shrink-0 items-center justify-center rounded-xl ${isActionPlan
            ? 'bg-primary-50 text-primary'
            : 'bg-warning-50 text-warning-600'
            }`}>
            {isActionPlan
              ? <ClipboardCheck size={21} />
              : <Zap size={21} />
            }
          </div>

          <div className="min-w-0 flex-1">
            <h2 className="text-base font-semibold text-default-900">
              {isEditing ? 'Editar acción' : 'Registrar acción'}
            </h2>

            <p className="mt-0.5 text-xs font-normal text-default-500">
              {isActionPlan
                ? 'Define las actividades correctivas y su seguimiento.'
                : 'Registra las medidas de atención inmediata.'}
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="flex size-9 shrink-0 items-center justify-center rounded-lg text-default-400 transition-colors hover:bg-default-100 hover:text-default-700"
          >
            <X size={19} />
          </button>
        </div>
      </DialogTitle>

      <DialogContent className="!px-6 !py-6">

        {isLoading && (
          <Progress
            isIndeterminate
            size="sm"
            aria-label="Procesando acción"
            className="mb-5"
          />
        )}

        <div className="space-y-6">

          {/* Información general */}
          <section className="space-y-4">

            <div className="flex items-center gap-2">
              <div className="flex size-7 items-center justify-center rounded-lg bg-default-100 text-default-600">
                <ClipboardCheck size={15} />
              </div>

              <h3 className="text-xs font-semibold uppercase tracking-wider text-default-600">
                Información de la acción
              </h3>
            </div>

            <div className="space-y-4 rounded-xl border border-default-200 bg-default-50/50 p-4">

              <AutocompleteInput
                control={control}
                name="type"
                isDisabled
                label="Tipo de acción"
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
                placeholder="Describe detalladamente la actividad que se llevará a cabo..."
                size="sm"
                variant="faded"
                rules={{ required: 'Obligatorio' }}
                isDisabled={isDisabled}
              />

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">

                <div className="space-y-1.5">
                  <div className="flex items-center gap-1.5 text-xs font-medium text-default-600">
                    <UserRound size={14} />
                    Responsable
                  </div>

                  <TextInput
                    control={control}
                    name="responsible"
                    label="Nombre del responsable"
                    size="sm"
                    variant="faded"
                    rules={{ required: 'Obligatorio' }}
                    isDisabled={isDisabled}
                  />
                </div>

                <div className="space-y-1.5">
                  <div className="flex items-center gap-1.5 text-xs font-medium text-default-600">
                    <CalendarDays size={14} />
                    Fecha compromiso
                  </div>

                  <DatePickerElement
                    control={control}
                    name="commitment_date"
                    label="Seleccionar fecha"
                    disabled={isDisabled}
                    inputProps={{ size: 'small' }}
                    rules={{ required: 'Fecha compromiso requerida' }}
                  />
                </div>

              </div>
            </div>
          </section>

          {/* Evidencias existentes */}
          {defaultValues.id && (
            <section className="space-y-3">
              <div className="flex items-center gap-2">
                <Paperclip size={16} className="text-default-500" />
                <h3 className="text-xs font-semibold uppercase tracking-wider text-default-600">
                  Evidencias registradas
                </h3>
              </div>

              <div className="rounded-xl border border-default-200 p-4">
                <ViewerFiles
                  id={defaultValues.id}
                  table="x_complaint_actions"
                />
              </div>
            </section>
          )}

          {/* Nuevos archivos */}
          <section className="space-y-3">

            <div className="flex items-center gap-2">
              <FileUp size={16} className="text-default-500" />

              <h3 className="text-xs font-semibold uppercase tracking-wider text-default-600">
                Nuevas evidencias
              </h3>

              <span className="rounded-md bg-default-100 px-2 py-0.5 text-[10px] font-medium text-default-500">
                Opcional
              </span>
            </div>

            <div className="rounded-xl border border-dashed border-default-300 bg-default-50/50 p-4 transition-colors hover:border-primary-300">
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
                    <div className="flex min-h-24 flex-col items-center justify-center gap-2 px-4 text-center">
                      <div className="flex size-10 items-center justify-center rounded-xl bg-primary-50 text-primary">
                        <FileUp size={20} />
                      </div>

                      <p className="text-xs font-medium text-default-700">
                        Agregar archivos
                      </p>

                      <p className="text-[11px] text-default-400">
                        Selecciona imágenes o documentos como evidencia.
                      </p>
                    </div>
                  </Upload>
                )}
              />
            </div>
          </section>

        </div>
      </DialogContent>

      {/* Footer */}
      <div className="flex items-center justify-between gap-3 border-t border-default-200 bg-default-50/70 px-6 py-4">

        <span className="hidden text-xs text-default-400 sm:block">
          {isEditing ? 'Actualiza la información de la acción.' : 'Completa los datos para registrar la acción.'}
        </span>

        <div className="ml-auto flex items-center gap-2">
          <Button
            variant="flat"
            color="default"
            onPress={onClose}
            isDisabled={isLoading}
            radius="md"
          >
            Cancelar
          </Button>

          <Button
            onPress={() => handleSubmit(onSubmit)()}
            isLoading={isLoading}
            color={isEditing ? 'primary' : 'success'}
            className="font-medium text-white"
            isDisabled={isDisabled || isLoading}
            radius="md"
          >
            {isEditing ? 'Guardar cambios' : 'Registrar acción'}
          </Button>
        </div>
      </div>
    </Dialog>
  );
};
