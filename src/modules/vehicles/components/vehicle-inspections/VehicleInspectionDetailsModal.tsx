
import {
  Chip,
  Dialog,
  Divider,
} from '@mui/material';

import {
  CheckCircleOutline,
  ErrorOutline,
  AssignmentOutlined,
  EventOutlined,
  PersonOutline,
  DirectionsCarOutlined,
  EditOutlined,
  SaveOutlined,
  CloseOutlined,
  FactCheckOutlined,
  ReportProblemOutlined,
} from '@mui/icons-material';

import { ReactNode, useEffect, useState } from 'react';
import { Button, Select, SelectItem, Textarea } from '@heroui/react';
import Swal from 'sweetalert2';

import { MuiModal } from '@/components';
import { Alert, LoadingSpinner } from '@/components/ui';
import { FilesList } from '@/components/utils/FilesList';

import type {
  VehicleInspection,
  VehicleInspectionQuestion,
} from '../../models';

import { useGetDriverIncidentQuery } from '@/modules/incidents/hooks/quries';
import { CreateIncidentModal } from '@/modules/incidents/components/CreateIncidentModal';

import { useUpdateVehicleInspectionMutation } from '../../hooks/queries/inspections/useUpdateVehicleInspectionMutation';
import { useGetInspectionChecklistQuery } from '../../hooks/queries';
import { useChangeStateInspectionMutation } from '../../hooks/queries/inspections/useConfirmInspection';

interface Props {
  open: boolean;
  onClose: () => void;
  vehicleInspection: VehicleInspection;
  refresh: () => void;
}

const BLUE = '#224597';

