
import { Card, CardBody, CardHeader, Divider } from "@heroui/react";
import Timeline from "@mui/lab/Timeline";
import TimelineItem from "@mui/lab/TimelineItem";
import TimelineSeparator from "@mui/lab/TimelineSeparator";
import TimelineConnector from "@mui/lab/TimelineConnector";
import TimelineContent from "@mui/lab/TimelineContent";
import TimelineDot from "@mui/lab/TimelineDot";

import AddCircleOutlineIcon from "@mui/icons-material/AddCircleOutline";
import CheckCircleOutlineIcon from "@mui/icons-material/CheckCircleOutline";
import ReceiptLongIcon from "@mui/icons-material/ReceiptLong";
import CancelOutlinedIcon from "@mui/icons-material/CancelOutlined";

import Typography from "@mui/material/Typography";
import { UseFormWatch } from "react-hook-form";
import { FolioCostoExtra } from "../folios/tabla";

type Props = {
    watch: UseFormWatch<FolioCostoExtra>;
};

const TimeLineCE = ({ watch }: Props) => {
    const [
        fecha_creacion,
        usuario_creacion,
        fecha_confirmacion,
        fecha_facturacion,
        usuario_cancelacion,
        motivo_cancelacion,
        fecha_cancelacion,
        usuario_facturo,
        comentarios_cancelacion,
        usuario_confirmacion,
    ] = watch([
        "fecha_creacion",
        "usuario_creacion",
        "fecha_confirmacion",
        "fecha_facturacion",
        "usuario_cancelacion",
        "motivo_cancelacion",
        "fecha_cancelacion",
        "usuario_facturo",
        "comentarios_cancelacion",
        "usuario_confirmacion",
    ]);

    const events = [
        {
            date: fecha_creacion,
            title: "Folio creado",
            user: usuario_creacion,
            color: "info" as const,
            icon: <AddCircleOutlineIcon fontSize="small" />,
        },
        {
            date: fecha_confirmacion,
            title: "Confirmado",
            user: usuario_confirmacion,
            color: "success" as const,
            icon: <CheckCircleOutlineIcon fontSize="small" />,
        },
        {
            date: fecha_facturacion,
            title: "Facturado",
            user: usuario_facturo,
            color: "success" as const,
            icon: <ReceiptLongIcon fontSize="small" />,
        },
        {
            date: fecha_cancelacion,
            title: "Cancelado",
            user: usuario_cancelacion,
            description: [motivo_cancelacion, comentarios_cancelacion]
                .filter(Boolean)
                .join(" — "),
            color: "error" as const,
            icon: <CancelOutlinedIcon fontSize="small" />,
        },
    ].filter((event) => Boolean(event.date));

    const formatDate = (date?: string | null) => {
        if (!date) return "";

        const parsed = new Date(date);

        return isNaN(parsed.getTime())
            ? date
            : parsed.toLocaleString("es-MX", {
                day: "2-digit",
                month: "short",
                year: "numeric",
                hour: "2-digit",
                minute: "2-digit",
            });
    };

    return (
        <Card shadow="sm" className="h-full">
            <CardHeader className="px-3 py-2">
                <span className="text-sm font-semibold">
                    Historial del folio
                </span>
            </CardHeader>

            <Divider />

            <CardBody className="px-2 py-1">
                {events.length === 0 ? (
                    <Typography
                        variant="caption"
                        color="text.secondary"
                        textAlign="center"
                        py={3}
                    >
                        Sin movimientos registrados.
                    </Typography>
                ) : (
                    <Timeline
                        sx={{
                            fontFamily: "Inter",
                            p: 0,
                            m: 0,
                            "& .MuiTimelineItem-root:before": {
                                flex: 0,
                                padding: 0,
                            },
                        }}
                    >
                        {events.map((event, index) => (
                            <TimelineItem key={event.title}>
                                <TimelineSeparator>
                                    <TimelineDot
                                        color={event.color}
                                        sx={{ m: 0.5, p: 0.7 }}
                                    >
                                        {event.icon}
                                    </TimelineDot>

                                    {index !== events.length - 1 && (
                                        <TimelineConnector />
                                    )}
                                </TimelineSeparator>

                                <TimelineContent sx={{ py: 0.5, px: 1 }}>
                                    <Typography
                                        variant="caption"
                                        color="text.secondary"
                                        sx={{ display: "block", lineHeight: 1.4, fontFamily: "Inter" }}
                                    >
                                        {formatDate(event.date)}
                                    </Typography>

                                    <Typography
                                        variant="body2"
                                        fontWeight={700}
                                        sx={{ lineHeight: 1.5, fontFamily: "Inter" }}
                                    >
                                        {event.title}
                                    </Typography>

                                    {event.user && (
                                        <Typography
                                            variant="caption"
                                            color="text.secondary"
                                            display="block"
                                            sx={{ fontFamily: "Inter", }}
                                        >
                                            Por: {event.user}
                                        </Typography>
                                    )}

                                    {event.description && (
                                        <Typography
                                            variant="caption"
                                            color="error.main"
                                            display="block"
                                            sx={{ mt: 0.5, lineHeight: 1.4 }}
                                        >
                                            {event.description}
                                        </Typography>
                                    )}
                                </TimelineContent>
                            </TimelineItem>
                        ))}
                    </Timeline>
                )}
            </CardBody>
        </Card>
    );
};

export default TimeLineCE;
