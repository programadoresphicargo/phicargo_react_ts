import type { Complaint, ComplaintForm } from '../../models';
import { SubmitHandler, useForm } from 'react-hook-form';
import { DatePickerElement } from 'react-hook-form-mui/date-pickers';
import { useCreateComplaintMutation, useUpdateComplaintMutation } from '../../hooks/mutations';
import { Button, Link } from '@heroui/react';
import { AutocompleteInput, NumberInput, TextInput, TextareaInput } from '@/components/inputs';
import dayjs from 'dayjs';
import { ContactsSearchInputMatch } from '@/modules/contacts/components/inputs/ContactsSearchInputMatch';
import { UpdateComplaintStatus } from './UpdateComplaintStatus';
import { useEffect, useState } from 'react';
import { SelectEmpleado } from '@/phicargo/descuentos/components/select_empleados';
import { OpenArchive } from '@/phicargo/utils/functions';
import { ClipboardList, FileText, MessageSquareText, Stamp, Users } from 'lucide-react';


interface Props {
  complaint: Complaint | null;
  onClose: () => void;
}

export const EditComplaintForm = ({ complaint, onClose }: Props) => {

  const [itemToUpdate, setItemToUpdate] = useState<Complaint | null>(null);

  const {
    control,
    handleSubmit,
    reset,
  } = useForm<ComplaintForm>({
    defaultValues: initialFormState,
  });

  useEffect(() => {
    if (complaint) {
      reset(transformComplaintToComplaintUpdate(complaint));
    }
  }, [complaint, reset]);

  const {
    createComplaintMutation: {
      mutate: createComplaint,
      isPending: isCreating,
    },
  } = useCreateComplaintMutation();

  const {
    updateComplaintMutation: {
      mutate: updateComplaint,
      isPending: isUpdating,
    },
  } = useUpdateComplaintMutation();

  const onSubmitUpdate: SubmitHandler<ComplaintForm> = (data) => {
    if (isUpdating) return;
    if (!complaint) return;

    updateComplaint({
      id: complaint.id,
      updatedItem: data,
    });
  };

  const onSubmitCreate: SubmitHandler<ComplaintForm> = (data) => {
    createComplaint(data, {
      onSuccess: () => {
        onClose();
      },
    });
  };

  const isDisabled = !!complaint &&
    complaint.status !== "open" &&
    complaint.status !== "in_process";

  return (
    <>

      <UpdateComplaintStatus
        complaint={itemToUpdate}
        onClose={() => {
          setItemToUpdate(null);
          onClose();
        }}
      />

      <section className="flex flex-col border p-4 rounded-md">

        <div className="mb-3 flex gap-3">
          <h2 className="text-lg font-semibold text-gray-700 flex items-center gap-2">
            <span className="bg-blue-100 p-1 rounded-full">📋</span>
            {complaint && (
              `No Conformidad #${complaint.id}`
            )}
          </h2>
          {!complaint && (
            <Button
              color="success"
              size='sm'
              isLoading={isCreating}
              onPress={() => handleSubmit(onSubmitCreate)()}
              radius="md"
              className="text-white"
            >Registrar
            </Button>
          )}
          {complaint && (complaint.status == "open" || complaint.status == "in_process") && (
            <>
              <Button
                color="primary"
                isLoading={isUpdating}
                onPress={() => handleSubmit(onSubmitUpdate)()}
                radius="md"
                size="sm"
              >Guardar
              </Button>
              {(complaint.status == "open" || complaint.status == "in_process") && (
                <Button
                  color="danger"
                  isLoading={isUpdating}
                  onPress={() => setItemToUpdate(complaint)}
                  radius="md"
                  size="sm"
                >Cambiar estado {complaint.status}
                </Button>
              )}
            </>
          )}
          {complaint && (
            <Button
              className='text-white'
              showAnchorIcon
              as={Link}
              isExternal={true}
              color="success"
              onPress={() => OpenArchive(`/complaints/format/${complaint.id}`)}
              variant="solid"
              radius="md"
              size='sm'
            >
              Exportar
            </Button>
          )}
        </div>

        <form className="mt-6 space-y-8">

          {/* 01. Datos de la queja */}
          <section className="space-y-4">

            <div className="flex items-center gap-3 border-b border-default-200 pb-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary-50 text-primary">
                <ClipboardList size={19} />
              </div>

              <div>
                <h3 className="text-sm font-semibold text-foreground">
                  Datos de la queja
                </h3>
                <p className="text-xs text-default-500">
                  Información general del registro
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">

              <NumberInput control={control} name='id_folio' label="Folio de seguimiento"></NumberInput>

              <DatePickerElement
                control={control}
                name="complaintDate"
                label="Fecha"
                disabled={isDisabled}
                inputProps={{ size: 'small' }}
              />

              <DatePickerElement
                control={control}
                name="responseDate"
                label="Fecha de cierre"
                disabled={isDisabled}
                disablePast
                inputProps={{ size: 'small' }}
              />

              <AutocompleteInput
                control={control}
                name="phicargoCompany"
                label="Empresa"
                size="sm"
                rules={{ required: "Obligatorio" }}
                isDisabled={isDisabled}
                items={[
                  { key: 'TRANSPORTES BELCHEZ', value: 'TRANSPORTES BELCHEZ' },
                  { key: 'SERVICONTAINER', value: 'SERVICONTAINER' },
                ]}
              />

              <AutocompleteInput
                control={control}
                name="origin"
                label="Origen"
                size="sm"
                isDisabled={isDisabled}
                rules={{ required: "Obligatorio" }}
                items={[
                  { key: 'QUEJA DE CLIENTE', value: 'QUEJA DE CLIENTE' },
                  { key: 'AUDITORÍA INTERNA', value: 'AUDITORÍA INTERNA' },
                  { key: 'AUDITORÍA EXTERNA', value: 'AUDITORÍA EXTERNA' },
                  { key: 'INCUMPLIMIENTO DE PROCESO', value: 'INCUMPLIMIENTO DE PROCESO' },
                  { key: 'INDICADOR', value: 'INDICADOR' },
                ]}
              />

              <TextInput
                control={control}
                name="requisito"
                label="Requisito"
                size="sm"
                variant="flat"
                rules={{ required: "Obligatorio" }}
                isDisabled={isDisabled}
              />

              <div className="md:col-span-2 xl:col-span-3">
                <ContactsSearchInputMatch
                  control={control}
                  required
                  name="customerId"
                  label="Cliente"
                  placeholder="Buscar cliente..."
                  initialInputValue={complaint?.customer?.name}
                  disabled={isDisabled}
                />
              </div>

            </div>
          </section>


          {/* 02. Descripción y sugerencia */}
          <section className="space-y-4">

            <div className="flex items-center gap-3 border-b border-default-200 pb-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary-50 text-primary">
                <FileText size={19} />
              </div>

              <div>
                <h3 className="text-sm font-semibold text-foreground">
                  Descripción y propuesta
                </h3>
                <p className="text-xs text-default-500">
                  Detalles de la situación y oportunidades de mejora
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">

              <TextareaInput
                control={control}
                name="complaintDescription"
                label="Descripción de la queja"
                size="sm"
                rules={{ required: "Obligatorio" }}
                isDisabled={isDisabled}
              />

            </div>

          </section>


          {/* 03. Responsables */}
          <section className="space-y-4">

            <div className="flex items-center gap-3 border-b border-default-200 pb-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary-50 text-primary">
                <Users size={19} />
              </div>

              <div>
                <h3 className="text-sm font-semibold text-foreground">
                  Responsables
                </h3>
                <p className="text-xs text-default-500">
                  Asignación del responsable y área involucrada
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">

              <TextInput
                control={control}
                name="responsible"
                label="Responsable"
                size="sm"
                variant="flat"
                rules={{ required: "Obligatorio" }}
                isDisabled={isDisabled}
              />

              <TextInput
                control={control}
                name="area"
                label="Área"
                size="sm"
                variant="flat"
                rules={{ required: "Obligatorio" }}
                isDisabled={isDisabled}
              />

            </div>
          </section>


          {/* 04. Respuesta y seguimiento */}
          <section className="space-y-4">

            <div className="flex items-center gap-3 border-b border-default-200 pb-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary-50 text-primary">
                <MessageSquareText size={19} />
              </div>

              <div>
                <h3 className="text-sm font-semibold text-foreground">
                  Respuesta y seguimiento
                </h3>
                <p className="text-xs text-default-500">
                  Registro de la respuesta proporcionada
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-3">

              <div className="md:col-span-2">
                <TextareaInput
                  control={control}
                  name="response"
                  label="Respuesta"
                  size="sm"
                  isDisabled={isDisabled}
                />
              </div>

            </div>
          </section>


          {/* 05. Control y autorización */}
          <section className="space-y-4">

            <div className="flex items-center gap-3 border-b border-default-200 pb-3">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary-50 text-primary">
                <Stamp size={19} />
              </div>

              <div>
                <h3 className="text-sm font-semibold text-foreground">
                  Control y autorización
                </h3>
                <p className="text-xs text-default-500">
                  Personal involucrado en la elaboración y aprobación
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-3">

              <SelectEmpleado
                control={control}
                name="elaboroId"
                label="Elaboró"
                isDisabled={isDisabled}
              />

              <SelectEmpleado
                control={control}
                name="revisoId"
                label="Revisó"
                isDisabled={isDisabled}
              />

              <SelectEmpleado
                control={control}
                name="autorizoId"
                label="Autorizó"
                isDisabled={isDisabled}
              />

            </div>
          </section>

        </form>
      </section>

    </>
  );
};

