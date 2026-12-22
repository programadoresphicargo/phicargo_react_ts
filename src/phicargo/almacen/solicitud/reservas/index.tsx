import React, { useMemo, useState } from 'react';
import {
    MRT_ColumnDef,
    MaterialReactTable,
    useMaterialReactTable,
} from 'material-react-table';
import { Dialog, DialogContent, DialogTitle, Box, DialogActions } from '@mui/material';
import { MRT_Localization_ES } from 'material-react-table/locales/es';
import { Button, Select, SelectItem, Textarea, Chip, RadioGroup, Radio } from '@heroui/react';
import SearchUnidad from './search_unidad';
import toast from 'react-hot-toast';
import Swal from 'sweetalert2';
import odooApi from '@/api/odoo-api';
import { User } from "@heroui/user";
import { LineaSolicitud, ReservasUnidad, SolicitudEquipo } from '../types/type';
import { Control, useFieldArray, useWatch } from 'react-hook-form';
import { useDevolverReserva } from '../hook/useDevolverReserva';

interface Props {
    control: Control<SolicitudEquipo>;
    open: boolean;
    handleClose: () => void;
    dataLinea: LineaSolicitud;
}

const ReservasDetalle = ({ control, open, handleClose, dataLinea }: Props) => {

    const {
        fields,
        append,
        remove,
        update
    } = useFieldArray({
        control,
        name: 'reservas',
        keyName: 'fieldId',
    });

    const reservas = useWatch({
        control,
        name: 'reservas',
    }) ?? [];
    const data = useWatch({
        control,
    });
    const [openDisponible, setOpenDisponible] = React.useState(false);

    const handleClickOpenDisponible = () => {
        setOpenDisponible(true);
    };

    const handleCloseDisponible = () => {
        setOpenDisponible(false);
    };

    const mostrarColumnasRecepcion = ['entregado', 'recepcionado_operador', 'devuelto'].includes(data.x_studio_estado!);
    const [isLoading, setLoading] = useState(false);

    const reservasLinea = useMemo<ReservasUnidad[]>(() => {
        const filtradas = reservas.filter(
            (reserva) => reserva.id_solicitud_equipo_line === dataLinea.id
        );

        return filtradas;
    }, [reservas, dataLinea.id]);

    const deleteReserva = (id: number) => {
        const index = reservas.findIndex(
            (reserva) => reserva.id_reserva === id
        );

        if (index !== -1) {
            remove(index);
        }
    };

    const actualizarReserva = (
        reserva: ReservasUnidad,
        cambios: Partial<ReservasUnidad>
    ) => {
        const index = reservas.findIndex(
            (item) => item.id_reserva === reserva.id_reserva
        );

        if (index === -1) return;

        update(index, {
            ...reservas[index],
            ...cambios,
        });
    };

    const columns = useMemo<MRT_ColumnDef<ReservasUnidad>[]>(
        () => [
            { accessorKey: 'id_unidad', header: 'Unidad' },
            { accessorKey: 'x_name', header: 'Descripción' },
            {
                accessorKey: 'recibido_operador', header: 'Recibido operador', Cell: ({ row }) => {
                    const valor = row.original.recibido_operador;
                    var respuesta = '';
                    if (valor == true) {
                        respuesta = 'Sí';
                    } else if (valor == false) {
                        respuesta = 'No';
                    } else {
                        respuesta = 'Por confirmar';
                    }
                    return (
                        <>
                            <Chip color={respuesta == 'Sí' ? 'success' : 'danger'} className='text-white'>{respuesta}</Chip>
                        </>
                    );
                },
            },
            { accessorKey: 'fecha_recibido_operador', header: 'Fecha recibido operador' },
            { accessorKey: 'observaciones_operador', header: 'Observaciones operador' },
            {
                accessorKey: 'devuelta',
                header: '¿Devuelta?',
                Cell: ({ row }) => {
                    const reserva = row.original;
                    return (
                        <>
                            <RadioGroup
                                label="¿Producto devuelto?"
                                orientation="horizontal"
                                value={
                                    reserva.devuelta === null || reserva.devuelta === undefined
                                        ? ''
                                        : reserva.devuelta
                                            ? 'si'
                                            : 'no'
                                }
                                isDisabled={row.original.fecha_devuelto != null}
                                onValueChange={(value) => {
                                    const checked: boolean | null =
                                        value === 'si' ? true :
                                            value === 'no' ? false :
                                                null;

                                    actualizarReserva(reserva, {
                                        devuelta: checked ?? false,
                                        motivo_no_devuelta: '',
                                        comentarios_no_devuelta: '',
                                    });
                                }}
                            >
                                <Radio value="si">Sí</Radio>
                                <Radio value="no">No</Radio>
                            </RadioGroup>
                        </>
                    );
                },
            },
            {
                accessorKey: 'motivo_no_devuelta',
                header: 'Motivo (si no devuelto)',
                Cell: ({ row }) => {
                    const reserva = row.original;
                    if (reserva.devuelta) return null;
                    return (
                        <>
                            <Select
                                isDisabled={row.original.fecha_devuelto != null ? true : false}
                                className="max-w-xs"
                                selectedKeys={[reserva.motivo_no_devuelta || '']}
                                variant="bordered"
                                onChange={(e) => {
                                    actualizarReserva(reserva, {
                                        motivo_no_devuelta: e.target.value,
                                    });
                                }}
                            >
                                <SelectItem key={'extraviado'}>Extraviado</SelectItem>
                                <SelectItem key={'dañado'}>Dañado</SelectItem>
                            </Select>
                        </>
                    );
                },
            },
            {
                accessorKey: 'comentarios_no_devuelta',
                header: 'Comentarios (si no devuelto)',
                Cell: ({ row }) => {
                    const reserva = row.original;

                    if (reserva.devuelta) return null;

                    return (
                        <Textarea
                            className="max-w-xs"
                            variant="bordered"
                            placeholder="Ingresa un comentario"
                            value={reserva.comentarios_no_devuelta ?? ''}
                            isDisabled={reserva.fecha_devuelto != null}
                            onChange={(e) => {
                                actualizarReserva(reserva, {
                                    comentarios_no_devuelta: e.target.value,
                                });
                            }}
                        />
                    );
                }
            },
            {
                accessorKey: 'fecha_devuelto',
                header: 'Fecha devuelto',
                Cell: ({ row }) => {
                    return (
                        <>
                            <User
                                avatarProps={{
                                    size: "sm"
                                }}
                                description={row.original.fecha_devuelto}
                                name={row.original.nombre_usuario_devolvio}
                            />
                        </>
                    );
                },
            },
        ],
        [fields, reservasLinea, mostrarColumnasRecepcion]
    );

    const marcarTodas = (valor: boolean) => {
        reservasLinea.forEach((reserva) => {
            if (reserva.fecha_devuelto != null) return;

            actualizarReserva(reserva, {
                devuelta: valor,
                motivo_no_devuelta: valor
                    ? ''
                    : reserva.motivo_no_devuelta,
                comentarios_no_devuelta: valor
                    ? ''
                    : reserva.comentarios_no_devuelta,
            });
        });
    };

    const actualizar = useDevolverReserva();

    const devolver = async (row: ReservasUnidad) => {

        if (!row.devuelta && (!row.motivo_no_devuelta || !row.comentarios_no_devuelta)) {
            toast.error('Por favor completa motivo y comentario en reservas no devueltas.');
            return false;
        }

        const result = await Swal.fire({
            title: '¿Estás seguro?',
            text: 'Retornar stock',
            icon: 'warning',
            showCancelButton: true,
            confirmButtonText: 'Sí, confirmar',
        });

        if (result.isConfirmed) {
            if (!data.id) return;
            actualizar.mutate({
                id: data.id,
                data: row
            });
        }
    };

    const devolverTodo = async () => {

        const sinRespuesta = reservasLinea.filter(
            r => r.devuelta === null || r.devuelta === undefined
        );

        if (sinRespuesta.length > 0) {
            toast.error(
                'Marca todas las reservas como devueltas o no devueltas.'
            );
            return;
        }

        // validar registros
        const invalidas = reservasLinea.filter(
            r =>
                r.devuelta === false &&
                (!r.motivo_no_devuelta || !r.comentarios_no_devuelta)
        );

        if (invalidas.length > 0) {
            toast.error(
                'Hay reservas no devueltas sin motivo o comentario.'
            );
            return;
        }

        const result = await Swal.fire({
            title: '¿Estás seguro?',
            text: 'Se devolverán todas las reservas.',
            icon: 'warning',
            showCancelButton: true,
            confirmButtonText: 'Sí, confirmar',
        });

        if (!result.isConfirmed) return;

        try {

            setLoading(true);

            const payload = reservasLinea.map(r => ({
                id_reserva: r.id_reserva,
                id_solicitud_equipo_line: r.id_solicitud_equipo_line,
                id_unidad: r.id_unidad,
                devuelta: r.devuelta,
                motivo_no_devuelta: r.motivo_no_devuelta,
                comentarios_no_devuelta: r.comentarios_no_devuelta,
            }));

            const response = await odooApi.patch(
                '/tms_travel/solicitudes_equipo/devolver/reserva/' + data?.id,
                {
                    reservas: payload
                }
            );

            if (response.data.status === 'success') {
                toast.success(response.data.message);
            } else {
                toast.error(response.data.message);
            }

        } catch (error: any) {
            if (error.response) {
                toast.error("Error del servidor: " + error.response.data);
            } else {
                toast.error("Error de red");
            }

        } finally {
            setLoading(false);
        }
    };

    const table = useMaterialReactTable({
        columns,
        data: reservasLinea,
        localization: MRT_Localization_ES,
        positionActionsColumn: "last",
        state: {
            columnVisibility: {
                devuelta: mostrarColumnasRecepcion,
                motivo_no_devuelta: mostrarColumnasRecepcion,
                comentarios_no_devuelta: mostrarColumnasRecepcion,
                recibido_operador: mostrarColumnasRecepcion,
                fecha_recibido_operador: mostrarColumnasRecepcion,
                observaciones_operador: mostrarColumnasRecepcion,
                fecha_devuelto: mostrarColumnasRecepcion,
            },
        },
        initialState: {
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
        muiTableHeadCellProps: {
            sx: {
                fontFamily: 'Inter',
                fontWeight: 'Bold',
                fontSize: '14px',
            },
        },
        muiTableBodyCellProps: () => ({
            sx: {
                fontFamily: 'Inter',
                fontWeight: 'normal',
                fontSize: '12px',
            },
        }),
        renderTopToolbarCustomActions: () => (
            <Box
                sx={{
                    display: 'flex',
                    gap: '16px',
                    padding: '8px',
                    alignItems: 'center',
                }}
            >
                <>
                    {(data?.x_studio_estado === 'borrador' || data?.x_studio_estado === undefined) && (
                        <>
                            <SearchUnidad data={dataLinea} open={openDisponible} handleClose={handleCloseDisponible} append={append} reservas={reservas}></SearchUnidad>
                            <Button color='success' radius='md' onPress={handleClickOpenDisponible} className='text-white' size='sm'>Equipo disponible</Button>
                        </>
                    )}
                    {(data?.x_studio_estado === 'entregado' || data?.x_studio_estado === 'recepcionado_operador') && (
                        <>
                            <Button color="primary" onPress={() => marcarTodas(true)} radius='md' size='sm'>
                                Marcar todo devuelto
                            </Button>
                            <Button color="danger" onPress={() => marcarTodas(false)} radius='md' size='sm'>
                                Marcar todo no devuelto
                            </Button>
                            <Button
                                color="success"
                                radius='md' size='sm'
                                className="text-white"
                                onPress={devolverTodo}
                                isLoading={isLoading}
                            >
                                Devolver todo
                            </Button>
                        </>
                    )}
                </>
            </Box >
        ),
        renderRowActions: ({ row }) => (
            <Box sx={{ display: 'flex', gap: 1 }}>
                <>
                    {row.original.fecha_devuelto == null && (
                        <Button
                            isLoading={isLoading}
                            onPress={() => devolver(row.original)}
                            color="success"
                            size="sm"
                            className='text-white'
                            radius='md'
                            isDisabled={['borrador', 'confirmado'].includes(data.x_studio_estado!)}
                        >
                            Devolver
                        </Button>
                    )}
                </>
                <Button
                    onPress={() => deleteReserva(row.original.id_reserva)}
                    color="danger"
                    size="sm"
                    radius='md'
                    isDisabled={['confirmado', 'entregado', 'recepcionado_operador'].includes(data.x_studio_estado!)}
                >
                    Eliminar
                </Button>
            </Box >
        ),
        enableRowActions: true,
    });

    return (
        <Dialog open={open}
            onClose={handleClose}
            fullScreen>
            <DialogTitle>Equipo asignado</DialogTitle>
            <DialogContent>
                <MaterialReactTable table={table} />
            </DialogContent>
            <DialogActions>
                <Button onPress={handleClose} color='primary' radius='md' size='sm'>Listo</Button>
            </DialogActions>
        </Dialog>
    );
};

export default ReservasDetalle;
