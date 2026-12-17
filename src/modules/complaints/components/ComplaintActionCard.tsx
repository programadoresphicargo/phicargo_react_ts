import { Chip } from '@mui/material';
import type { ComplaintAction } from '../models';
import { UpdateActionStatusOptions } from './complaint-edition/UpdateActionStatusOptions';
import { complaintActionStatus } from '../utilities';
import dayjs from 'dayjs';

interface Props {
  action: ComplaintAction;
}

export const ComplaintActionCard = ({ action }: Props) => {
  return (
    <div className="mx-2 rounded-lg border border-default-200 bg-content1 px-3 py-2.5 hover:border-primary-300 transition-colors">

      {/* Encabezado */}
      <div className="flex items-center justify-between gap-2">

        <div className="flex min-w-0 items-center gap-2">
          <i className="bi bi-person-circle text-default-400"></i>

          <h3 className="truncate text-sm font-semibold uppercase text-foreground">
            {action.responsible}
          </h3>

          <Chip
            label={complaintActionStatus.getLabel(action.status)}
            color={complaintActionStatus.getColor(action.status)}
            variant="outlined"
            size="small"
          />
        </div>

        <div className="shrink-0">
          <UpdateActionStatusOptions actionId={action.id} />
        </div>

      </div>

      {/* Acción */}
      <p className="mt-2 text-sm text-default-700 whitespace-pre-wrap leading-snug">
        {action.action_plan}
      </p>

      {/* Información */}
      <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1">

        <span className="text-xs text-primary font-medium">
          <i className="bi bi-tag mr-1"></i>
          {action.type}
        </span>

        <span className="text-xs text-default-500">
          <i className="bi bi-calendar-event mr-1"></i>
          Compromiso: {action.commitment_date
            ? dayjs(action.commitment_date).format('DD/MM/YYYY')
            : 'Sin fecha'}
        </span>

      </div>

      {/* Pie */}
      <div className="mt-2 border-t border-default-100 pt-2">
        <span className="text-xs text-default-400">
          <i className="bi bi-person-check mr-1"></i>
          {action.createdBy?.name ?? ""}
          <span className="mx-1.5">·</span>
          {action.createdAt?.format('DD/MM/YYYY') ?? ""}
        </span>
      </div>

    </div>
  );
};