const transformComplaintToComplaintUpdate = (
  complaint: Complaint,
): ComplaintForm => ({
  responsible: complaint.responsible,
  area: complaint.area,
  response: complaint.response,
  responseDate: complaint.responseDate || null,
  complaintDescription: complaint.complaintDescription,
  complaintSuggestion: complaint.complaintSuggestion,
  complaintDate: complaint.complaintDate,
  priority: complaint.priority,
  origin: complaint.origin,
  phicargoCompany: complaint.phicargoCompany,
  complaintType: complaint.complaintType,
  customerId: complaint?.customer?.id ?? null,
  elaboroId: complaint.elaboroId,
  revisoId: complaint.revisoId,
  autorizoId: complaint.autorizoId,
  id_folio: complaint.id_folio,
  requisito: complaint.requisito
});

const initialFormState: ComplaintForm = {
  phicargoCompany: 'TRANSPORTES BELCHEZ',
  responsible: '',
  area: '',
  complaintType: '',
  complaintDescription: '',
  complaintSuggestion: '',
  priority: 'medium',
  response: null,
  responseDate: null,
  complaintDate: dayjs(),
  origin: 'QUEJA DE CLIENTE',
  customerId: null,
  elaboroId: null,
  revisoId: null,
  autorizoId: null,
  id_folio: null,
  requisito: null,
};