export const VehicleInspectionDetailModal = ({
  open,
  onClose,
  vehicleInspection,
  refresh,
}: Props) => {
  const inspection = vehicleInspection.inspection;
  const isConfirmed = inspection?.inspectionState === 'confirmed';

  const [isEditing, setIsEditing] = useState(false);
  const [openCreateIncident, setOpenCreateIncident] = useState(false);
  const [openEditIncident, setOpenEditIncident] = useState(false);

  const [formData, setFormData] = useState({
    result: null as string | null,
    comments: '',
  });

  const {
    query: { data: incident, isLoading: loadingIncident },
  } = useGetDriverIncidentQuery(inspection?.incidentId);

  const {
    query: { data: checklist, isLoading: loadingChecklist },
  } = useGetInspectionChecklistQuery(inspection?.id);

  const {
    ChangeStateInspectionMutacion,
    isLoadingConfirm,
  } = useChangeStateInspectionMutation();

  const {
    mutate: updateInspection,
    isPending: updating,
  } = useUpdateVehicleInspectionMutation();

  useEffect(() => {
    if (!inspection) return;

    setFormData({
      result: inspection.result || null,
      comments: inspection.comments || '',
    });

    setIsEditing(false);
  }, [inspection]);

  const handleChange = (
    field: keyof typeof formData,
    value: string | null,
  ) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const handleCancelEdit = () => {
    setFormData({
      result: inspection?.result || null,
      comments: inspection?.comments || '',
    });

    setIsEditing(false);
  };

  const handleSave = () => {
    if (!inspection?.id || isConfirmed) return;

    updateInspection(
      {
        id: inspection.id,
        data: formData,
      },
      {
        onSuccess: () => {
          setIsEditing(false);
        },
      },
    );
  };

  const handleChangeState = (newState: string) => {
    Swal.fire({
      title: newState === 'confirmed'
        ? '¿Confirmar revisión?'
        : '¿Regresar a borrador?',
      text: newState === 'confirmed'
        ? 'Una vez confirmada, la revisión no podrá editarse.'
        : 'La revisión volverá a estar disponible para edición.',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: BLUE,
      cancelButtonColor: '#64748b',
      confirmButtonText: 'Continuar',
      cancelButtonText: 'Cancelar',
    }).then((result) => {
      if (!result.isConfirmed || !inspection?.id) return;

      ChangeStateInspectionMutacion.mutate(
        {
          inspectionId: inspection.id,
          state: newState,
        },
        {
          onSuccess: (data) => {
            if (data.status === 'success') {
              onClose();
              refresh();
            }
          },
        },
      );
    });
  };

  const handleCreateClose = () => {
    setOpenCreateIncident(false);
    refresh();
    onClose();
  };

  return (
    <MuiModal
      open={open}
      onClose={onClose}
      maxWidth="lg"
      fullWidth
      header={
        <div className="flex flex-wrap items-center justify-between gap-3 w-full">
          <div className="flex items-center gap-3">
            <div className="flex items-center justify-center w-11 h-11 rounded-xl bg-blue-50">
              <FactCheckOutlined sx={{ color: BLUE, fontSize: 25 }} />
            </div>

            <div>
              <h2 className="text-base font-semibold text-white">
                Detalle de inspección
              </h2>
              <p className="text-xs text-gray-500 mt-0.5">
                Información general, resultados y evidencias
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Chip
              label={`Revisión #${inspection?.id ?? 'N/A'}`}
              size="small"
              variant="filled"
              sx={{ fontWeight: 500, borderRadius: '6px', fontFamily: 'Inter', color: 'white' }}
            />

            <Chip
              label={isConfirmed ? 'Confirmada' : 'Borrador'}
              size="small"
              color={isConfirmed ? 'success' : 'warning'}
              sx={{ fontWeight: 500, borderRadius: '6px', fontFamily: 'Inter' }}
            />
          </div>
        </div>
      }
    >
      <div className="flex flex-col gap-5 p-4 md:p-5 bg-[#f8fafc]">

        {/* INFORMACIÓN DEL OPERADOR */}
        <div className="flex items-center justify-between flex-wrap gap-3 bg-white border border-gray-200 rounded-xl p-4">
          <div className="flex items-center gap-3">
            <div className="flex items-center justify-center w-11 h-11 rounded-full bg-blue-50">
              <PersonOutline sx={{ color: BLUE, fontSize: 24 }} />
            </div>

            <div>
              <p className="text-xs text-gray-500 font-medium uppercase tracking-wide">
                Operador
              </p>
              <p className="text-sm font-semibold text-gray-800">
                {vehicleInspection.driver?.name || 'No especificado'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 text-sm text-gray-500">
            <EventOutlined sx={{ fontSize: 18 }} />
            <span>
              {inspection?.inspectionDate?.format('DD/MM/YYYY') || 'Sin fecha'}
            </span>
          </div>
        </div>

        {/* ESTADO DE LA INSPECCIÓN */}
        <DetailCard
          title="Estado de la inspección"
          subtitle="Control y seguimiento de la revisión"
          icon={<AssignmentOutlined />}
          action={
            <div className="flex items-center gap-2 flex-wrap">
              {isConfirmed ? (
                <Button
                  color="warning"
                  size="sm"
                  radius="md"
                  className="text-white font-medium"
                  onPress={() => handleChangeState('draft')}
                  isLoading={isLoadingConfirm}
                >
                  Regresar a borrador
                </Button>
              ) : (
                <Button
                  color="primary"
                  size="sm"
                  radius="md"
                  className="text-white font-medium"
                  onPress={() => handleChangeState('confirmed')}
                  isLoading={isLoadingConfirm}
                  isDisabled={isEditing}
                >
                  <CheckCircleOutline sx={{ fontSize: 17 }} />
                  Confirmar revisión
                </Button>
              )}
            </div>
          }
        >
          {isConfirmed ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <InfoField
                label="Estado"
                value="Confirmada"
                icon={<CheckCircleOutline color="success" />}
              />

              <InfoField
                label="Usuario que confirmó"
                value={inspection?.userConfirmed || 'No disponible'}
                icon={<PersonOutline />}
              />

              <InfoField
                label="Fecha de confirmación"
                value={inspection?.confirmedDate?.toString() || 'No disponible'}
                icon={<EventOutlined />}
              />
            </div>
          ) : (
            <div className="flex items-center gap-3 bg-amber-50 border border-amber-100 rounded-lg p-3">
              <ReportProblemOutlined sx={{ color: '#b7791f' }} />

              <div>
                <p className="text-sm font-medium text-amber-800">
                  Inspección pendiente de confirmación
                </p>
                <p className="text-xs text-amber-700">
                  Verifica los resultados y las evidencias antes de confirmar.
                </p>
              </div>
            </div>
          )}
        </DetailCard>

        {/* INFORMACIÓN GENERAL E INCIDENCIA */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">

          {/* INFORMACIÓN DE REVISIÓN */}
          <DetailCard
            title="Información de revisión"
            subtitle="Resultado y observaciones registradas"
            icon={<FactCheckOutlined />}
            action={
              !isConfirmed && (
                <div className="flex items-center gap-2">
                  {isEditing ? (
                    <>
                      <Button
                        size="sm"
                        variant="light"
                        color="default"
                        onPress={handleCancelEdit}
                        isDisabled={updating}
                      >
                        <CloseOutlined sx={{ fontSize: 17 }} />
                        Cancelar
                      </Button>

                      <Button
                        size="sm"
                        color="primary"
                        className="text-white"
                        onPress={handleSave}
                        isLoading={updating}
                      >
                        <SaveOutlined sx={{ fontSize: 17 }} />
                        Guardar
                      </Button>
                    </>
                  ) : (
                    <Button
                      size="sm"
                      variant="bordered"
                      color="primary"
                      onPress={() => setIsEditing(true)}
                    >
                      <EditOutlined sx={{ fontSize: 17 }} />
                      Editar
                    </Button>
                  )}
                </div>
              )
            }
          >
            <div className="flex flex-col gap-4">
              <InfoField
                label="Fecha de revisión"
                value={inspection?.inspectionDate?.format('DD/MM/YYYY') || 'No especificada'}
                icon={<EventOutlined />}
              />

              <Divider />

              <div className="flex flex-col gap-2">
                <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide">
                  Resultado
                </p>

                {inspection?.result || isEditing ? (
                  <Select
                    label="Resultado de inspección"
                    placeholder="Seleccionar resultado"
                    selectedKeys={formData.result ? [formData.result] : []}
                    onSelectionChange={(keys) => {
                      handleChange(
                        'result',
                        (Array.from(keys)[0] as string) || null,
                      );
                    }}
                    isDisabled={!isEditing}
                    variant="bordered"
                    size="sm"
                  >
                    <SelectItem key="approved">Aprobado</SelectItem>
                    <SelectItem key="rejected">Rechazado</SelectItem>
                  </Select>
                ) : (
                  <Chip
                    label="No revisada"
                    size="small"
                    sx={{ width: 'fit-content' }}
                  />
                )}
              </div>

              <div className="flex flex-col gap-2">
                <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide">
                  Comentarios y observaciones
                </p>

                <Textarea
                  placeholder="Sin observaciones registradas"
                  value={formData.comments}
                  onChange={(e) => handleChange('comments', e.target.value)}
                  isDisabled={!isEditing}
                  variant="bordered"
                  minRows={4}
                  maxRows={7}
                  classNames={{
                    inputWrapper: 'bg-white',
                  }}
                />
              </div>
            </div>
          </DetailCard>

          {/* INCIDENCIA */}
          <DetailCard
            title="Incidencia asociada"
            subtitle="Información relacionada con la inspección"
            icon={<ReportProblemOutlined />}
            action={
              incident && (
                <Button
                  size="sm"
                  variant="bordered"
                  color="primary"
                  onPress={() => setOpenEditIncident(true)}
                  isDisabled={isConfirmed || isEditing}
                >
                  <EditOutlined sx={{ fontSize: 17 }} />
                  Editar
                </Button>
              )
            }
          >
            {loadingIncident ? (
              <LoadingSpinner />
            ) : !incident ? (
              <div className="flex flex-col gap-3">
                <Alert
                  title="Sin incidencia asociada"
                  description="Esta revisión no tiene una incidencia vinculada."
                  color="primary"
                />

                <Button
                  color="primary"
                  size="sm"
                  radius="md"
                  className="text-white w-fit"
                  onPress={() => setOpenCreateIncident(true)}
                  isDisabled={isConfirmed || isEditing}
                >
                  Crear incidencia
                </Button>
              </div>
            ) : (
              <div className="flex flex-col gap-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <InfoField
                    label="Estado"
                    value={incident.state}
                  />

                  <InfoField
                    label="Operador"
                    value={`${incident.driver.name} (${incident.driver.license})`}
                  />

                  <InfoField
                    label="Vehículo"
                    value={
                      incident.vehicle
                        ? `${incident.vehicle.name} (${incident.vehicle.licensePlate})`
                        : 'No asignado'
                    }
                    icon={<DirectionsCarOutlined />}
                  />

                  <InfoField
                    label="Reportado por"
                    value={incident.user.username}
                    icon={<PersonOutline />}
                  />

                  <InfoField
                    label="Fecha de registro"
                    value={incident.createdAt.format('DD/MM/YYYY hh:mm A')}
                    icon={<EventOutlined />}
                  />
                </div>

                <Divider />

                <div className="flex flex-col gap-2">
                  <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide">
                    Responsabilidad
                  </p>

                  <div className={`flex items-center gap-2 p-3 rounded-lg border ${incident.isDriverResponsible
                    ? 'bg-red-50 border-red-100'
                    : 'bg-green-50 border-green-100'
                    }`}>
                    {incident.isDriverResponsible ? (
                      <>
                        <ErrorOutline color="error" />
                        <span className="text-sm font-medium text-red-700">
                          Conductor responsable
                        </span>
                      </>
                    ) : (
                      <>
                        <CheckCircleOutline color="success" />
                        <span className="text-sm font-medium text-green-700">
                          Conductor no responsable
                        </span>
                      </>
                    )}
                  </div>
                </div>
              </div>
            )}
          </DetailCard>
        </div>

        {/* CHECKLIST */}
        <DetailCard
          title="Checklist de inspección"
          subtitle="Preguntas, respuestas y evidencias registradas"
          icon={<AssignmentOutlined />}
        >
          {loadingChecklist ? (
            <LoadingSpinner />
          ) : !checklist || checklist.length === 0 ? (
            <Alert
              title="Sin checklist disponible"
              description="Esta revisión no tiene preguntas o evidencias registradas."
              color="primary"
            />
          ) : (
            <div className="flex flex-col gap-3 overflow-y-auto pr-1">
              {checklist.map((item, index) => (
                <ChecklistItem
                  key={item.id}
                  item={item}
                  index={index}
                />
              ))}
            </div>
          )}
        </DetailCard>

      </div>

      {/* MODALES DE INCIDENCIA */}
      <Dialog
        open={openCreateIncident}
        onClose={handleCreateClose}
        maxWidth="lg"
        fullWidth
      >
        <CreateIncidentModal
          label="Crear incidencia"
          mode="create"
          onClose={handleCreateClose}
          inspection_id={inspection?.id}
        />
      </Dialog>

      <Dialog
        open={openEditIncident}
        onClose={() => setOpenEditIncident(false)}
        maxWidth="lg"
        fullWidth
      >
        {incident && (
          <CreateIncidentModal
            onClose={() => setOpenEditIncident(false)}
            incident={incident}
            label="Editar incidencia"
            mode="edit"
          />
        )}
      </Dialog>
    </MuiModal>
  );
};

// =====================================================
// COMPONENTES AUXILIARES
// =====================================================

interface DetailCardProps {
  title: string;
  subtitle?: string;
  icon?: ReactNode;
  action?: ReactNode;
  children: ReactNode;
}

const DetailCard = ({
  title,
  subtitle,
  icon,
  action,
  children,
}: DetailCardProps) => {
  return (
    <section className="bg-white border border-gray-200 rounded-xl overflow-hidden">
      <div className="flex items-center justify-between flex-wrap gap-3 px-4 py-3 border-b border-gray-100">
        <div className="flex items-center gap-3">
          {icon && (
            <div className="flex items-center justify-center w-9 h-9 rounded-lg bg-blue-50 text-[#224597]">
              {icon}
            </div>
          )}

          <div>
            <h3 className="text-sm font-semibold text-gray-800">
              {title}
            </h3>

            {subtitle && (
              <p className="text-xs text-gray-500 mt-0.5">
                {subtitle}
              </p>
            )}
          </div>
        </div>

        {action}
      </div>

      <div className="p-4">
        {children}
      </div>
    </section>
  );
};

interface InfoFieldProps {
  label: string;
  value: ReactNode;
  icon?: ReactNode;
}

const InfoField = ({
  label,
  value,
  icon,
}: InfoFieldProps) => {
  return (
    <div className="flex flex-col gap-1 min-w-0">
      <span className="text-xs font-medium text-gray-500">
        {label}
      </span>

      <div className="flex items-center gap-2 text-sm text-gray-800 font-medium min-w-0">
        {icon && (
          <span className="text-gray-400 flex shrink-0 [&_svg]:text-[18px]">
            {icon}
          </span>
        )}

        <span className="break-words">
          {value || 'No disponible'}
        </span>
      </div>
    </div>
  );
};

interface ChecklistItemProps {
  item: VehicleInspectionQuestion;
  index: number;
}

const ChecklistItem = ({
  item,
  index,
}: ChecklistItemProps) => {
  const { question, answer, questionType } = item;

  const isValidFileType =
    questionType === 'file' &&
    Array.isArray(answer) &&
    answer.length > 0;

  return (
    <div className="border border-gray-200 rounded-lg p-3 hover:border-gray-300 transition-colors">
      <div className="flex items-start gap-3">
        <div className="flex items-center justify-center w-7 h-7 rounded-md bg-gray-100 text-gray-600 text-xs font-semibold shrink-0">
          {index + 1}
        </div>

        <div className="flex flex-col gap-3 flex-1 min-w-0">
          <p className="text-sm font-medium text-gray-800">
            {question}
          </p>

          {questionType === 'boolean' && (
            <Chip
              label={answer as string}
              size="small"
              variant="outlined"
              color={
                String(answer).toLowerCase() === 'true' ||
                  String(answer).toLowerCase() === 'sí'
                  ? 'success'
                  : 'default'
              }
              sx={{
                width: 'fit-content',
                fontWeight: 600,
              }}
            />
          )}

          {isValidFileType && (
            <div className="bg-gray-50 rounded-lg p-3">
              <p className="text-xs text-gray-500 font-medium mb-2">
                Evidencias adjuntas
              </p>
              <FilesList files={answer} />
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
