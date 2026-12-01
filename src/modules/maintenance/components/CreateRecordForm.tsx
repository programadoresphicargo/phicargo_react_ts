
import {
  Box,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  Tooltip,
  Typography,
} from '@mui/material';

import { MuiCloseButton, MuiSaveButton } from '@/components/ui';
import { SubmitHandler, useForm, Controller } from 'react-hook-form';
import dayjs, { Dayjs } from 'dayjs';
import { useMaintenanceRecord, useVehicles, useWorkshop } from '../hooks';
import {
  Button,
  Textarea,
  Select,
  SelectItem,
  Autocomplete,
  AutocompleteItem,
  Input,
  DatePicker,
} from '@heroui/react';
import AddCircleOutlineIcon from '@mui/icons-material/AddCircleOutline';
import { useState } from 'react';
import AddWorkshop from './AddWorkshop';
import type { MaintenanceRecordCreate } from '../models';
import { parseDate } from '@internationalized/date';

const SUPERVISORS = [
  'CONTRERAS HERNANDEZ ANDRES',
  'BEJARANO VILLANUEVA BRYAN',
  'BENITEZ CESAR FERNANDO',
];

const REPORT_TYPES = [
  { label: 'Siniestro de la unidad', id: 'SINIESTRO' },
  { label: 'Robo de la unidad', id: 'ROBO' },
  { label: 'Mantenimiento correctivo', id: 'MC' },
  { label: 'Mantenimiento eléctrico', id: 'EL' },
  { label: 'Prevención', id: 'PV' },
];

const initialFormState: MaintenanceRecordCreate = {
  workshopId: '' as unknown as number,
  failType: 'MC',
  checkIn: dayjs(),
  status: 'pending',
  deliveryDate: null as unknown as Dayjs,
  supervisor: '',
  comments: '',
  order: '',
  vehicleId: '' as unknown as number,
  daysInWorkshop: 0,
  createdDate: dayjs(),
};

interface Props {
  type: 'tractocamion' | 'remolques';
  onClose: () => void;
}

// Convierte la selección de HeroUI en un valor primitivo.
const getSelectedValue = (
  keys: 'all' | Set<React.Key>,
): string => {
  if (keys === 'all') return '';

  return Array.from(keys)[0]?.toString() ?? '';
};

// Convierte un valor en un Set compatible con HeroUI.
const toSelectedKeys = (
  value: string | number | null | undefined,
): Set<string> => {
  return value !== undefined && value !== null && value !== ''
    ? new Set([String(value)])
    : new Set();
};

