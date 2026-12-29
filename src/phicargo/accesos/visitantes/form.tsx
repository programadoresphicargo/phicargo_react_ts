import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';
import { toast } from 'react-toastify';
import { Button, Input } from '@heroui/react';
import { useCreateVisitante } from './hooks/useCreateVisitante';
import { VisitanteCreate } from '../types/types';
import { Controller, useForm } from 'react-hook-form';

interface FormVisitanteProps {
    open: boolean;
    handleClose: () => void;
    id_empresa: number;
}

export default function FormVisitante({
    open,
    handleClose,
    id_empresa,
}: FormVisitanteProps) {

    const mutation = useCreateVisitante();

    const {
        handleSubmit,
        control,
        reset,
    } = useForm<VisitanteCreate>({
        defaultValues: {
            id_empresa: id_empresa,
            nombre_visitante: ''
        },
    });

    const createVisitante = async (data: VisitanteCreate) => {
        const nombre = data.nombre_visitante.trim();

        if (!nombre) {
            toast.error('El nombre del visitante no puede estar vacío.');
            return;
        }

        if (nombre.length < 3) {
            toast.error('Ingresa el nombre completo del visitante.');
            return;
        }

        mutation.mutate(data, {
            onSuccess: () => {
                reset();
                handleClose();
            },
        });
    };

    const handleDialogClose = () => {
        if (mutation.isPending) return;
        reset();
        handleClose();
    };

    return (
        <Dialog
            open={open}
            onClose={handleDialogClose}
            fullWidth
            maxWidth="sm"
            PaperProps={{
                sx: {
                    borderRadius: '16px',
                    overflow: 'hidden',
                    boxShadow: '0 20px 50px rgba(15, 23, 42, 0.15)',
                },
            }}
        >
            {/* HEADER */}
            <DialogTitle
                className="border-b border-slate-200 bg-white px-6 py-4"
                sx={{
                    fontFamily: 'Inter, sans-serif',
                }}
            >
                <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#002887]/10">
                        <i className="bi bi-person-plus-fill text-lg text-[#002887]" />
                    </div>

                    <div className="min-w-0">
                        <h2 className="text-sm font-semibold text-slate-800">
                            Nuevo visitante
                        </h2>

                        <p className="mt-0.5 text-xs text-slate-500">
                            Registra los datos del visitante para la empresa.
                        </p>
                    </div>
                </div>
            </DialogTitle>

            {/* CONTENT */}
            <DialogContent
                className="bg-[#f8fafc] px-6 pb-6 pt-7"
                sx={{
                    fontFamily: 'Inter, sans-serif',
                }}
            >
                <div className="space-y-4 mt-5">
                    <div className="rounded-xl border border-slate-200 bg-white p-4">
                        <div className="mb-4 flex items-center gap-2">
                            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-slate-100">
                                <i className="bi bi-person-vcard text-sm text-slate-600" />
                            </div>

                            <div>
                                <p className="text-xs font-semibold text-slate-700">
                                    Información del visitante
                                </p>

                                <p className="text-[11px] text-slate-400">
                                    Captura el nombre completo.
                                </p>
                            </div>
                        </div>

                        <Controller
                            name="nombre_visitante"
                            control={control}
                            rules={{
                                required: 'El nombre es obligatorio',
                                maxLength: {
                                    value: 150,
                                    message: 'Máximo 150 caracteres',
                                },
                                minLength: {
                                    value: 3,
                                    message: 'Ingresa al menos 3 caracteres',
                                },
                                pattern: {
                                    value: /^[a-zA-ZáéíóúÁÉÍÓÚñÑüÜ\s]*$/,
                                    message: 'Solo se permiten letras, acentos, ñ y espacios.',
                                },
                            }}
                            render={({ field, fieldState }) => (
                                <Input
                                    autoFocus
                                    isRequired
                                    id="nombre_visitante"
                                    value={field.value ?? ''}
                                    onValueChange={field.onChange}
                                    onBlur={field.onBlur}
                                    label="Nombre completo"
                                    placeholder="Ej. Juan Pérez García"
                                    variant="bordered"
                                    maxLength={150}
                                    isDisabled={mutation.isPending}
                                    isInvalid={!!fieldState.error}
                                    errorMessage={fieldState.error?.message}
                                    classNames={{
                                        label: 'text-xs font-medium text-slate-600',
                                        input: 'text-sm',
                                    }}
                                />
                            )}
                        />

                        <div className="mt-2 flex items-center gap-2">
                            <i className="bi bi-info-circle text-xs text-slate-400" />

                            <span className="text-[11px] text-slate-400">
                                Solo se permiten letras, acentos, ñ y espacios.
                            </span>
                        </div>
                    </div>
                </div>
            </DialogContent>

            {/* FOOTER */}
            <DialogActions
                className="border-t border-slate-200 bg-white px-6 py-4"
                sx={{
                    fontFamily: 'Inter, sans-serif',
                }}
            >
                <div className="flex w-full items-center justify-end gap-2">
                    <Button
                        variant="bordered"
                        radius="md"
                        onPress={handleDialogClose}
                        isDisabled={mutation.isPending}
                        className="border-slate-300 bg-white text-slate-600"
                    >
                        Cancelar
                    </Button>

                    <Button
                        color="primary"
                        radius="md"
                        onPress={() => handleSubmit(createVisitante)()}
                        isLoading={mutation.isPending}
                        className="bg-[#002887] font-medium"
                        startContent={
                            !mutation.isPending ? (
                                <i className="bi bi-person-plus" />
                            ) : undefined
                        }
                    >
                        Registrar visitante
                    </Button>
                </div>
            </DialogActions>
        </Dialog>
    );
}