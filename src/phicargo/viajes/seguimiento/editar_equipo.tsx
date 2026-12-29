import { Button } from "@heroui/react";
import React, { useContext, useEffect, useState } from "react";
import Stack from '@mui/material/Stack';
import { ViajeContext } from "../context/viajeContext";
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';
import SelectFlota from "@/phicargo/maniobras/maniobras/selects_flota";
import toast from "react-hot-toast";
import odooApi from "@/api/odoo-api";
import SelectOperador from "@/phicargo/maniobras/maniobras/select_operador";
import { useCatalogos } from "@/phicargo/catalogos/useCatalogos";
import { Controller, useForm } from "react-hook-form";

type ViajeForm = {
    employee_id: number | null;
    vehicle_id: number | null;
    trailer1_id: number | null;
    trailer2_id: number | null;
    dolly_id: number | null;
    x_motogenerador_1?: number | null;
    x_motogenerador_2?: number | null;
};

type Props = {
    open: boolean;
    handleClose: () => void;
};

const FormEquipoViaje: React.FC<Props> = ({
    open,
    handleClose
}) => {

    const {
        control,
        handleSubmit,
        reset,
    } = useForm<ViajeForm>({
        defaultValues: {
            vehicle_id: null,
            trailer1_id: null,
            trailer2_id: null,
            dolly_id: null,
        },
    });

    const {
        drivers,
        tractores,
        trailers,
        dollies,
        motogeneradores,
        isLoading
    } = useCatalogos();

    const { id_viaje, viaje, getViaje } = useContext(ViajeContext);
    const [isLoadingUpdate, setLoadingUpdate] = useState(false);

    useEffect(() => {
        if (open) {
            const data = {
                employee_id: viaje?.employee?.id || null,
                vehicle_id: viaje?.vehicle?.id || null,
                trailer1_id: viaje?.trailer1?.id || null,
                trailer2_id: viaje?.trailer2?.id || null,
                dolly_id: viaje?.dolly?.id || null,
                x_motogenerador_1: viaje?.x_motogenerador1?.id || null,
                x_motogenerador_2: viaje?.x_motogenerador2?.id || null,
            };
            reset(data);
        }
    }, [open, viaje, reset]);

    useEffect(() => {
        if (!open) {
            reset();
        }
    }, [open, reset]);

    const SaveForm = async (data: ViajeForm) => {
        try {
            setLoadingUpdate(true);

            let url = '/tms_travel/' + id_viaje;
            const res = await odooApi.patch(url, data);

            if (res.data.status === "success") {
                toast.success(res.data.message);
                getViaje(id_viaje);
                handleClose();
            }

        } catch (error: any) {
            const detail = error.response?.data?.detail || error.message;
            toast.error("Error: " + detail);
        } finally {
            setLoadingUpdate(false);
        }
    };

    return (

        <Dialog
            open={open}
            keepMounted
            aria-describedby="alert-dialog-slide-description"
            maxWidth="sm"
            fullWidth
            PaperProps={{
                sx: {
                    borderRadius: '20px',
                    overflow: 'hidden',
                    boxShadow: '0 20px 60px rgba(15, 23, 42, 0.16)',
                },
            }}
        >
            {/* HEADER */}
            <DialogTitle
                className="border-b border-slate-200 bg-white px-6 py-4"
                sx={{ fontFamily: 'Inter, sans-serif' }}
            >
                <div className="flex items-center gap-3">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#002887]/10">
                        <i className="bi bi-truck-front-fill text-lg text-[#002887]" />
                    </div>

                    <div className="min-w-0 flex-1">
                        <h2 className="text-sm font-semibold text-slate-800">
                            Asignación de equipo
                        </h2>
                        <p className="mt-0.5 text-xs text-slate-500">
                            Configura las unidades asignadas al viaje.
                        </p>
                    </div>

                    <span className="rounded-full bg-blue-50 px-3 py-1 text-[10px] font-semibold text-[#002887]">
                        OPERACIÓN
                    </span>
                </div>
            </DialogTitle>

            {/* CONTENT */}
            <DialogContent
                className="bg-slate-50 px-6 py-5"
                sx={{ fontFamily: 'Inter, sans-serif' }}
            >
                <Stack spacing={3} className="mt-3">

                    {/* PERSONAL */}
                    <section className="rounded-xl border border-slate-200 bg-white p-4">
                        <div className="mb-4 flex items-center gap-2">
                            <i className="bi bi-person-badge text-base text-[#002887]" />
                            <h3 className="text-xs font-semibold text-slate-700">
                                Personal operativo
                            </h3>
                        </div>

                        <Controller
                            control={control}
                            name="employee_id"
                            rules={{ required: "Operador es requerido" }}
                            render={({ field, fieldState }) => (
                                <div>
                                    <SelectOperador
                                        label="Operador"
                                        id="employee_id"
                                        name="employee_id"
                                        onChange={(val: number | null) => field.onChange(val)}
                                        value={field.value ?? undefined}
                                        options={drivers}
                                        isLoading={isLoading}
                                    />
                                    {fieldState.error && (
                                        <p className="mt-1 text-xs text-danger">
                                            {fieldState.error.message}
                                        </p>
                                    )}
                                </div>
                            )}
                        />
                    </section>

                    {/* UNIDAD PRINCIPAL */}
                    <section className="rounded-xl border border-slate-200 bg-white p-4">
                        <div className="mb-4 flex items-center gap-2">
                            <i className="bi bi-truck-front text-base text-[#002887]" />
                            <h3 className="text-xs font-semibold text-slate-700">
                                Unidad principal
                            </h3>
                        </div>

                        <Controller
                            control={control}
                            name="vehicle_id"
                            rules={{ required: "Vehículo es requerido" }}
                            render={({ field, fieldState }) => (
                                <div>
                                    <SelectFlota
                                        id="vehicle_id"
                                        label="Vehículo"
                                        name="vehicle_id"
                                        onChange={(val: number | null) => field.onChange(val)}
                                        value={field.value ?? undefined}
                                        options={tractores}
                                        isLoading={isLoading}
                                    />
                                    {fieldState.error && (
                                        <p className="mt-1 text-xs text-danger">
                                            {fieldState.error.message}
                                        </p>
                                    )}
                                </div>
                            )}
                        />
                    </section>

                    {/* ARRASTRE */}
                    <section className="rounded-xl border border-slate-200 bg-white p-4">
                        <div className="mb-4 flex items-center gap-2">
                            <i className="bi bi-box-seam text-base text-[#002887]" />
                            <h3 className="text-xs font-semibold text-slate-700">
                                Configuración de arrastre
                            </h3>
                        </div>

                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                            {[
                                { name: "trailer1_id", label: "Remolque 1" },
                                { name: "trailer2_id", label: "Remolque 2" },
                                { name: "dolly_id", label: "Dolly" },
                            ].map((item) => (
                                <Controller
                                    key={item.name}
                                    control={control}
                                    name={item.name as "trailer1_id" | "trailer2_id" | "dolly_id"}
                                    render={({ field }) => (
                                        <SelectFlota
                                            id={item.name}
                                            label={item.label}
                                            name={item.name}
                                            onChange={(val: number | null) => field.onChange(val)}
                                            value={field.value ?? undefined}
                                            options={
                                                item.name === "dolly_id"
                                                    ? dollies
                                                    : trailers
                                            }
                                            isLoading={isLoading}
                                        />
                                    )}
                                />
                            ))}
                        </div>
                    </section>

                    {/* MOTOGENERADORES */}
                    <section className="rounded-xl border border-slate-200 bg-white p-4">
                        <div className="mb-4 flex items-center gap-2">
                            <i className="bi bi-lightning-charge text-base text-[#002887]" />
                            <h3 className="text-xs font-semibold text-slate-700">
                                Motogeneradores
                            </h3>
                        </div>

                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                            {[
                                { name: "x_motogenerador_1", label: "Motogenerador 1" },
                                { name: "x_motogenerador_2", label: "Motogenerador 2" },
                            ].map((item) => (
                                <Controller
                                    key={item.name}
                                    control={control}
                                    name={item.name as "x_motogenerador_1" | "x_motogenerador_2"}
                                    render={({ field }) => (
                                        <SelectFlota
                                            id={item.name}
                                            label={item.label}
                                            name={item.name}
                                            onChange={(val: number | null) => field.onChange(val)}
                                            value={field.value ?? undefined}
                                            options={motogeneradores}
                                            isLoading={isLoading}
                                        />
                                    )}
                                />
                            ))}
                        </div>
                    </section>

                </Stack>
            </DialogContent>

            {/* FOOTER */}
            <DialogActions
                className="border-t border-slate-200 bg-white px-6 py-4"
                sx={{ fontFamily: 'Inter, sans-serif' }}
            >
                <div className="flex w-full items-center justify-end gap-2">
                    <Button
                        variant="flat"
                        radius="lg"
                        onPress={handleClose}
                        isDisabled={isLoadingUpdate}
                        className="bg-slate-100 text-slate-600 font-medium"
                    >
                        Cancelar
                    </Button>

                    <Button
                        color="primary"
                        radius="lg"
                        onPress={() => handleSubmit(SaveForm)()}
                        isLoading={isLoadingUpdate}
                        className="bg-[#002887] font-medium text-white"
                        startContent={
                            !isLoadingUpdate && (
                                <i className="bi bi-floppy-fill" />
                            )
                        }
                    >
                        Guardar asignación
                    </Button>
                </div>
            </DialogActions>
        </Dialog>
    );
}

export default FormEquipoViaje;