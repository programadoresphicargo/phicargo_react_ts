import {
  MRT_ColumnDef,
  MaterialReactTable,
  useMaterialReactTable,
} from 'material-react-table';
import React, { useMemo } from 'react';
import { Box } from '@mui/material';
import { Button } from "@heroui/react"
import { MRT_Localization_ES } from 'material-react-table/locales/es';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import ReservasDetalle from '../reservas';
import TablaProductosDetalle from './tabla_productos';
import { Control, UseFormSetValue, useFieldArray, useWatch } from 'react-hook-form';
import { LineaSolicitud, SolicitudEquipo } from '../types/type';

interface Props {
  control: Control<SolicitudEquipo>;
  setValue: UseFormSetValue<SolicitudEquipo>;
  tipo: string;
  modoEdicion: boolean;
}

const EPPSolicitados = ({ control, tipo, setValue, modoEdicion }: Props) => {

  const {
    fields,
    append,
    remove,
  } = useFieldArray({
    control,
    name: 'lineas',
    keyName: 'fieldId',
  });

  const data = useWatch({
    control,
  });

  const [open, setOpen] = React.useState(false);
  const [linea, setLinea] = React.useState<LineaSolicitud>();

  const handleClickOpen = () => {
    setOpen(true);
  };

  const handleClose = () => {
    setOpen(false);
  };

  const [open_reservas, setOpenReservas] = React.useState(false);

  const handleClickOpenReservas = (data: LineaSolicitud) => {
    setOpenReservas(true);
    setLinea(data);
  };

  const handleCloseReservas = () => {
    setOpenReservas(false);
  };

  const columns = useMemo<MRT_ColumnDef<LineaSolicitud>[]>(
    () => [
      {
        accessorKey: 'x_name',
        header: 'Nombre',
        enableEditing: false,
      },
      {
        accessorKey: 'x_tipo_entrega',
        header: 'Tipo de entrega',
        editVariant: 'select',
        editSelectOptions: ['prestamo', 'asignacion', 'Sin entrega fisica'],
        enableEditing: () =>
          modoEdicion &&
          (!data?.x_studio_estado || data.x_studio_estado === 'borrador'),

        muiEditTextFieldProps: ({ row }) => ({
          select: true,
          onBlur: (event) => {
            setValue(
              `lineas.${row.index}.x_tipo_entrega`,
              event.target.value,
              {
                shouldDirty: true,
                shouldValidate: true,
              }
            );
          },
        }),
      },
      {
        accessorKey: 'x_cantidad_solicitada',
        header: 'Cantidad solicitada',
        enableEditing: () =>
          modoEdicion &&
          (!data?.x_studio_estado || data.x_studio_estado === 'borrador'),

        muiEditTextFieldProps: ({ row }) => ({
          type: 'number',
          onBlur: (event) => {
            setValue(
              `lineas.${row.index}.x_cantidad_solicitada`,
              Number(event.target.value) || 1,
              {
                shouldDirty: true,
                shouldValidate: true,
              }
            );
          },
        }),
      },
      {
        accessorKey: 'equipo_asignado',
        header: 'Equipo asignado',
        enableEditing: false,
        Cell: ({ cell, row }) => {
          const estado = cell.getValue<string>();

          return (
            <Button
              radius='md'
              size="sm"
              color="primary"
              className="text-white"
              onPress={() => handleClickOpenReservas(row.original)} // puedes pasar datos de la fila si lo necesitas
            >
              {estado || 'Pendiente por asignar'}
            </Button>
          );
        },
      },
      {
        accessorKey: 'delete',
        header: 'Borrar',
        enableEditing: false,
        Cell: ({ row }) => (
          <Button
            radius="md"
            color="danger"
            size="sm"
            onPress={() => remove(row.index)}
            isDisabled={!modoEdicion}
          >
            Eliminar
          </Button>
        ),
      }
    ],
    [modoEdicion],
  );

  const table = useMaterialReactTable({
    columns,
    data: fields,
    enableGrouping: true,
    enableGlobalFilter: true,
    enableFilters: true,
    enableEditing: true,
    editDisplayMode: "table",
    positionActionsColumn: 'last',
    enableColumnPinning: true,
    enableStickyHeader: true,
    positionGlobalFilter: "right",
    localization: MRT_Localization_ES,
    muiSearchTextFieldProps: {
      placeholder: `Buscador`,
      sx: { minWidth: '300px' },
      variant: 'outlined',
    },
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
        maxHeight: 'calc(100vh - 300px)',
      },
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
        <h2
          className="tracking-tight font-semibold lg:text-2xl bg-gradient-to-r from-[#0b2149] to-[#002887] text-transparent bg-clip-text"
        >
          Equipo solicitado
        </h2>

        <Button
          radius='md'
          size='sm'
          className='text-white'
          startContent={<i className="bi bi-plus-lg"></i>}
          color='primary'
          onPress={() => handleClickOpen()}
          isDisabled={!modoEdicion}
        >
          Añadir equipo
        </Button>

      </Box >
    ),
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
  });

  return (
    <>
      <MaterialReactTable
        table={table}
      />

      <Dialog
        open={open}
        onClose={handleClose}
        maxWidth="lg"
        fullWidth
        scroll="body">
        <DialogContent>
          <TablaProductosDetalle onClose={handleClose} tipo={tipo} append={append} control={control}></TablaProductosDetalle>
        </DialogContent>
        <DialogActions>
          <Button onPress={handleClose} size='sm' radius='md'>Cancelar</Button>
        </DialogActions>
      </Dialog>

      {linea && (
        <ReservasDetalle open={open_reservas} handleClose={handleCloseReservas} dataLinea={linea} control={control}></ReservasDetalle>
      )}

    </>
  );
};

export default EPPSolicitados;
