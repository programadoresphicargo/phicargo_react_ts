import {
  MRT_Cell,
  MaterialReactTable,
  useMaterialReactTable,
} from 'material-react-table';
import { useMemo, useState } from 'react';
import AppBar from '@mui/material/AppBar';
import { Button } from '@heroui/react';
import Dialog from '@mui/material/Dialog';
import FormEmpresa from './form';
import Toolbar from '@mui/material/Toolbar';
import Typography from '@mui/material/Typography';
import { Box } from '@mui/material';
import { MRT_Localization_ES } from 'material-react-table/locales/es';
import { UseFormSetValue } from 'react-hook-form';
import { Acceso } from '../form';
import { EmpresaVisitante } from '../types/types';
import { useEmpresasVisitantes } from './hooks/useEmpresas';

type Props = {
  open: boolean,
  handleClose: () => void;
  setValue: UseFormSetValue<Acceso>;
};

const ListadoEmpresas: React.FC<Props> = ({
  open,
  handleClose,
  setValue
}) => {

  const [openFormulario, setOpenForm] = useState(false);

  const handleClickOpenForm = () => {
    setOpenForm(true);
  };

  const handleCloseForm = () => {
    setOpenForm(false);
  };

  const { data = [], isFetching, refetch } = useEmpresasVisitantes();

  const columns = useMemo(
    () => [
      {
        accessorKey: 'empresa',
        header: 'Empresa',
        Cell: ({ cell }: { cell: MRT_Cell<EmpresaVisitante> }) => cell.getValue<string>()?.toUpperCase(),
      },
      {
        accessorKey: 'fecha_creacion',
        header: 'Creación',
        Cell: ({ cell }: { cell: MRT_Cell<EmpresaVisitante> }) => cell.getValue<string>()?.toUpperCase(),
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
    localization: MRT_Localization_ES,
    state: { showProgressBars: isFetching },
    enableColumnPinning: true,
    enableStickyHeader: true,
    columnResizeMode: "onEnd",
    initialState: {
      showColumnFilters: true,
      density: 'compact',
      pagination: { pageIndex: 0, pageSize: 80 },
    },
    muiTablePaperProps: {
      elevation: 0,
      sx: {
        borderRadius: '0',
      },
    },
    muiTableBodyRowProps: ({ row }) => ({
      onClick: () => {
        if (row.subRows?.length) {
        } else {
          setValue("id_empresa", row.original.id_empresa);
          setValue("empresa", row.original.empresa);
          handleClose();
        }
      },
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
          fontSize: '14px',
          padding: '4px 8px'
        },
      };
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
        <Button color='primary' onPress={handleClickOpenForm} radius='md' size='sm'>Nueva empresa</Button>
        <Button color='success' onPress={() => refetch()} radius='md' className='text-white' size='sm'>Recargar</Button>
      </Box>
    ),
  });

  return (<>

    <Dialog
      open={open}
      onClose={handleClose}
      fullWidth
      maxWidth="md"
    >
      <AppBar
        sx={{
          background: 'linear-gradient(90deg, #0b2149, #002887)',
          position: 'relative',
          padding: '0 16px'
        }}
        elevation={0}>
        <Toolbar>
          <Typography sx={{ ml: 2, flex: 1, fontFamily: 'Inter' }} variant="h6" component="div">
            Registro de empresas
          </Typography>
          <Button autoFocus onClick={handleClose} radius='md' size='sm' variant='bordered' className='text-white'>
            Cerrar
          </Button>
        </Toolbar>
      </AppBar>
      <MaterialReactTable table={table} />
    </Dialog>

    <FormEmpresa open={openFormulario} handleClose={handleCloseForm}></FormEmpresa>

  </>
  );

};

export default ListadoEmpresas;
