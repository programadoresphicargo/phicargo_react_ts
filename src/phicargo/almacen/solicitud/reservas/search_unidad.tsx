import { useEffect, useState, useMemo } from 'react';
import odooApi from '@/api/odoo-api';
import toast from 'react-hot-toast';
import {
    MRT_ColumnDef,
    MRT_RowSelectionState,
    MaterialReactTable,
    useMaterialReactTable,
} from 'material-react-table';
import { MRT_Localization_ES } from 'material-react-table/locales/es';
import AppBar from '@mui/material/AppBar';
import Toolbar from '@mui/material/Toolbar';
import Typography from '@mui/material/Typography';
import CloseIcon from '@mui/icons-material/Close';
import Dialog from '@mui/material/Dialog';
import { Button } from "@heroui/react";
import { LineaSolicitud, ReservasUnidad, SolicitudEquipo, Unidad, UnidadDisponible } from '../types/type';
import { UseFieldArrayAppend } from 'react-hook-form';

interface Props {
    data: LineaSolicitud;
    open: boolean;
    handleClose: () => void;
    reservas: ReservasUnidad[];
    append: UseFieldArrayAppend<SolicitudEquipo, 'reservas'>;
}

const SearchUnidad = ({ data, open, handleClose, reservas, append }: Props) => {

    const [options, setOptions] = useState<UnidadDisponible[]>([]);
    const [isLoading, setLoading] = useState<boolean>(true);
    const [rowSelection, setRowSelection] = useState<MRT_RowSelectionState>({});

    const agregarSeleccionados = () => {
        const selectedRows = table.getSelectedRowModel().rows;

        if (!selectedRows.length) {
            toast.error('Selecciona al menos una unidad.');
            return;
        }

        const reservasLinea = reservas.filter(
            (r) => r.id_solicitud_equipo_line === data.id
        );

        const nuevasReservas: ReservasUnidad[] = [];

        let contador = 0;

        for (const row of selectedRows) {
            const item = row.original;

            const yaExiste = reservas.some(
                (r) => r.id_unidad === item.key
            );

            if (yaExiste) {
                toast.error(
                    `La unidad ${item.label} ${item.key} ya fue seleccionada.`
                );
                continue;
            }

            if (
                reservasLinea.length + nuevasReservas.length >=
                Number(data.x_cantidad_solicitada)
            ) {
                toast.error('Excedes el número permitido para esta línea.');
                break;
            }

            nuevasReservas.push({
                id_reserva: -(Date.now() + contador++),
                id_solicitud_equipo_line: data.id,
                id_unidad: item.key,
                x_name: item.label,
            });
        }

        if (nuevasReservas.length > 0) {
            append(nuevasReservas);
            setRowSelection({});
            handleClose();
        }
    };

    useEffect(() => {
        if (!data?.x_producto_id) return;

        setLoading(true);
        setOptions([]); // Reset previo
        odooApi.get<Unidad[]>(`/tms_travel/unidades_equipo/producto_estado/${data.x_producto_id}/disponible`)
            .then(response => {
                const opciones = response.data.map(item => ({
                    key: Number(item.id_unidad),
                    label: item.x_name,
                }));
                setOptions(opciones);
            })
            .catch(() => {
                toast.error("Error al obtener unidades disponibles.");
            })
            .finally(() => {
                setLoading(false);
            });
    }, [data?.x_producto_id, data]);

    const columns = useMemo<MRT_ColumnDef<UnidadDisponible>[]>(
        () => [
            { accessorKey: 'key', header: 'ID Unidad' },
            { accessorKey: 'label', header: 'Descripción' },
        ],
        []
    );

    const table = useMaterialReactTable({
        columns,
        data: options,
        getRowId: (row) => String(row.key),
        localization: MRT_Localization_ES,
        positionActionsColumn: "last",
        enableRowSelection: true,
        onRowSelectionChange: (updater) => {
            const newSelection =
                typeof updater === 'function'
                    ? updater(rowSelection)
                    : updater;

            const selectedIds = Object.keys(newSelection);

            if (selectedIds.length === 0) {
                setRowSelection({});
                return;
            }

            const reservasLinea = reservas.filter(
                (r) => r.id_solicitud_equipo_line === data.id
            );

            const limiteDisponible = Math.max(
                0,
                Number(data.x_cantidad_solicitada) - reservasLinea.length
            );

            const isSelectAll = selectedIds.length === options.length;

            if (selectedIds.length <= limiteDisponible) {
                setRowSelection(newSelection);
                return;
            }

            const limitedSelection: MRT_RowSelectionState = {};

            selectedIds.slice(0, limiteDisponible).forEach((id) => {
                limitedSelection[id] = true;
            });

            if (!isSelectAll && Object.keys(rowSelection).length > 0) {
                toast.error(`Solo puedes seleccionar ${limiteDisponible} unidades.`);
            }

            setRowSelection(limitedSelection);
        },
        state: {
            rowSelection,
            showProgressBars: isLoading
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
        muiTableContainerProps: {
            sx: {
                maxHeight: 'calc(100vh - 250px)',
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
            <>
                <Button color="success" onPress={agregarSeleccionados} className="text-white" radius="md" size='sm'>
                    Agregar seleccionados
                </Button>
            </>
        ),
    });

    return (
        <>
            <Dialog
                maxWidth="lg"
                fullWidth
                open={open}
                onClose={handleClose}
            >
                <AppBar sx={{ position: 'relative', background: 'linear-gradient(90deg, #15ca63 0%, #15ca63 100%)' }} elevation={0}>
                    <Toolbar>
                        <Button
                            variant="flat"
                            onPress={handleClose}
                            radius="full"
                            className="text-white"
                        >
                            <CloseIcon />
                        </Button>
                        <Typography sx={{ ml: 2, flex: 1, fontFamily: "Inter" }} variant="h6" component="div">
                            Equipo disponible
                        </Typography>
                        <Button autoFocus onPress={handleClose} size='sm'>
                            Cerrar
                        </Button>
                    </Toolbar>
                </AppBar>
                <MaterialReactTable table={table} />
            </Dialog>
        </>
    );
};

export default SearchUnidad;
