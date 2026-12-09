import {
  MRT_Row,
  MaterialReactTable,
  useMaterialReactTable,
} from 'material-react-table';
import { useEffect, useMemo, useState } from 'react';
import { Box } from '@mui/material';
import { Checkbox } from '@mui/material';
import odooApi from '@/api/odoo-api';
import toast from 'react-hot-toast';
import { AssetImage } from '../utils/asset';

type Estatus = {
  id_estatus: number;
  monitoreo: boolean;
  operador: boolean;
  es_justificante: boolean;
  imagen: string;
};

const EstatusOperativos = ({ }) => {

  const [data, setData] = useState<Estatus[]>([]);
  const [isLoading, setLoading] = useState(false);

  const fetchData = async () => {

    try {
      setLoading(true);
      const response = await odooApi.get('/estatus_operativos/');
      setData(response.data);
      setLoading(false);
    } catch (error) {
      setLoading(false);
      console.error('Error al obtener los datos:', error);
    }
  };

  const cambiarPermiso = async (id_estatus: number, columna: String, estado: String) => {
    try {
      setLoading(true);
      const response = await odooApi.post(`/estatus_operativos/cambiar_permisos/?id_estatus=${String(id_estatus)}&columna=${columna}&estado=${estado}`);
      setLoading(false);
      if (response.data.success === true) {
        fetchData();
      } else {
      }
    } catch (error: any) {
      setLoading(false);
      toast.error('Error al obtener los datos: ' + error);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const columns = useMemo(
    () => [
      {
        accessorKey: 'id_estatus',
        header: 'ID Estatus',
      },
      {
        accessorKey: 'imagen',
        header: 'Icono',
        Cell: ({ row }: { row: MRT_Row<Estatus> }) => {
          const imagen = row.original.imagen;

          return (
            <AssetImage
              ruta={`trafico/estatus_operativos/${imagen}`}
              className="h-[45px] w-[45px] object-contain"
            />
          );
        },
      },
      {
        accessorKey: 'nombre_estatus',
        header: 'Nombre Estatus',
      },
      {
        accessorKey: 'tipo',
        header: 'Tipo',
      },
      {
        accessorKey: 'monitoreo',
        header: 'Monitoreo',
        Cell: ({ row }) => {
          const id_estatus = row.original.id_estatus;
          const isChecked = row.original.monitoreo;

          const handleCheckboxClick = (event: any) => {
            const isCheckedNow = event.target.checked;
            cambiarPermiso(id_estatus, 'monitoreo', isCheckedNow);
          };

          return (
            <Checkbox
              checked={isChecked}
              onChange={handleCheckboxClick}
            />
          );
        },
      },
      {
        accessorKey: 'operador',
        header: 'Operador',
        Cell: ({ row }) => {
          const id_estatus = row.original.id_estatus;
          const isChecked = row.original.operador;

          const handleCheckboxClick = (event: any) => {
            const isCheckedNow = event.target.checked;
            cambiarPermiso(id_estatus, 'operador', isCheckedNow);
          };

          return (
            <Checkbox
              checked={isChecked}
              onChange={handleCheckboxClick}
            />
          );
        },
      },
      {
        accessorKey: 'es_justificante',
        header: 'Es justificable en salidas/llegadas tarde',
        Cell: ({ row }) => {
          const id_estatus = row.original.id_estatus;
          const isChecked = row.original.es_justificante;

          const handleCheckboxClick = (event: any) => {
            const isCheckedNow = event.target.checked;
            cambiarPermiso(id_estatus, 'es_justificante', isCheckedNow);
          };

          return (
            <Checkbox
              checked={isChecked}
              onChange={handleCheckboxClick}
            />
          );
        },
      },
      {
        accessorKey: 'tipo_justificante',
        header: 'Tipo de justificante',
      },
    ],
    []
  );

  const table = useMaterialReactTable({
    columns,
    data,
    enableGrouping: true,
    enableGlobalFilter: true,
    enableFilters: true,
    state: { showProgressBars: isLoading },
    enableColumnPinning: true,
    enableStickyHeader: true,
    columnResizeMode: "onEnd",
    initialState: {
      showColumnFilters: true,
      showGlobalFilter: true,
      density: 'compact',
      pagination: { pageIndex: 0, pageSize: 80 },
    },
    muiTablePaperProps: {
      elevation: 0,
      sx: {
        borderRadius: '0',
      },
    },
    muiTableHeadCellProps: {
      sx: {
        fontFamily: 'Inter',
        fontWeight: 'Bold',
        fontSize: '14px',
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
          padding: '1px 4px'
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
      </Box>
    ),
  });

  return (<><MaterialReactTable table={table} /></>);

};

export default EstatusOperativos;
