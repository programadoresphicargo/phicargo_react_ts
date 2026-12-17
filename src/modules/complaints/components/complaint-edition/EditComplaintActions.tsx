import { Alert } from '@/components/ui';
import type { Complaint, ComplaintActionCreate, ComplaintForm } from '../../models';
import { Control, useFieldArray } from 'react-hook-form';
import { ComplaintActionCard } from '../ComplaintActionCard';
import { CreateActionsForm } from '../complaint-creation/CreateActionsForm';
import { Card, CardBody, CardHeader, Divider } from '@heroui/react';
import { Button } from '@heroui/react';
import { useState } from 'react';
import dayjs from 'dayjs';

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

  const { fields: actions, append, remove, update } = useFieldArray<
    ComplaintForm, "actions"
  >({
    control,
    name: "actions",
  });

  const [open, setOpen] = useState(false);
  const [editingIndex, setEditingIndex] = useState<number | null>(null);

  const handleClickOpen = () => {
    setOpen(true);
  };

  const handleClose = () => {
    setOpen(false);
  };

  const handleCreate = (data: ComplaintActionCreate) => {
    append({
      ...data,
      type,
      status: 'pending',
    });

    setOpen(false);
  };

  const handleEdit = (data: ComplaintActionCreate) => {
    if (editingIndex === null) return;

    update(editingIndex, {
      ...actions[editingIndex],
      ...data,
      type,
    });

    setOpen(false);
  };

  const isDisabled = (complaint.status !== "open" && complaint.status !== "in_process") ? true : false;

  return (
    <Card>
      <CardHeader>
        {type.toUpperCase()}
      </CardHeader>
      <Divider></Divider>
      <CardBody>

        <div className='gap-3 mb-3'>
          <Button
            color="success"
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

        {actions.map((action, index) => {
          if (action.type !== type) return null;

          return (
            <div
              key={action.id ?? action.id ?? index}
              onClick={() => {
                if (isDisabled) return;

                setEditingIndex(index);
                setOpen(true);
              }}
            >
              <ComplaintActionCard action={action} />
            </div>
          );
        })}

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

