import {
  MRT_Cell,
  MRT_Row,
  MaterialReactTable,
  useMaterialReactTable,
} from 'material-react-table';
import { useDisclosure } from "@heroui/react";
import React, { useEffect, useMemo, useState } from 'react';
import AppBar from '@mui/material/AppBar';
import { Box } from '@mui/material';
import { Button } from "@heroui/react"
import { Chip } from "@heroui/react";
import CloseIcon from '@mui/icons-material/Close';
import DetencionesViajesActivos from '../detenciones/detenciones_modal';
import Dialog from '@mui/material/Dialog';
import EstatusDropdown from '../estatus/resumen_estatus';
import IconButton from '@mui/material/IconButton';
import { MRT_Localization_ES } from 'material-react-table/locales/es';
import Toolbar from '@mui/material/Toolbar';
import Travel from '../control/viaje';
import Typography from '@mui/material/Typography';
import ViajesActivosMasivo from '../envio_masivo/viajes_activos';
import { exportToCSV } from '../../utils/export';
import odooApi from '@/api/odoo-api';
import { toast } from 'react-toastify';
import EstatusChipInicioViaje from '../componentes/status_chip_inicio';
import EstatusChipLlegadaPlanta from '../componentes/status_chip_planta';
import NavbarTravel from '../navbar_viajes';
import WebSocketWithToast from '@/phicargo/websocket/websocket';
import { createActionColumn } from '../cuenta_espejo/column';
import { copiarHTML } from '../cuenta_espejo/cuenta_espejo';

export type Viaje = {
  id_viaje: number;
  x_status_viaje: string;
  name: string;
  ejecutivo: string;
  ultimo_envio_ejecutivo: string;
  codigo_postal: number;
  distancia_km: number;
  tiempo_estimado_horas: number;
  observacion_ubicacion: string;
};

