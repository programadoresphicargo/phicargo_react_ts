import { Alert } from '@/components/ui';
import type { Complaint, ComplaintActionCreate, ComplaintForm } from '../../models';
import { Control, useFieldArray } from 'react-hook-form';
import { CreateActionsForm } from '../complaint-creation/CreateActionsForm';
import { Card, CardBody, CardHeader, Divider } from '@heroui/react';
import { Button } from '@heroui/react';
import { useState } from 'react';
import dayjs from 'dayjs';
import { UpdateActionStatusOptions } from './UpdateActionStatusOptions';
import { Chip } from '@mui/material';
import { complaintActionStatus } from '../../utilities';

interface Props {
  complaint: Complaint;
  type: 'plan de accion' | 'accion inmediata';
  control: Control<ComplaintForm>;
}

export const EditComplaintActions = ({ complaint, type, control }: Props) => {

  const initialForm: ComplaintActionCreate = {
    action_plan: '',
    responsible: '',
    commitment_date: dayjs(),
    type: type,
  }

  const { fields: actions, append, update } = useFieldArray<
    ComplaintForm, "actions", "fieldId"
  >({
    control,
    name: "actions",
    keyName: "fieldId",
  });

  const [open, setOpen] = useState(false);
  const [editingIndex, setEditingIndex] = useState<number | null>(null);

  const handleClickOpen = () => {
    setOpen(true);
  };

  const handleClose = () => {
    setOpen(false);
    setEditingIndex(null);
  };

  const handleCreate = (data: ComplaintActionCreate) => {
    append({
      ...data,
      type,
      status: 'pending',
      client_id: crypto.randomUUID(),
    });

    handleClose();
  };

  const handleEdit = (data: ComplaintActionCreate) => {
    if (editingIndex === null) return;

    update(editingIndex, {
      ...actions[editingIndex],
      ...data,
      type,
    });

    handleClose();
  };

  const isDisabled = (complaint.status !== "open" && complaint.status !== "in_process") ? true : false;

  return (
    <Card>
      <CardHeader className="flex items-center gap-3 px-4 py-3">
        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary-50 text-primary">
          <i className={`bi ${type === 'plan de accion'
            ? 'bi-clipboard-check'
            : 'bi-lightning-charge'} text-lg`} />
        </div>

        <div className="flex flex-col gap-0.5">
          <span className="text-sm font-semibold tracking-tight text-foreground">
            {type === 'plan de accion'
              ? 'Plan de acción'
              : 'Acción inmediata'}
          </span>

          <span className="text-xs text-default-500">
            {type === 'plan de accion'
              ? 'Acciones correctivas y seguimiento'
              : 'Medidas de atención inmediata'}
          </span>
        </div>
      </CardHeader>
      <Divider></Divider>
      <CardBody>

        <div className='gap-3 mb-3'>
          <Button
            color="primary"
            className='text-white'
            radius="md"
            size="sm"
            isDisabled={isDisabled}
            onPress={() => {
              handleClickOpen();
            }}
          >
            Nueva
          </Button>
        </div>

        {actions?.length === 0 && (
          <Alert
            title="No se encontraron acciones para el plan de acción."
            color="primary"
          />
        )}



        <div className="space-y-3">
          {actions.map((action, index) => {
            if (action.type !== type) return null;

            return (
              <div key={action.fieldId} className="border-b border-default-200 pb-3">
                <div className="rounded-lg border border-default-200 bg-content1 px-3 py-2">

                  {/* Encabezado */}
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex min-w-0 items-center gap-2">
                      <i className="bi bi-person-circle text-default-400" />

                      <h3 className="truncate text-xs font-semibold uppercase">
                        {action.responsible}
                      </h3>

                      <Chip
                        label={complaintActionStatus.getLabel(action.status)}
                        color={complaintActionStatus.getColor(action.status)}
                        variant="outlined"
                        size="small"
                      />
                    </div>

                    <div className="flex shrink-0 items-center gap-1">
                      <Button
                        size="sm"
                        color="primary"
                        variant="light"
                        isDisabled={isDisabled}
                        onPress={() => {
                          setEditingIndex(index);
                          setOpen(true);
                        }}
                      >
                        <i className="bi bi-pencil" />
                      </Button>

                      {action.id && action.complaint_id && !isDisabled && (
                        <UpdateActionStatusOptions
                          actionId={action.id}
                          complaint_id={action.complaint_id}
                        />
                      )}
                    </div>
                  </div>

                  {/* Acción */}
                  <p className="mt-1.5 text-sm leading-snug text-default-700 whitespace-pre-wrap">
                    {action.action_plan}
                  </p>

                  {/* Información */}
                  <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1">
                    <span className="text-xs text-primary font-medium">
                      <i className="bi bi-tag mr-1" />
                      {action.type}
                    </span>

                    <span className="text-xs text-default-500">
                      <i className="bi bi-calendar-event mr-1" />
                      Compromiso: {action.commitment_date
                        ? dayjs(action.commitment_date).format('DD/MM/YYYY')
                        : 'Sin fecha'}
                    </span>

                    <span className="text-xs text-default-400">
                      <i className="bi bi-person-check mr-1" />
                      {action.created_by?.name ?? ''}
                      <span className="mx-1">·</span>
                      {action.created_at
                        ? dayjs(action.created_at).format('DD/MM/YYYY')
                        : 'Sin fecha'}
                    </span>
                  </div>

                </div>
              </div>
            );
          })}
        </div>

        <CreateActionsForm
          open={open}
          onClose={handleClose}
          onSubmit={editingIndex !== null ? handleEdit : handleCreate}
          defaultValues={
            editingIndex !== null
              ? actions[editingIndex]
              : initialForm
          }
          isLoading={false}
          isDisabled={isDisabled}
        />

      </CardBody>
    </Card >
  );
};

