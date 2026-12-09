
import Timeline from '@mui/lab/Timeline';
import TimelineItem from '@mui/lab/TimelineItem';
import TimelineSeparator from '@mui/lab/TimelineSeparator';
import TimelineConnector from '@mui/lab/TimelineConnector';
import TimelineContent from '@mui/lab/TimelineContent';
import TimelineDot from '@mui/lab/TimelineDot';

import AddCircleOutlineIcon from '@mui/icons-material/AddCircleOutline';
import RemoveCircleOutlineIcon from '@mui/icons-material/RemoveCircleOutline';
import TuneIcon from '@mui/icons-material/Tune';

import Typography from '@mui/material/Typography';

import {
    Card,
    CardBody,
    CardHeader,
    Divider,
    Chip
} from '@heroui/react';

export type Historial = {
    id: number;
    fecha_movimiento: string;
    observaciones: string;
    nombre: string;
    tipo_movimiento: string;
    cantidad: number;
};

export default function HistorialStock({
    data,
}: {
    data: Historial[];
}) {
    const movementConfig: Record<
        string,
        {
            label: string;
            color: 'success' | 'danger' | 'warning' | 'default' | 'primary' | 'secondary';
            icon: React.ReactNode;
        }
    > = {
        alta: {
            label: 'Entrada',
            color: 'success',
            icon: <AddCircleOutlineIcon fontSize="small" />,
        },
        baja: {
            label: 'Salida',
            color: 'danger',
            icon: <RemoveCircleOutlineIcon fontSize="small" />,
        },
        ajuste: {
            label: 'Ajuste',
            color: 'warning',
            icon: <TuneIcon fontSize="small" />,
        },
    };

    return (
        <Card shadow="sm" className="h-full" radius="none">
            <CardHeader className="px-4 py-3 flex justify-between">
                <span className="font-semibold text-sm">
                    Historial de stock
                </span>
                <Chip
                    size="sm"
                >
                    {data.length}
                </Chip>
            </CardHeader>

            <Divider />

            <CardBody className="px-2 py-1">
                {data.length === 0 ? (
                    <div className="py-8 text-center text-gray-400 text-sm">
                        No hay movimientos registrados.
                    </div>
                ) : (
                    <Timeline
                        sx={{
                            p: 0,
                            m: 0,
                            '& .MuiTimelineItem-root:before': {
                                flex: 0,
                                padding: 0,
                            },
                        }}
                    >
                        {data.map((item, index) => {
                            const config =
                                movementConfig[item.tipo_movimiento] ??
                                movementConfig.ajuste;

                            return (
                                <TimelineItem key={item.id}>
                                    <TimelineSeparator>
                                        <TimelineDot
                                            color={
                                                config.color === 'success'
                                                    ? 'success'
                                                    : config.color === 'danger'
                                                        ? 'error'
                                                        : 'warning'
                                            }
                                            sx={{ m: 0.5, p: 0.7 }}
                                        >
                                            {config.icon}
                                        </TimelineDot>

                                        {index !== data.length - 1 && (
                                            <TimelineConnector />
                                        )}
                                    </TimelineSeparator>

                                    <TimelineContent sx={{ py: 0.5, px: 1, fontFamily: "Inter" }}>
                                        <div className="flex justify-between items-center gap-2">
                                            <span className="text-xs font-semibold text-gray-700">
                                                {item.nombre}
                                            </span>

                                            <span className="text-[10px] text-gray-400 whitespace-nowrap">
                                                {new Date(item.fecha_movimiento).toLocaleDateString()}
                                            </span>
                                        </div>

                                        <div className="flex items-center gap-2 mt-1">
                                            <Chip
                                                size="sm"
                                                color={config.color}
                                                className='text-white'
                                            >
                                                {config.label}
                                            </Chip>

                                            <Typography
                                                variant="caption"
                                                fontWeight="bold"
                                                color="text.primary"
                                                fontFamily="Inter"
                                            >
                                                {item.cantidad > 0 ? '+' : ''}
                                                {item.cantidad}
                                            </Typography>
                                        </div>

                                        {item.observaciones && (
                                            <Typography
                                                variant="caption"
                                                color="text.secondary"
                                                sx={{
                                                    display: 'block',
                                                    mt: 0.5,
                                                    lineHeight: 1.3,
                                                }}
                                            >
                                                {item.observaciones}
                                            </Typography>
                                        )}
                                    </TimelineContent>
                                </TimelineItem>
                            );
                        })}
                    </Timeline>
                )}
            </CardBody>
        </Card>
    );
}
