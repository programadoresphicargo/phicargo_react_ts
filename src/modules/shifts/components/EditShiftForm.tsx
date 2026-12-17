import { DatePickerInput, DriverSearchInput, SelectInput, TextareaInput, VehicleSearchInput } from '@/components/inputs';
import { Shift, ShiftEdit } from '../models';
import { SubmitHandler, useForm } from 'react-hook-form';

import { Button } from "@heroui/react";
import dayjs from 'dayjs';
import { useShiftQueries } from '../hooks/useShiftQueries';

const initialValues: ShiftEdit = {
  vehicleId: null as unknown as number,
  driverId: null as unknown as number,
  arrivalAt: dayjs(),
  comments: '',
};

const trasnformShiftToEdit = (shift: Shift): ShiftEdit => ({
  vehicleId: shift.vehicle.id,
  driverId: shift.driver.id,
  arrivalAt: shift.arrivalAt,
  comments: shift.comments || '',
  maneuver1: shift.maneuver1,
  maneuver2: shift.maneuver2
});

interface Props {
  shift?: Shift | null;
  enabled?: boolean;
}

export const EditShiftForm = ({ shift, enabled }: Props) => {
  const { control, handleSubmit, watch } = useForm<ShiftEdit>({
    defaultValues: shift ? trasnformShiftToEdit(shift) : initialValues,
  });

  const driverId = watch('driverId');
  const vehicleId = watch('vehicleId');

  const { editShift } = useShiftQueries();

  const onSubmit: SubmitHandler<ShiftEdit> = (data) => {
    if (!shift) {
      return;
    }
    editShift.mutate({
      id: shift.id,
      updatedItem: data,
    });
  };

  return (
    <>
      <VehicleSearchInput
        control={control}
        name="vehicleId"
        vehicleId={vehicleId}
        required
        isDisabled={!enabled}
      />
      <DriverSearchInput
        control={control}
        name="driverId"
        driverId={driverId}
        required
        isDisabled={!enabled}
      />
      <DatePickerInput
        control={control}
        name="arrivalAt"
        label="Fecha de llegada"
        initialValue={shift?.arrivalAt}
        rules={{ required: 'Este campo es requerido' }}
        isDisabled={!enabled}
      />
      <TextareaInput
        control={control}
        name="comments"
        label="Comentarios"
        isUpperCase
        minRows={6}
        isDisabled={!enabled}
      />
      <div className="flex gap-4">
        <SelectInput
          control={control}
          name="maneuver1"
          label="Maniobra 1"
          isDisabled={!enabled}
          items={[
            { key: 'IMPORTACIÓN', value: 'IMPORTACIÓN' },
            { key: 'EXPORTACIÓN', value: 'EXPORTACIÓN' },
            { key: 'VACIO', value: 'VACIO' },
          ]}
        />
        <SelectInput
          control={control}
          name="maneuver2"
          label="Maniobra 2"
          isDisabled={!enabled}
          items={[
            { key: 'IMPORTACIÓN', value: 'IMPORTACIÓN' },
            { key: 'EXPORTACIÓN', value: 'EXPORTACIÓN' },
            { key: 'VACIO', value: 'VACIO' },
          ]}
        />
      </div>
      <div className="flex justify-between mt-4 text-sm text-gray-600">
        <div>
          <p>
            Creado por:{' '}
            <span className="font-medium">{shift?.registerUser.username}</span>
          </p>
          <p>
            Fecha de creación:{' '}
            <span className="font-medium">
              {shift?.registerDate.format('DD/MM/YYYY')}
            </span>
          </p>
        </div>
        <Button
          radius="md"
          color="success"
          className='text-white'
          onPress={() => handleSubmit(onSubmit)()}
          isDisabled={!enabled}
        >
          Guardar cambios
        </Button>
      </div>
    </>
  );
};

