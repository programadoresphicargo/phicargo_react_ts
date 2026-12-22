import { ExportConfig, ExportToExcel } from '@/utilities';
import { IconButton, Tooltip } from '@mui/material';
import { MaterialReactTable, useMaterialReactTable } from 'material-react-table';
import { Outlet, useLocation, useNavigate } from 'react-router-dom';
import { Button } from '@heroui/react';
import ExportExcelButton from '@/components/ui/buttons/ExportExcelButton';
import { HiQueueList } from 'react-icons/hi2';
import { MRT_Localization_ES } from 'material-react-table/locales/es';
import RefreshIcon from '@mui/icons-material/Refresh';
import type { Shift } from '../models/shift-model';
import { useReorderShifts } from '../hooks/useReorderShifts';
import { useShiftColumns } from '../hooks/useShiftColumns';
import { useShiftQueries } from '../hooks/useShiftQueries';
import { useEffect, useState } from 'react';
import odooApi from '@/api/odoo-api';
import { DateRangePicker } from 'rsuite';
import AsignacionViajeModal from '../outlets/AsignarViaje';

const ShiftsPage = () => {
  const now = new Date();
  const firstDay = new Date(now.getFullYear(), now.getMonth(), 1);
  const lastDay = new Date(now.getFullYear(), now.getMonth() + 1, 0);
  const [range, setRange] = useState<[Date, Date]>([firstDay, lastDay]);
  const [open, setOpen] = useState<boolean>(false);

  type KmData = {
    total_km: number | null;
    travels_full: number | null;
    travels_single: number | null;
  };

  const [kmByKey, setKmByKey] = useState<Record<string, KmData>>({});

  const navigate = useNavigate();
  const { columns } = useShiftColumns(kmByKey);
  const {
    shiftQuery: { data: shifts, isFetching, refetch },
  } = useShiftQueries();

  const shiftsData = shifts ?? [];
  const { data, handleRowOrderChange, saveChanges } = useReorderShifts(
    shiftsData,
  );

  const location = useLocation();
  const isCrearOpen = location.pathname.startsWith('/turnos/crear');
  const isDetailsOpen = location.pathname.startsWith('/turnos/detalles');
  const isHistoryOpen = location.pathname.startsWith('/turnos/historial-asignado');
  const isActividadOpen = location.pathname.startsWith('/turnos/actividad');

  const Descargnado = location.pathname.startsWith('/turnos/unidades-descargando');
  const Bajando = location.pathname.startsWith('/turnos/unidades-bajando');
  const Planta = location.pathname.startsWith('/turnos/unidades-planta');

  useEffect(() => {
    if (!isDetailsOpen || !isHistoryOpen || !isCrearOpen || !isActividadOpen || !Descargnado || !Bajando || !Planta) {
      refetch();
    }
  }, [isDetailsOpen, isHistoryOpen, isCrearOpen, isActividadOpen, Descargnado, Bajando, Planta]);


  const onOpenDetails = (id: number) => {
    navigate(`/turnos/detalles/${id}`);
  };

  useEffect(() => {
    if (!data || data.length === 0) return;

    const payload = data.map(s => ({
      shift: s.shift,
      driver_id: s.driver.id,
    }));

    const fetchKmBatch = async () => {
      try {
        const res = await odooApi.post(
          '/shifts/km-batch',
          payload, // 👈 el BODY ES SOLO la lista
          {
            params: {
              date_start: range[0].toISOString().slice(0, 10),
              date_end: range[1].toISOString().slice(0, 10),
            },
          }
        );
        const result = await res.data;
        setKmByKey(result);
      } catch (error) {
        console.error('Error obteniendo km batch', error);
      }
    };

    fetchKmBatch();
  }, [data]);

  const table = useMaterialReactTable<Shift>({
    // DATA
    columns,
    data: data,
    localization: MRT_Localization_ES,
    enableStickyHeader: true,
    autoResetPageIndex: false,
    // PAGINATION, FILTERS, SORTING
    enableRowActions: false,
    enableRowOrdering: true,
    enableSorting: false,
    enableGrouping: true,
    enableDensityToggle: false,
    enableFullScreenToggle: false,
    columnFilterDisplayMode: 'subheader',
    getRowId: (row) => String(row.id),
    // STATE
    initialState: {
      showColumnFilters: true,
      showGlobalFilter: true,
      density: 'compact',
      pagination: { pageSize: 100, pageIndex: 0 },
      columnPinning: {
        right: ['mrt-row-actions'],
      },
    },
    state: {
      showProgressBars: isFetching,
    },
    // CUSTOMIZATIONS
    // renderRowActionMenuItems: ({ row }) =>
    //   getRowActionMenuItems(row.original),
    muiTableBodyRowProps: ({ row }) => ({
      onDoubleClick: () => onOpenDetails(row.original.id),
      sx: { cursor: 'pointer' },
    }),
    muiRowDragHandleProps: ({ table, row }) => ({
      disabled: row.original.locked,
      onDragEnd: () => {
        const { draggingRow, hoveredRow } = table.getState();
        handleRowOrderChange(draggingRow, hoveredRow);
        saveChanges();
      },
    }),
    renderTopToolbarCustomActions: () => (
      <div className="w-full flex flex-wrap items-center justify-between gap-x-3 gap-y-2 py-1">

        {/* Título */}
        <h1 className="text-lg font-semibold tracking-tight text-white whitespace-nowrap">
          Control de turnos
        </h1>

        {/* Acciones y navegación */}
        <div className="flex flex-wrap items-center gap-1.5">

          <Button
            color="primary"
            radius="md"
            size="sm"
            startContent={<i className="bi bi-plus-circle" />}
            onPress={() => navigate('/turnos/crear')}
          >
            Ingresar turno
          </Button>

          <Button
            variant="bordered"
            className="text-white"
            radius="md"
            size="sm"
            startContent={<HiQueueList />}
            onPress={() => navigate('/turnos/cola')}
          >
            Cola
          </Button>

          <Button
            variant="bordered"
            className="text-white"
            color="default"
            radius="md"
            size="sm"
            startContent={<i className="bi bi-clock-history" />}
            onPress={() => navigate('/turnos/historial-asignado')}
          >
            Historial
          </Button>

          <Button
            variant="bordered"
            className="text-white"
            color="default"
            radius="md"
            size="sm"
            startContent={<i className="bi bi-activity" />}
            onPress={() => navigate('/turnos/actividad')}
          >
            Actividad
          </Button>

          <Button
            variant="bordered"
            className="text-white"
            radius="md"
            size="sm"
            onPress={() => setOpen(true)}
          >
            Asignar viajes
          </Button>

          {/* Filtro */}
          <div className="flex items-center gap-1">
            <DateRangePicker
              value={range}
              onChange={(value) => {
                if (value && value.length === 2) {
                  setRange(value as [Date, Date]);
                  refetch();
                }
              }}
              placeholder="Rango de fechas"
              format="yyyy-MM-dd"
              size="sm"
            />
          </div>

          <ExportExcelButton
            size="small"
            color="inherit"
            onClick={() => exportTo.exportData(data)}
          />

          <Tooltip arrow title="Actualizar">
            <IconButton
              color="error"
              size="small"
              onClick={() => refetch()}
            >
              <RefreshIcon fontSize="small" />
            </IconButton>
          </Tooltip>

        </div>
      </div>
    ),
    muiTopToolbarProps: {
      sx: {
        background: 'linear-gradient(90deg, #002887 0%, #0059b3 100%)',
        color: 'white',
        '& .MuiSvgIcon-root': {
          color: 'white',   // 🎨 iconos en blanco
        },
        '& .MuiButton-root': {
          color: 'white',   // texto de botones en blanco
        },
        '& .MuiInputBase-root': {
          color: 'white',   // texto del buscador
        },
        '& .MuiInputBase-root .MuiSvgIcon-root': {
          color: 'white',   // icono de lupa en blanco
        },
      },
    },
    muiTableContainerProps: {
      sx: {
        height: 'calc(100vh - 230px)',
      },
    },
    muiTablePaperProps: {
      elevation: 0,
      sx: {
        borderRadius: '0',
      },
    },
    defaultColumn: {
      muiTableHeadCellProps: {
        sx: {
          fontFamily: 'Inter',
          fontWeight: 'Bold',
          fontSize: '14px',
        },
      },
      muiTableBodyCellProps: ({ row }) => ({
        sx: {
          fontFamily: 'Inter',
          fontWeight: 'normal',
          fontSize: '12px',
          padding: '2px',

          backgroundColor:
            row.original.permisos && row.original.permisos.length > 0
              ? '#FFCDD2'
              : 'inherit',
        },
      }),
    },
  });

  return (
    <>
      <MaterialReactTable table={table} />
      <Outlet />
      <AsignacionViajeModal open={open} setOpen={setOpen} shift={null}></AsignacionViajeModal>
    </>
  );
};

export default ShiftsPage;

const exportConf: ExportConfig<Shift> = {
  fileName: 'Turnos',
  withDate: true,
  columns: [
    { accessorFn: (data) => data.shift, header: 'Turno', columnWidth: 50 },
    { accessorFn: (data) => data.driver.name, header: 'Operador' },
    { accessorFn: (data) => data.driver.modality, header: 'Licencia' },
    {
      accessorFn: (data) => (data.driver.isDangerous ? 'SI' : 'NO'),
      header: 'Peligroso',
    },
    { accessorFn: (data) => data.vehicle.name, header: 'Unidad' },
    {
      accessorFn: (data) => data.arrivalAt.format('DD/MM/YYYY hh:mm A'),
      header: 'Llegada',
    },
    { accessorFn: (data) => data.maneuver1, header: 'Maniobra #1' },
    { accessorFn: (data) => data.maneuver2, header: 'Maniobra #2' },
    { accessorFn: (data) => data.comments, header: 'Comentarios' },
  ],
};

const exportTo = new ExportToExcel(exportConf);