export const CreateRecordForm = ({ type, onClose }: Props) => {
  const [addWorkshop, setAddWorkshop] = useState(false);

  const { vehicleQuery, VehicleSelectOptions } = useVehicles(type);

  const {
    workshopQuery: {
      data: workshops,
      isFetching: loadingWorkshops,
    },
  } = useWorkshop();

  const {
    addRecordMutation: {
      mutate: addRegister,
      isPending,
    },
  } = useMaintenanceRecord(type);

  const {
    control,
    handleSubmit,
    watch,
    getValues,
  } = useForm<MaintenanceRecordCreate>({
    defaultValues: {
      ...initialFormState,
      checkIn: dayjs(),
      createdDate: dayjs(),
    },
  });

  const checkIn = watch('checkIn');

  const isFutureCheckIn = checkIn?.isAfter(dayjs()) ?? false;

  const onSubmit: SubmitHandler<MaintenanceRecordCreate> = (data) => {
    addRegister(data, {
      onSuccess: () => onClose(),
    });
  };

  // Convierte Dayjs al formato de fecha que utiliza HeroUI.
  const toCalendarDate = (date?: Dayjs | null) => {
    if (!date || !date.isValid()) return null;

    return parseDate(date.format('YYYY-MM-DD'));
  };

  const handleDateChange = (
    value: ReturnType<typeof parseDate> | null,
    onChange: (value: Dayjs | null) => void,
  ) => {
    onChange(value ? dayjs(value.toString()) : null);
  };

  return (
    <>
      {/* Encabezado */}
      <DialogTitle
        sx={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          px: 3,
          py: 2,
          color: 'white',
          background: 'linear-gradient(100deg, #173B78 0%, #0759B5 100%)',
        }}
      >
        <Box>
          <Typography
            sx={{
              color: 'white',
              fontSize: '1.15rem',
              fontWeight: 700,
              fontFamily: 'Inter',
            }}
          >
            Nuevo registro de mantenimiento
          </Typography>

          <Typography
            sx={{
              color: 'rgba(255,255,255,0.75)',
              fontSize: '0.78rem',
              mt: 0.3,
              fontFamily: 'Inter',
            }}
          >
            Registra el ingreso de una unidad al taller
          </Typography>
        </Box>

        <MuiCloseButton onClick={onClose} />
      </DialogTitle>

      <DialogContent
        sx={{
          px: { xs: 2, sm: 3 },
          py: 3,
          backgroundColor: '#FAFBFD',
        }}
      >
        <Box
          component="form"
          id="maintenance-record-form"
          onSubmit={handleSubmit(onSubmit)}
          sx={{
            display: 'flex',
            flexDirection: 'column',
            gap: 3,
            mt: 1,
          }}
        >
          {/* Información de la unidad */}
          <Box>
            <SectionHeader
              title="Información de la unidad"
              description="Selecciona la unidad y clasifica el motivo de ingreso."
            />

            <Box
              sx={{
                display: 'grid',
                gridTemplateColumns: {
                  xs: '1fr',
                  md: 'repeat(2, minmax(0, 1fr))',
                },
                gap: 2,
                mt: 2,
              }}
            >
              <Controller
                name="vehicleId"
                control={control}
                rules={{ required: 'Unidad requerida' }}
                render={({ field, fieldState }) => (
                  <Autocomplete
                    label="Unidad"
                    placeholder="Buscar unidad..."
                    variant="bordered"
                    isRequired
                    isClearable={false}
                    isLoading={vehicleQuery.isLoading}
                    isInvalid={!!fieldState.error}
                    errorMessage={fieldState.error?.message}
                    selectedKey={
                      field.value ? String(field.value) : null
                    }
                    onSelectionChange={(key) => {
                      field.onChange(key ? Number(key) : '');
                    }}
                  >
                    {VehicleSelectOptions.map((vehicle) => (
                      <AutocompleteItem key={vehicle.key}>
                        {vehicle.value}
                      </AutocompleteItem>
                    ))}
                  </Autocomplete>
                )}
              />

              <Controller
                name="failType"
                control={control}
                rules={{ required: 'Tipo de reporte requerido' }}
                render={({ field, fieldState }) => (
                  <Select
                    label="Tipo de reporte"
                    placeholder="Seleccionar tipo"
                    variant="bordered"
                    isRequired
                    isInvalid={!!fieldState.error}
                    errorMessage={fieldState.error?.message}
                    selectedKeys={toSelectedKeys(field.value)}
                    onSelectionChange={(keys) => {
                      field.onChange(getSelectedValue(keys));
                    }}
                  >
                    {REPORT_TYPES.map((option) => (
                      <SelectItem key={option.id}>
                        {option.label}
                      </SelectItem>
                    ))}
                  </Select>
                )}
              />
            </Box>
          </Box>

          <Divider sx={{ borderColor: '#E6EAF0' }} />

          {/* Fechas y responsables */}
          <Box>
            <SectionHeader
              title="Datos del mantenimiento"
              description="Define las fechas de ingreso y entrega estimada."
            />

            <Box
              sx={{
                display: 'grid',
                gridTemplateColumns: {
                  xs: '1fr',
                  md: 'repeat(2, minmax(0, 1fr))',
                },
                gap: 2,
                mt: 2,
              }}
            >
              <Controller
                name="checkIn"
                control={control}
                rules={{
                  required: 'Fecha de ingreso requerida',
                }}
                render={({ field, fieldState }) => (
                  <DatePicker
                    label="Fecha de ingreso"
                    variant="bordered"
                    isRequired
                    isInvalid={!!fieldState.error}
                    errorMessage={fieldState.error?.message}
                    value={toCalendarDate(field.value)}
                    onChange={(value) =>
                      handleDateChange(value, field.onChange)
                    }
                  />
                )}
              />

              <Controller
                name="deliveryDate"
                control={control}
                rules={{
                  required: 'Fecha de entrega requerida',
                }}
                render={({ field, fieldState }) => (
                  <DatePicker
                    label="Fecha de entrega estimada"
                    variant="bordered"
                    isRequired
                    isInvalid={!!fieldState.error}
                    errorMessage={fieldState.error?.message}
                    value={toCalendarDate(field.value)}
                    onChange={(value) =>
                      handleDateChange(value, field.onChange)
                    }
                  />
                )}
              />

              <Controller
                name="supervisor"
                control={control}
                rules={{
                  required: 'Supervisor requerido',
                }}
                render={({ field, fieldState }) => (
                  <Select
                    label="Supervisor responsable"
                    placeholder="Seleccionar supervisor"
                    variant="bordered"
                    isRequired
                    isInvalid={!!fieldState.error}
                    errorMessage={fieldState.error?.message}
                    selectedKeys={toSelectedKeys(field.value)}
                    onSelectionChange={(keys) => {
                      field.onChange(getSelectedValue(keys));
                    }}
                  >
                    {SUPERVISORS.map((supervisor) => (
                      <SelectItem key={supervisor}>
                        {supervisor}
                      </SelectItem>
                    ))}
                  </Select>
                )}
              />

              <Controller
                name="order"
                control={control}
                rules={{
                  validate: (value) => {
                    const currentCheckIn = getValues('checkIn');

                    const isFuture =
                      currentCheckIn?.isAfter(dayjs()) ?? false;

                    return (
                      isFuture ||
                      !!value?.trim() ||
                      'Orden de servicio requerida'
                    );
                  },
                }}
                render={({ field, fieldState }) => (
                  <Input
                    {...field}
                    label="Orden de servicio"
                    placeholder="Número de orden"
                    variant="bordered"
                    isRequired={!isFutureCheckIn}
                    isInvalid={!!fieldState.error}
                    errorMessage={fieldState.error?.message}
                  />
                )}
              />
            </Box>

            {isFutureCheckIn && (
              <Typography
                sx={{
                  mt: 1,
                  fontSize: '0.75rem',
                  color: '#64748B',
                  fontFamily: 'Inter',
                }}
              >
                La orden de servicio no es obligatoria para
                ingresos con fecha futura.
              </Typography>
            )}
          </Box>

          <Divider sx={{ borderColor: '#E6EAF0' }} />

          {/* Taller */}
          <Box>
            <SectionHeader
              title="Taller asignado"
              description="Selecciona el taller responsable de realizar el mantenimiento."
            />

            <Box
              sx={{
                display: 'flex',
                alignItems: 'flex-start',
                gap: 1,
                mt: 2,
              }}
            >
              <Box sx={{ flex: 1, minWidth: 0 }}>
                <Controller
                  name="workshopId"
                  control={control}
                  rules={{
                    required: 'Taller requerido',
                  }}
                  render={({ field, fieldState }) => (
                    <Select
                      label="Taller"
                      placeholder="Seleccionar taller"
                      variant="bordered"
                      isRequired
                      isLoading={loadingWorkshops}
                      isDisabled={loadingWorkshops}
                      isInvalid={!!fieldState.error}
                      errorMessage={fieldState.error?.message}
                      selectedKeys={toSelectedKeys(field.value)}
                      onSelectionChange={(keys) => {
                        const value = getSelectedValue(keys);

                        field.onChange(value ? Number(value) : '');
                      }}
                    >
                      {(workshops ?? []).map((workshop) => (
                        <SelectItem key={String(workshop.id)}>
                          {workshop.name}
                        </SelectItem>
                      ))}
                    </Select>
                  )}
                />
              </Box>

              <Tooltip title="Agregar nuevo taller">
                <Button
                  isIconOnly
                  color="primary"
                  variant="flat"
                  radius="lg"
                  aria-label="Agregar taller"
                  onPress={() => setAddWorkshop(true)}
                  className="min-w-12 h-12"
                >
                  <AddCircleOutlineIcon />
                </Button>
              </Tooltip>
            </Box>
          </Box>

          <Divider sx={{ borderColor: '#E6EAF0' }} />

          {/* Motivo de ingreso */}
          <Box>
            <SectionHeader
              title="Motivo de ingreso"
              description="Describe las fallas, observaciones o trabajos solicitados."
            />

            <Box sx={{ mt: 2 }}>
              <Controller
                name="comments"
                control={control}
                rules={{
                  required: 'Motivo de ingreso requerido',
                }}
                render={({ field, fieldState }) => (
                  <Textarea
                    {...field}
                    label="Descripción"
                    placeholder="Describe detalladamente el motivo de ingreso de la unidad..."
                    variant="bordered"
                    minRows={4}
                    isRequired
                    isInvalid={!!fieldState.error}
                    errorMessage={fieldState.error?.message}
                    value={field.value ?? ''}
                  />
                )}
              />
            </Box>
          </Box>
        </Box>

        <AddWorkshop
          open={addWorkshop}
          onClose={() => setAddWorkshop(false)}
        />
      </DialogContent>

      {/* Acciones */}
      <DialogActions
        sx={{
          px: 3,
          py: 2,
          borderTop: '1px solid #E6EAF0',
          backgroundColor: '#FFFFFF',
          justifyContent: 'space-between',
        }}
      >
        <Button
          radius="full"
          color="danger"
          variant="light"
          size="sm"
          onPress={onClose}
        >
          Cancelar
        </Button>

        <MuiSaveButton
          variant="contained"
          loading={isPending}
          loadingPosition="end"
          onClick={handleSubmit(onSubmit)}
        />
      </DialogActions>
    </>
  );
};

// Encabezado reutilizable para las secciones.
interface SectionHeaderProps {
  title: string;
  description: string;
}

const SectionHeader = ({
  title,
  description,
}: SectionHeaderProps) => (
  <Box>
    <Typography
      sx={{
        fontFamily: 'Inter',
        fontSize: '0.95rem',
        fontWeight: 700,
        color: '#1E293B',
      }}
    >
      {title}
    </Typography>

    <Typography
      sx={{
        fontFamily: 'Inter',
        fontSize: '0.78rem',
        color: '#64748B',
        mt: 0.4,
      }}
    >
      {description}
    </Typography>
  </Box>
);