const ViajesActivos = ({ }) => {

  const [open, setOpen] = React.useState(false);
  const [openMasivo, setMasivoOpen] = React.useState(false);
  const [idViaje, setIDViaje] = React.useState<number | null>(null);

  const handleClickOpen = () => {
    setOpen(true);
  };

  const handleClose = () => {
    setOpen(false);
    fetchData();
  };

  const handleClose2 = () => {
    setMasivoOpen(false);
    fetchData();
  };

  const [data, setData] = useState([]);
  const [isLoading, setLoading] = useState(false);

  const fetchData = async () => {
    try {
      setLoading(true);
      const response = await odooApi.get('/tms_travel/active_travels/');
      setData(response.data);
      setLoading(false);
    } catch (error) {
      console.error('Error al obtener los datos:', error);
    }
  };

  const conexionSMTP = async () => {
    try {
      const response = await odooApi.get('/fastapi_mail/validar/');
      if (response.data && response.data.status === 'success') {
        toast.success(response.data.message);
      } else {
        toast.error('Respuesta inesperada del servidor.');
        console.warn('Respuesta:', response.data);
      }
    } catch (error: any) {
      if (error.response?.data?.detail) {
        toast.error('Error conexión SMTP: ' + error.response.data.detail);
      } else if (error.message) {
        toast.error('Error conexión SMTP: ' + error.message);
      } else {
        toast.error('Error desconocido al validar conexión SMTP');
        console.error('Error desconocido:', error);
      }
    }
  };

  const updateCP = async () => {
    try {
      const response = await odooApi.get('/tms_travel/codigos_postales/obtener_coordenadas/');
      const { message, codigos_insertados, codigos_no_encontrados } = response.data;

      toast.success(
        `${message}
  CP nuevos insertados: ${codigos_insertados.length > 0 ? codigos_insertados.join(', ') : 'Ninguno'}
  CP no encontrados: ${codigos_no_encontrados.length > 0 ? codigos_no_encontrados.join(', ') : 'Ninguno'}`
      );
    } catch (error) {
      toast.error('Error desconocido: ' + error);
    }
  };

  useEffect(() => {
    fetchData();
    conexionSMTP();
    updateCP();
  }, []);

  const CuentaEspejo = (id: number) => {
    copiarHTML(id);
  };

  const columns = useMemo(
    () => [
      createActionColumn<Viaje>(CuentaEspejo),
      {
        accessorKey: 'empresa',
        header: 'Empresa',
      },
      {
        accessorKey: 'sucursal',
        header: 'Sucursal',
      },
      {
        accessorKey: 'name',
        header: 'Referencia',
        Cell: ({ cell }: { cell: MRT_Cell<Viaje> }) => {
          const Referencia = cell.getValue();

          return (
            <>
              {Referencia}
              {(
                cell.row.original.ejecutivo === 'OLIVA TORRES JESUS ANGEL ROMAN' ||
                cell.row.original.ejecutivo === 'Abraham Josué Barrientos López '
              ) && (
                  <Chip
                    size="sm"
                    color="warning"
                    className="text-white"
                  >
                    Viaje local
                  </Chip>
                )}
            </>
          );
        },
      },
      {
        accessorKey: 'x_status_viaje',
        header: 'Estado',
        Cell: ({ cell }: { cell: MRT_Cell<Viaje> }) => {
          const estatus = cell.getValue<string>();

          let badgeClass: "default" | "primary" | "success" | "warning" | "secondary" | "danger" = "default";

          if (estatus === 'ruta') {
            badgeClass = 'primary';
          } else if (estatus === 'planta') {
            badgeClass = 'success';
          } else if (estatus === 'retorno') {
            badgeClass = 'warning';
          } else if (estatus === 'resguardo') {
            badgeClass = 'secondary';
          }

          return (
            <Chip
              size="sm"
              color={badgeClass}
              className="text-white"
            >
              {estatus.charAt(0).toUpperCase() + estatus.slice(1)}
            </Chip>
          );
        },
      },
      {
        accessorKey: 'modo',
        header: 'Modalidad',
        Cell: ({ cell }: { cell: MRT_Cell<Viaje> }) => {
          const tipoMovimiento = cell.getValue<string>() || '';

          return (
            <Chip color={tipoMovimiento === 'imp' ? "warning" : "danger"} className="text-white" size="sm">
              {tipoMovimiento.charAt(0).toUpperCase() + tipoMovimiento.slice(1)}
            </Chip>
          );
        },
      },
      {
        accessorKey: 'ultimo_estatus_enviado',
        header: 'Último estatus',
        Cell: ({ cell }: { cell: MRT_Cell<Viaje> }) => (
          <EstatusDropdown
            data={cell.row.original}
          />
        ),
      },
      {
        accessorKey: 'vehiculo',
        header: 'Vehiculo',
        id: 'vehiculo',
        Cell: ({ cell }: { cell: MRT_Cell<Viaje> }) => {
          const vehiculo = cell.getValue<string>() || '';

          return (
            <Chip color={"primary"} size="sm">
              {vehiculo}
            </Chip>
          );
        },
      },
      {
        accessorKey: 'operador',
        header: 'Operador',
        Cell: ({ cell }: { cell: MRT_Cell<Viaje> }) => {
          const value = cell.getValue<string>();

          return (
            <Chip color='secondary' size='sm'>{value}</Chip>
          );
        },
      },
      {
        accessorKey: 'ruta',
        header: 'Ruta',
      },
      {
        accessorKey: 'codigo_postal',
        header: 'Distancia al punto de carga/descarga (50km/h)',
        Cell: ({ row }: { row: MRT_Row<Viaje> }) => {
          const estado = row.original.x_status_viaje;
          const distancia = row.original.distancia_km;
          const tiempo_estimado_horas = row.original.tiempo_estimado_horas;
          const observacion_ubicacion = row.original.observacion_ubicacion;
          const codigo_postal = row.original.codigo_postal;

          return (
            <Chip className="text-white" color={estado === "retorno" ? "warning" : "success"} size="sm">
              {estado === "retorno" ? <i className="bi bi-arrow-left"></i> : <i className="bi bi-arrow-right"></i>}
              {distancia !== null && distancia !== undefined ? `${distancia} km / ${tiempo_estimado_horas} hrs` : observacion_ubicacion + ' CP: ' + codigo_postal}
            </Chip>
          );
        }
      },
      {
        accessorKey: 'fecha_salida_planta',
        header: 'Salida de planta',
      },
      {
        accessorKey: 'inicio_programado',
        header: 'Inicio programado',
      },
      {
        accessorKey: 'fecha_inicio',
        header: 'Fecha inicio',
      },
      {
        accessorKey: 'mensaje_inicio_programado',
        header: 'Resultado',
        Cell: ({ cell }: { cell: MRT_Cell<Viaje> }) => <EstatusChipInicioViaje valor={cell.getValue<string>()}></EstatusChipInicioViaje>
      },
      {
        accessorKey: 'llegada_planta_programada',
        header: 'Llegada planta programada',
      },
      {
        accessorKey: 'fecha_llegada_planta',
        header: 'Llegada a planta',
      },
      {
        accessorKey: 'mensaje_llegada_planta',
        header: 'Resultado',
        Cell: ({ cell }: { cell: MRT_Cell<Viaje> }) => <EstatusChipLlegadaPlanta valor={cell.getValue<string>()}></EstatusChipLlegadaPlanta>
      },
      {
        accessorKey: 'nombre_cliente',
        header: 'Cliente',
      },
      {
        accessorKey: 'contenedores',
        header: 'Contenedores',
      },
      {
        accessorKey: 'medida',
        header: 'Medidas',
      },
      {
        accessorKey: 'tipo_armado',
        header: 'Armado',
        Cell: ({ cell }: { cell: MRT_Cell<Viaje> }) => {
          const value = cell.getValue<string>() || '';

          return (
            <Chip color={value === 'single' ? "success" : "danger"} className="text-white" size="sm">
              {value}
            </Chip>
          );
        },
      },
      {
        accessorKey: 'horas_transcurridas',
        header: 'Horas en planta',
      },
      {
        accessorKey: 'estado_estadia',
        header: 'Estado estadias',
        Cell: ({ cell }: { cell: MRT_Cell<Viaje> }) => {
          const estado = cell.getValue<string>();

          return (
            <Chip color={estado === 'Generando estadías' ? "danger" : "default"} size='sm'>
              {estado}
            </Chip>
          );
        },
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
    positionToolbarAlertBanner: "bottom",
    state: { showProgressBars: isLoading },
    enableColumnPinning: true,
    enableStickyHeader: true,
    positionGlobalFilter: "right",
    localization: MRT_Localization_ES,
    groupedColumnMode: 'remove',
    muiSearchTextFieldProps: {
      placeholder: `Buscar en ${data.length} viajes`,
      sx: { minWidth: '300px' },
      variant: 'outlined',
    },
    columnResizeMode: "onEnd",
    initialState: {
      grouping: ["sucursal"],
      showGlobalFilter: true,
      columnVisibility: {
        empresa: false,
      },
      density: 'compact',
      showColumnFilters: true,
      pagination: { pageIndex: 0, pageSize: 80 },
    },
    muiTablePaperProps: {
      elevation: 0,
      sx: {
        borderRadius: '0',
      },
    },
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
    muiTableHeadCellProps: {
      sx: {
        fontFamily: 'Inter',
        fontWeight: 'Bold',
        fontSize: '14px',
      },
    },
    muiTableContainerProps: {
      sx: {
        maxHeight: 'calc(100vh - 190px)',
      },
    },
    muiTableBodyRowProps: ({ row }) => ({
      onClick: () => {
        const isGrouped = row.getIsGrouped();
        if (isGrouped) return;

        const selection = window.getSelection()?.toString();
        if (selection) return;

        handleClickOpen();
        setIDViaje(row.original.id_viaje);
      },
    }),
    muiTableBodyCellProps: ({ row }) => {
      const ultimoEnvio = new Date(row.original.ultimo_envio_ejecutivo);
      const ahora = new Date();
      const diferenciaMs = ahora.getTime() - ultimoEnvio.getTime();
      const diferenciaHoras = diferenciaMs / (1000 * 60 * 60);

      // Si han pasado más de 1 hora, aplicar estilo
      if (diferenciaHoras > 1) {
        return {
          sx: {
            backgroundColor: row.subRows?.length
              ? '#0456cf'
              : '#c8d9ff'
            ,
            color: row.subRows?.length ? '#FFFFFF' : '#000000',
            fontFamily: 'Inter',
            fontWeight: 'normal',
            fontSize: '12px',
          }
        };
      }

      // Si no, dejar estilo por defecto
      return {
        sx: {
          backgroundColor: row.subRows?.length ? '#0456cf' : '#FFFFFF',
          color: row.subRows?.length ? '#FFFFFF' : '#000000',
          fontFamily: 'Inter',
          fontWeight: 'normal',
          fontSize: '12px',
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
          className="font-semibold lg:text-2xl"
        >
          Viajes activos
        </h1>
        <Button
          radius='md'
          className='text-white'
          startContent={<i className="bi bi-send-plus-fill"></i>}
          color='success'
          isDisabled={false}
          onPress={() => setMasivoOpen(true)}
          size='sm'
        >Envio masivo
        </Button>

        <Button
          radius='md'
          className='text-white'
          startContent={<i className="bi bi-arrow-clockwise"></i>}
          color='primary'
          isDisabled={false}
          onPress={() => {
            fetchData();
            conexionSMTP();
            updateCP();
          }}
          size='sm'
        >Refrescar
        </Button>

        <Button
          radius='md'
          color='danger'
          className='text-white'
          startContent={<i className="bi bi-sign-stop"></i>}
          onPress={() => handleOpen()} size='sm'>
          Unidades detenidas
        </Button>

        <Button
          radius='md'
          color='success'
          className='text-white'
          startContent={<i className="bi bi-file-earmark-excel"></i>}
          onPress={() => exportToCSV(data, columns, "viajes_activos.csv")}
          size='sm'>
          Exportar
        </Button>

        <Chip
          size="sm"
          style={{
            backgroundColor: '#c8d9ff'
          }}>
          Sin estatus por más de una hora
        </Chip>
      </Box >
    ),
  });

  const { isOpen, onOpen, onClose } = useDisclosure();

  const handleOpen = () => {
    onOpen();
  };

  return (
    <>
      <WebSocketWithToast></WebSocketWithToast>
      <DetencionesViajesActivos isOpen={isOpen} close={onClose}></DetencionesViajesActivos>
      <NavbarTravel></NavbarTravel>
      <MaterialReactTable table={table} />
      {idViaje !== null && (
        <Travel idViaje={idViaje} open={open} handleClose={handleClose}></Travel>
      )}
      <Dialog
        open={openMasivo}
        fullScreen={true}
        scroll='paper'
        onClose={handleClose2}
      >
        <AppBar sx={{ position: 'relative', backgroundColor: 'white' }} elevation={0}>
          <Toolbar>
            <IconButton
              edge="start"
              onClick={handleClose2}
              aria-label="close"
            >
              <CloseIcon />
            </IconButton>
            <Typography sx={{ ml: 2, flex: 1, color: 'black' }} variant="h6" component="div">
            </Typography>
            <Button autoFocus color="primary" onPress={handleClose2} size='sm' radius='md'>
              Salir
            </Button>
          </Toolbar>
        </AppBar>
        <ViajesActivosMasivo></ViajesActivosMasivo>
      </Dialog>
    </>
  );
};

export default ViajesActivos;
