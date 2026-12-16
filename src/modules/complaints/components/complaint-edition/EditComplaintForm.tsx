import type { Complaint, ComplaintForm } from '../../models';
import { DatePickerElement } from 'react-hook-form-mui/date-pickers';
import { AutocompleteInput, NumberInput, TextInput, TextareaInput } from '@/components/inputs';
import { ContactsSearchInputMatch } from '@/modules/contacts/components/inputs/ContactsSearchInputMatch';
import { UpdateComplaintStatus } from './UpdateComplaintStatus';
import { useState } from 'react';
import { SelectEmpleado } from '@/phicargo/descuentos/components/select_empleados';
import { ClipboardList, FileText, MessageSquareText, Stamp, Users } from 'lucide-react';
import { Control } from "react-hook-form";

interface Props {
  control: Control<ComplaintForm>;
  complaint: Complaint | null;
  onClose: () => void;
}

export const EditComplaintForm = ({ control, complaint, onClose }: Props) => {

  const [itemToUpdate, setItemToUpdate] = useState<Complaint | null>(null);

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

        <form className="space-y-8">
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
