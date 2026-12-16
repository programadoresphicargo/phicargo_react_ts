import {
  Box,
  DialogContent,
  DialogTitle,
} from '@mui/material';
import { Button, Progress, Link } from '@heroui/react';
import { EditComplaintActions } from './EditComplaintActions';
import { EditComplaintForm } from './EditComplaintForm';
import { EditComplaintCausaRaiz } from '../causa_raiz/Edit';
import { Tab, Tabs } from '@heroui/react';
import { useGetComplaintQuery } from '../../hooks/queries/useGetComplaintQuery';
import { IshikawaFormComponent } from './IshikawaFormComponent';
import { OpenArchive } from '@/phicargo/utils/functions';
import { Complaint, ComplaintForm } from '../../models/complaints-models';
import dayjs from 'dayjs';
import { SubmitHandler, useForm } from 'react-hook-form';
import { useCreateComplaintMutation, useUpdateComplaintMutation } from '../../hooks/mutations';
import { useEffect, useState } from 'react';
import { UpdateComplaintStatus } from './UpdateComplaintStatus';

interface Props {
  id: number | null;
  onClose: () => void;
}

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

export const EditComplaint = ({ onClose, id }: Props) => {

  const {
    getComplaintQuery: { data: complaint, isLoading },
  } = useGetComplaintQuery(id);

  const [itemToUpdate, setItemToUpdate] = useState<Complaint | null>(null);

  const {
    control,
    handleSubmit,
    reset,
  } = useForm<ComplaintForm>({
    defaultValues: initialFormState,
  });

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

  useEffect(() => {
    if (complaint) {
      reset(transformComplaintToComplaintUpdate(complaint));
    }
  }, [complaint, reset]);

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

  return (
    <>
      <UpdateComplaintStatus
        complaint={itemToUpdate}
        onClose={() => {
          setItemToUpdate(null);
          onClose();
        }}
      />

      <DialogTitle
        sx={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          padding: '10px 15px',
          color: 'white',
          background: 'linear-gradient(90deg, #0b2149, #002887)',
          fontFamily: 'Inter'
        }}
      >
        {complaint?.id && (
          `Editar No Conformidad #${complaint.id}`
        )}
        <Box sx={{ display: 'flex', gap: '1rem' }}>
          <Button onPress={() => onClose()} radius='md' size='sm' color='primary'>Cerrar</Button>
        </Box>
      </DialogTitle>
      <DialogContent>

        {isLoading && (
          <Progress isIndeterminate size='sm' color='success'></Progress>
        )}

        <section className="flex w-full flex-col mt-5">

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
                  >Cambiar estado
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

          <Tabs aria-label="Options" color='primary' radius='md' size="sm">
            <Tab key="1" title="Información">
              <EditComplaintForm complaint={complaint ?? null} onClose={onClose} control={control} />
            </Tab>
            {complaint && (
              <>
                <Tab key="2" title="Causa raíz">
                  <EditComplaintCausaRaiz complaint={complaint} />
                </Tab>
                <Tab key="3" title="Acciones inmediatas">
                  <EditComplaintActions complaint={complaint} type="accion inmediata" />
                </Tab>
                <Tab key="4" title="Plan de acción">
                  <EditComplaintActions complaint={complaint} type="plan de accion" />
                </Tab>
                <Tab key="5" title="Ishikawa">
                  <IshikawaFormComponent complaintId={complaint.id}></IshikawaFormComponent>
                </Tab>
              </>
            )}
          </Tabs>
        </section>
      </DialogContent>
    </>
  );
};

