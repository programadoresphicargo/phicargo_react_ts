import {
  MRT_ColumnDef,
  MRT_RowSelectionState,
  MaterialReactTable,
  useMaterialReactTable,
} from 'material-react-table';
import { useEffect, useMemo, useState } from 'react';
import { Box } from '@mui/material';
import { Button } from "@heroui/react"
import { MRT_Localization_ES } from 'material-react-table/locales/es';
import odooApi from '@/api/odoo-api';
import { Equipo, LineaSolicitud, SolicitudEquipo } from '../types/type';
import { Control, UseFieldArrayAppend, useWatch } from 'react-hook-form';

interface Props {
  control: Control<SolicitudEquipo>;
  onClose: () => void;
  append: UseFieldArrayAppend<SolicitudEquipo, 'lineas'>;
  tipo: string;
}

const TablaProductosDetalle = ({ onClose, tipo, append, control }: Props) => {

  const [dataEquipos, setDataEquipo] = useState<Equipo[]>([]);
  const [isLoading, setLoading] = useState<boolean>(false);
  const [rowSelection, setRowSelection] = useState<MRT_RowSelectionState>({});
  const data = useWatch({
    control,
  });
  const fetchData = async () => {
    try {
      setLoading(true);
      const response = await odooApi.get<Equipo[]>('/tms_travel/inventario_equipo/');
      const filtrados = response.data.filter(item => item.x_tipo === tipo);
      setDataEquipo(filtrados);
      setLoading(false);
    } catch (error) {
      console.error('Error al obtener los datos:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const columns = useMemo<MRT_ColumnDef<Equipo>[]>(
    () => [
      { accessorKey: 'x_name', header: 'Nombre' },
      { accessorKey: 'create_date', header: 'Fecha creación' },
      { accessorKey: 'x_tipo', header: 'Tipo' },
    ],
    [],
  );

  const table = useMaterialReactTable({
    columns,
    data: dataEquipos,
    enableRowSelection: true, // 👈 habilitar checkboxes
    onRowSelectionChange: setRowSelection,
    state: { showProgressBars: isLoading, rowSelection }, // 👈 conectar estado
    enableGrouping: true,
    enableGlobalFilter: true,
    enableFilters: true,
    enableColumnPinning: true,
    enableStickyHeader: true,
    positionGlobalFilter: "right",
    localization: MRT_Localization_ES,
    columnResizeMode: "onEnd",
    initialState: {
      showGlobalFilter: true,
      density: 'compact',
      expanded: true,
      showColumnFilters: true,
      pagination: { pageIndex: 0, pageSize: 80 },
    },
    muiTablePaperProps: {
      elevation: 0,
      sx: { borderRadius: '0' },
    },
    muiTableHeadCellProps: {
      sx: { fontFamily: 'Inter', fontWeight: 'Bold', fontSize: '14px' },
    },
    muiTableContainerProps: {
      sx: { maxHeight: 'calc(100vh - 300px)' },
    },
    muiTableBodyCellProps: ({ row }) => ({
      sx: {
        backgroundColor: row.subRows?.length
          ? '#0456cf'
          : row.index % 2 === 0
            ? '#FFFFFF'
            : '#F8F9FA',
        fontFamily: 'Inter',
        fontWeight: 'normal',
        fontSize: '12px',
        padding: '2px 4px',
        color: row.subRows?.length ? '#FFFFFF' : '#000000',
      },
    }),
    renderTopToolbarCustomActions: ({ table }) => (
      <Box
        sx={{ display: 'flex', gap: '16px', padding: '8px', flexWrap: 'wrap' }}
      >
        <h1
          className="tracking-tight font-semibold lg:text-2xl bg-gradient-to-r from-[#0b2149] to-[#002887] text-transparent bg-clip-text"
        >
          Productos
        </h1>

        <Button
          radius='md'
          className="text-white"
          startContent={<i className="bi bi-arrow-clockwise"></i>}
          color="primary"
          onPress={() => fetchData()}
          size='sm'
        >
          Actualizar
        </Button>

        <Button
          radius='md'
          size='sm'
          className="text-white"
          color="success"
          isDisabled={Object.keys(rowSelection).length === 0} // deshabilitado si no hay selección
          onPress={() => {
            const selectedRows = table.getSelectedRowModel().rows;
            const nuevas: LineaSolicitud[] = selectedRows.map((row) => ({
              id: -(Date.now() + Math.floor(Math.random() * 1000)),
              x_solicitud_id: data.id,
              x_producto_id: row.original.id,
              x_name: row.original.x_name,
              x_tipo_entrega: 'asignacion',
              x_cantidad_solicitada: 1,
              x_cantidad_devuelta: 0,
            }));

            append(nuevas);
            setRowSelection({}); // limpiar selección
            onClose(); // cerrar modal si quieres
          }}
        >
          Agregar a solicitud
        </Button>
      </Box>
    ),
  });

  return <MaterialReactTable table={table} />;
};

export default TablaProductosDetalle;
