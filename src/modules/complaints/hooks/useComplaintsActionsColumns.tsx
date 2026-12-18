import { complaintActionStatus } from '../utilities';
import { Chip } from '@mui/material';
import type { ComplaintAction } from '../models';
import type { MRT_ColumnDef } from 'material-react-table';
import { useMemo } from 'react';


export const useComplaintsActionsColumns = () => {
  const columns = useMemo<MRT_ColumnDef<ComplaintAction>[]>(() => {
    return [
      {
        accessorKey: 'complaint_id',
        header: 'No conformidad',
        Cell: ({ cell }) => `NC-${cell.getValue<string>()}`,
      },
      {
        accessorKey: 'type',
        header: 'Tipo',
        Cell: ({ cell }) => <Chip color={cell.getValue<string>() == "plan de accion" ? "success" : "primary"} label={cell.getValue<string>().toUpperCase()} size="small" sx={{ fontFamily: 'Inter' }}></Chip>,
      },
      {
        accessorKey: 'action_plan',
        header: 'Descripción',
      },
      {
        accessorKey: 'created_at',
        header: 'Fecha creación',
      },
      {
        accessorKey: 'responsible',
        header: 'Responsable',
      },
      {
        accessorKey: 'commitment_date',
        header: 'Fecha compromiso',
      },
      {
        accessorKey: 'dias_restantes',
        header: 'Días restantes',
      },
      {
        accessorKey: 'estado',
        header: 'Estado',
      },
      {
        accessorKey: 'status',
        header: 'Estatus',
        Cell: ({ row }) => {
          const status = row.original.status;
          return (
            <Chip
              label={complaintActionStatus.getLabel(status)}
              color={complaintActionStatus.getColor(status)}
              size="small"
              sx={{ fontFamily: 'Inter' }}
            />
          );
        },
      },
    ];
  }, []);

  return columns;
};

