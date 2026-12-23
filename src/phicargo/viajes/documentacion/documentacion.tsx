import { Button, Link } from "@heroui/react";
import {
  MRT_Row,
  MaterialReactTable,
  useMaterialReactTable,
} from 'material-react-table';
import React, { useContext, useEffect, useMemo, useState } from 'react';
import { Box, DialogActions, Divider } from '@mui/material';
import Dialog from '@mui/material/Dialog';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';
import FormularioDocumentacion from './formulario';
import { ViajeContext } from '../context/viajeContext';
import odooApi from '@/api/odoo-api';
import { toast } from 'react-toastify';
import FormularioCorte from "./corte_estadias";
import OneDriveViewer from "./viewer";
import { MRT_Localization_ES } from 'material-react-table/locales/es';
import { OpenArchive } from "@/phicargo/utils/functions";

export type Documentacion = {
  id_onedrive: string;
  filename: string;
};

const Documentacion = ({ }) => {

  const { id_viaje } = useContext(ViajeContext);
  const [data, setData] = useState([]);
  const [isLoading, setLoading] = useState(false);
  const [idOnedrive, setOnedrive] = useState('');

  const fetchData = async () => {
    try {
      setLoading(true);
      const response = await odooApi.get('/archivos/tms_travel/' + id_viaje);
      setData(response.data);
      setLoading(false);
    } catch (error: any) {
      console.log(error.response?.data?.detail);
      toast.error(
        error.response?.data?.detail ?? "Ocurrió un error"
      );
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const obtenerUrlPublico = async (idOnedrive: string) => {
    try {
      const response = await odooApi.get('/onedrive/generate_link/' + idOnedrive);
      if (response.data.url) {
        window.open(response.data.url, '_blank');
      } else {
        toast.error('No se pudo obtener el enlace del archivo.' + response.data);
      }
    } catch (error: any) {
      console.log(error.response?.data?.detail);
      toast.error(
        error.response?.data?.detail ?? "Ocurrió un error"
      );
    }
  };

  const columns = useMemo(
    () => [
      {
        accessorKey: 'filename',
        header: 'Nombre del archivo',
      },
      {
        accessorKey: 'tipo_archivo',
        header: 'Tipo de documento',
      },
      {
        accessorKey: 'nombre_usuario',
        header: 'Usuario',
      },
      {
        accessorKey: 'id_onedrive',
        header: 'Onedrive ID',
      },
      {
        accessorKey: 'fecha_creacion',
        header: 'Fecha de subida',
      },
      {
        accessorKey: 'ver',
        header: 'Ver',
        Cell: ({ row }: { row: MRT_Row<Documentacion> }) => (
          <Button
            color='primary'
            size="sm"
            onPress={() => obtenerUrlPublico(row.original.id_onedrive)}
            radius="md"
          >
            Ver archivo
          </Button>
        ),
      },
      {
        accessorKey: 'visualizar',
        header: 'Visualizar',
        Cell: ({ row }: { row: MRT_Row<Documentacion> }) => (
          <Button
            size="sm"
            color='danger'
            onPress={() => handleClickOpenV(row.original.id_onedrive)}
            radius="md"
          >
            Visualizar
          </Button>
        ),
      },
    ],
    [],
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
    localization: MRT_Localization_ES,
    initialState: {
      showColumnFilters: true,
      density: 'compact',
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
    muiTableContainerProps: {
      sx: {
        borderRadius: '8px',
        overflow: 'hidden',
      },
    },

    renderTopToolbarCustomActions: () => (
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          width: '100%',
          gap: 2,
          flexWrap: 'wrap',
          px: 1,
          py: 0.5,
        }}
      >
        {/* Título */}
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
          <Box
            sx={{
              width: 4,
              height: 28,
              borderRadius: 2,
              bgcolor: '#1d4ed8',
            }}
          />

          <Box>
            <h1 className="text-lg font-bold tracking-tight text-slate-800">
              Documentación
            </h1>
            <span className="text-xs text-slate-500">
              Gestión de documentos del viaje
            </span>
          </Box>
        </Box>

        {/* Acciones */}
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            gap: 1,
            flexWrap: 'wrap',
          }}
        >
          <Button
            color="primary"
            radius="md"
            size="sm"
            onPress={handleClickOpen}
            startContent={<i className="bi bi-plus-lg text-xs" />}
          >
            Nuevo documento
          </Button>

          <Box
            sx={{
              width: '1px',
              height: 26,
              bgcolor: '#e2e8f0',
              mx: 0.5,
            }}
          />

          <Button
            radius="md"
            size="sm"
            variant="flat"
            color="default"
            startContent={<i className="bi bi-clipboard-check text-sm" />}
            onPress={() => OpenArchive(`/checklist/pdf/${id_viaje}`)}
          >
            Checklist
          </Button>

          <Button
            radius="md"
            size="sm"
            variant="flat"
            color="warning"
            startContent={<i className="bi bi-shield-check text-sm" />}
            onPress={() => OpenArchive(`/checklist/18puntos/pdf/${id_viaje}`)}
          >
            Inspección vigilancia
          </Button>

          <Button
            radius="md"
            size="sm"
            variant="flat"
            color="secondary"
            startContent={<i className="bi bi-eye text-sm" />}
            onPress={() => OpenArchive(`/tms_travel/revision_ocular/bitacoras/pdf/${id_viaje}`)}
          >
            Revisión ocular
          </Button>

          <Button
            radius="md"
            size="sm"
            variant="flat"
            color="success"
            startContent={<i className="bi bi-clock-history text-sm" />}
            onPress={() => OpenArchive(`/tms_travel/horas_servicio/pdf/${id_viaje}`)}
          >
            Horas de servicio
          </Button>

          <Button
            radius="md"
            size="sm"
            variant="flat"
            color="danger"
            startContent={<i className="bi bi-calculator text-sm" />}
            onPress={() => setOpenCorte(true)}
          >
            Corte parcial
          </Button>
        </Box>
      </Box>
    ),
  });

  const [open, setOpen] = React.useState(false);

  const handleClickOpen = () => {
    setOpen(true);
  };

  const handleClose = () => {
    setOpen(false);
    fetchData();
  };

  const [openCorte, setOpenCorte] = React.useState(false);

  const handleCloseCorte = () => {
    setOpenCorte(false);
  };

  const [openV, setOpenV] = React.useState(false);

  const handleClickOpenV = async (idOnedrive: string) => {
    setOnedrive(idOnedrive);
    setOpenV(true);
  };

  const handleCloseV = () => {
    setOpenV(false);
  };
  return (
    <>
      <MaterialReactTable table={table} />

      <Dialog
        open={open}
        keepMounted
        onClose={handleClose}
        fullWidth
        maxWidth="md"
        slotProps={{
          paper: {
            sx: {
              borderRadius: "12px",
            },
          },
        }}
      >
        <DialogTitle sx={{
          background: "linear-gradient(90deg, #002887 0%, #0059b3 100%)",
          color: "white",
          fontFamily: "Inter",
        }}>{"Envío de documentos"}
        </DialogTitle>
        <Divider></Divider>
        <DialogContent>
          <FormularioDocumentacion onClose={handleClose}></FormularioDocumentacion>
        </DialogContent>
        <DialogActions>
          <Button autoFocus onPress={handleClose} radius="md" size="sm">
            Cerrar
          </Button>
        </DialogActions>
      </Dialog>

      <OneDriveViewer open={openV} onClose={handleCloseV} id_onedrive={idOnedrive} />

      <FormularioCorte opened={openCorte} onClose={handleCloseCorte}></FormularioCorte>
    </>
  );
};

export default Documentacion;
