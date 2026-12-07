import { Button, Chip } from '@heroui/react';
import {
  MRT_Cell,
  MRT_ColumnDef,
  MaterialReactTable,
  useMaterialReactTable,
} from 'material-react-table';
import { useMemo } from 'react';
import Box from '@mui/material/Box';
import { MRT_Localization_ES } from 'material-react-table/locales/es';
import { exportToCSV } from '@/phicargo/utils/export';
import { useAsignaciones } from './hooks/useAsignaciones';
import { Asignaciones } from './types/asignaciones';

const ContactosCelularesEmpleados = () => {

  const { data, isLoading, refetch, isFetching, isError } = useAsignaciones();

  const columns = useMemo<MRT_ColumnDef<Asignaciones>[]>(
    () => [
      {
        accessorKey: 'nombre_empleado',
        header: 'Empleado',
        Cell: ({ cell }) => (
          <strong>{String(cell.getValue() ?? '').toUpperCase()}</strong>
        ),
      },
      { accessorKey: 'departamento', header: 'Departamento' },
      { accessorKey: 'puesto', header: 'Puesto' },
      {
        accessorKey: 'numero',
        header: 'Número celular',
        Cell: ({ cell }: { cell: MRT_Cell<Asignaciones> }) => {
          const numero = cell.getValue<number>();

          return (
            <Chip color="success" size="sm" className='text-white'>
              {numero}
            </Chip>
          );
        },
      },
    ],
    [],
  );

  const table = useMaterialReactTable({
    columns,
    data: data ?? [],
    enableGrouping: true,
    enableGlobalFilter: true,
    enableFilters: true,
    localization: MRT_Localization_ES,
    state: { showProgressBars: isFetching && !isLoading, showAlertBanner: isError, },
    initialState: {
      showGlobalFilter: true,
      density: 'compact',
      pagination: { pageIndex: 0, pageSize: 80 },
      showColumnFilters: true,
    },
    muiTableBodyRowProps: () => ({
      style: {
        cursor: 'pointer',
      },
    }),
    muiTableHeadCellProps: {
      sx: {
        fontFamily: 'Inter',
        fontWeight: 'Bold',
        fontSize: '14px',
      },
    },
    muiTablePaperProps: {
      elevation: 0,
      sx: {
        borderRadius: '0',
      },
    },
    muiTableContainerProps: {
      sx: {
        maxHeight: 'calc(100vh - 180px)',
      },
    },
    muiTableBodyCellProps: ({ row }) => {
      return {
        sx: {
          backgroundColor: row.subRows?.length
            ? '#0456cf'
            : row.index % 2 === 0
              ? '#FFFFFF'
              : '#F8F9FA',
          color: row.subRows?.length ? '#FFFFFF' : '#000000',
          fontFamily: 'Inter',
          fontWeight: 'normal',
          fontSize: '12px',
          padding: '4px 8px'
        },
      };
    },
    renderTopToolbarCustomActions: () => (
      <Box
        sx={{
          display: 'flex',
          gap: '16px',
          padding: '8px',
          flexWrap: 'wrap',
        }}
      >
        <h1
          className="tracking-tight font-semibold lg:text-3xl bg-gradient-to-r from-[#0b2149] to-[#002887] text-transparent bg-clip-text"
        >
          Líneas telefónicas
        </h1>
        <Button
          color='success'
          className='text-white'
          startContent={<i className="bi bi-file-earmark-excel"></i>}
          onPress={() => exportToCSV(data ?? [], columns, "lineas_empleados.csv")}
          radius='md'
          size='sm'
        >Exportar
        </Button>
        <Button
          color='primary'
          className='text-white'
          startContent={<i className="bi bi-arrow-clockwise"></i>}
          onPress={() => refetch()}
          radius='md'
          size='sm'
        >Refrescar
        </Button>
      </Box>
    ),
  });

  return (<MaterialReactTable table={table} />

  );
};

export default ContactosCelularesEmpleados;

