import {
    Progress, Button, Card, CardBody, CardHeader, Divider
} from "@heroui/react";
import { useEffect, useState } from 'react';
import Dialog from '@mui/material/Dialog';
import DialogContent from '@mui/material/DialogContent';
import odooApi from '@/api/odoo-api';
import toast from 'react-hot-toast';
import EPPSolicitados from "./solicitud_equipo/equipo";
import { AppBar, CardContent, Stack } from "@mui/material";
import HistorialCambios from "./cambios/epps";
import Toolbar from '@mui/material/Toolbar';
import IconButton from '@mui/material/IconButton';
import Typography from '@mui/material/Typography';
import CloseIcon from '@mui/icons-material/Close';
import Swal from "sweetalert2";
import { Grid } from '@mui/material';
import EstadoSolicitud from "./estado";
import CancelarSolicitudDialog from "./cancelar";
import { Link } from "@heroui/react";
import UploadFiles, { ArchivoUpload } from "@/phicargo/onedrive/UploadFiles";
import { OpenArchive } from "@/phicargo/utils/functions";
import { SolicitudEquipo } from "./types/type";
import { useForm } from "react-hook-form";
import { TextInput, TextareaInput } from "@/components/inputs";
import { SelectEmpleado } from "@/phicargo/descuentos/components/select_empleados";
import { useGetSolicitud } from "./hook/useGetSolcitiud";
import Contenedores from "@/phicargo/viajes/contenedores/contenedores";

type Props = {
    id_solicitud: number | null,
    open: boolean,
    handleClose: () => void;
    x_tipo: string;
    vista: string;
};

const SolicitudForm = ({ id_solicitud, open, handleClose, vista, x_tipo }: Props) => {

    const initialFormState: SolicitudEquipo = {
        id: null,
        x_waybill_id: null,
        inicio_programado: "",
        direccion: "",
        cliente: "",
        subcliente: "",
        x_studio_estado: "",
        operador: "",
        x_tipo: x_tipo,
        x_motivo_cancelacion: "",
        x_comentarios_cancelacion: "",
        mails: [],
        es_asignacion: false,
        x_operador_id: null,
        carta_porte: "",
        lineas: [],
        reservas: [],
    };

    const [isLoading, setLoading] = useState<boolean>(false);
    const [isSaving, setSaving] = useState<boolean>(false);
    const [openCancelar, setOpenCancelar] = useState<boolean>(false);
    const [fileList, setFileList] = useState<ArchivoUpload[]>([]);
    const [modoEdicion, setModoEdicion] = useState<boolean>(false);

    const {
        control,
        handleSubmit,
        watch,
        setValue,
        reset
    } = useForm<SolicitudEquipo>({
        defaultValues: initialFormState,
    });

    const { data, isFetching, refetch } = useGetSolicitud<SolicitudEquipo>(
        `/tms_travel/solicitudes_equipo/id_solicitud/${id_solicitud}`,
        `solicitud-${id_solicitud}`,
        !!id_solicitud
    );

    useEffect(() => {
        if (data) {
            reset(data);
            setModoEdicion(false);
        }
        if (!id_solicitud) {
            reset(initialFormState);
            setModoEdicion(true);
        }
    }, [data, reset]);

    const estado = watch("x_studio_estado");
    const es_asignacion = watch("es_asignacion");
    const x_motivo_cancelacion = watch("x_motivo_cancelacion");
    const x_comentarios_cancelacion = watch("x_comentarios_cancelacion");
    const mails = watch("mails");
    const travel_id = watch("travel_id");

    const handleSave = async (data: SolicitudEquipo) => {
        setSaving(true);
        try {
            if (id_solicitud === null) {

                const formDataToSend = new FormData();

                const payload = {
                    data: data,
                    lineas: data.lineas,
                    reservas: data.reservas
                };

                formDataToSend.append("payload", JSON.stringify(payload));

                fileList.forEach((file) => {
                    if (file.originFileObj) {
                        formDataToSend.append("files", file.originFileObj);
                    }
                });

                const response = await odooApi.post('/tms_travel/solicitudes_equipo/', formDataToSend);
                if (response.data.status == 'success') {
                    toast.success(response.data.message);
                    setFileList([]);
                    handleClose();
                } else {
                    toast.error(response.data.message);
                }
            } else {

                const formDataToSend = new FormData();

                const payload = {
                    data: data,
                    lineas: data.lineas,
                    reservas: data.reservas
                };

                formDataToSend.append("payload", JSON.stringify(payload));

                fileList.forEach((file) => {
                    if (file.originFileObj) {
                        formDataToSend.append("files", file.originFileObj);
                    }
                });

                const response = await odooApi.patch(`/tms_travel/solicitudes_equipo/${id_solicitud}`, formDataToSend);
                if (response.data.status == 'success') {
                    toast.success(response.data.message);
                    refetch();
                    setSaving(false);
                    setModoEdicion(false);
                    setFileList([]);
                } else {
                    toast.error(response.data.message);
                }
            }
        } catch (error: any) {
            setSaving(false);
            const mensaje = error?.response?.data?.detail || 'Error al guardar';
            toast.error(mensaje);
        } finally {
            setSaving(false);
        }
    };

    const confirmar = async () => {
        const result = await Swal.fire({
            title: '¿Estás seguro?',
            text: 'Al confirmar, este equipo se marcará como reservado.',
            icon: 'warning',
            showCancelButton: true,
            confirmButtonText: 'Sí, confirmar',
        });

        if (result.isConfirmed) {
            setSaving(true);
            try {
                setLoading(true);
                const response = await odooApi.patch('/tms_travel/solicitudes_equipo/confirmar/' + id_solicitud);
                if (response.data.status == 'success') {
                    toast.success(response.data.message);
                    refetch();
                } else {
                    toast.error(response.data.message);
                }
            } catch (error: any) {
                const detail = error.response?.data?.detail || error.message;

                toast.error(`Error al guardar: ${detail}`);
            } finally {
                setLoading(false);
                setSaving(false);
            }
        }
    };

    const entregar = async () => {
        const result = await Swal.fire({
            title: '¿Estás seguro?',
            text: 'Entregar equipo al operador',
            icon: 'warning',
            showCancelButton: true,
            confirmButtonText: 'Sí, confirmar',
        });

        if (result.isConfirmed) {
            setSaving(true);
            setLoading(true);
            try {
                const response = await odooApi.get('/tms_travel/solicitudes_equipo/entregar/' + id_solicitud);
                if (response.data.status == 'success') {
                    toast.success(response.data.message);
                    refetch();
                } else {
                    toast.error(response.data.message);
                }
            } catch (error: any) {
                const message = error.response?.data?.detail;

                if (message) {
                    toast.error(message);
                } else {
                    toast.error("Error al guardar");
                }
            } finally {
                setSaving(false);
                setLoading(false);
            }
        }
    };

    const cambiar_borrador = async () => {
        const result = await Swal.fire({
            title: '¿Estás seguro?',
            text: 'Regresar solicitud a borrador para hacer cambios',
            icon: 'warning',
            showCancelButton: true,
            confirmButtonText: 'Sí, confirmar',
        });

        if (result.isConfirmed) {
            setSaving(true);
            setLoading(true);
            try {
                const response = await odooApi.patch('/tms_travel/solicitudes_equipo/borrador/' + id_solicitud);
                if (response.data.status == 'success') {
                    toast.success(response.data.message);
                    refetch();
                } else {
                    toast.error(response.data.message);
                }
            } catch (error: any) {
                toast.error('Error al guardar:', error);
            } finally {
                setSaving(false);
                setLoading(false);
            }
        }
    };

    const devolver = async () => {

        const result = await Swal.fire({
            title: '¿Estás seguro?',
            text: 'Cerrar solicitud',
            icon: 'warning',
            showCancelButton: true,
            confirmButtonText: 'Sí, confirmar',
        });

        if (result.isConfirmed) {
            setSaving(true);
            try {
                setLoading(true);
                const response = await odooApi.patch('/tms_travel/solicitudes_equipo/devolver/' + id_solicitud);
                if (response.data.status === 'success') {
                    toast.success(response.data.message);
                    refetch();
                } else {
                    toast.error(response.data.message);
                }
            } catch (error: any) {
                const detail = error.response?.data?.detail || error.message;
                toast.error(detail);
            } finally {
                setLoading(false);
                setSaving(false);
            }
        }
    };

    useEffect(() => {
        if (open && id_solicitud !== null) {
            refetch();
            setFileList([]);
        } else if (open && id_solicitud === null) {
            setFileList([]);
        }
    }, [open, id_solicitud]);

    const handleEdit = () => {
        setModoEdicion(true);
    };

    return (
        <>
            <Dialog open={open} onClose={handleClose} maxWidth="xl" fullScreen
                keepMounted>
                <AppBar elevation={0}
                    sx={{
                        background: 'linear-gradient(90deg, #0b2149, #002887)',
                        padding: '0 16px',
                        position: 'relative'
                    }}>
                    <Toolbar>
                        <IconButton
                            edge="start"
                            color="inherit"
                            onClick={handleClose}
                            aria-label="close"
                        >
                            <CloseIcon />
                        </IconButton>
                        <Typography sx={{ ml: 2, flex: 1, fontFamily: 'Inter' }} variant="h6" component="div">
                            {id_solicitud ? `Solicitud ${id_solicitud}` : 'Nueva solicitud'}
                        </Typography>
                        <Button autoFocus onPress={handleClose} size="sm" radius="md" variant="faded">
                            Cerrar
                        </Button>
                    </Toolbar>
                </AppBar>

                {isLoading || isFetching && (
                    <Progress isIndeterminate size="sm" />
                )}

                <DialogContent>

                    <Stack spacing={1} direction="row" className="mb-5">

                        {(!modoEdicion && (estado === 'borrador' || estado === 'entregado')) && (
                            <Button
                                radius="md"
                                size="sm"
                                color="primary"
                                onPress={handleEdit}>
                                <i className="bi bi-pen"></i>
                                Editar
                            </Button>
                        )}

                        {modoEdicion && (
                            <Button
                                radius="md"
                                size="sm"
                                onPress={() => handleSubmit(handleSave)()}
                                color={id_solicitud ? 'success' : 'primary'}
                                isDisabled={isSaving}
                                className={id_solicitud ? 'text-white' : ''}
                            >
                                <i className="bi bi-floppy-fill"></i>
                                {isSaving ? 'Guardando...' : id_solicitud ? 'Actualizar' : 'Registrar'}
                            </Button>
                        )}
                        {estado === "borrador" && modoEdicion != true && (
                            <Button
                                radius="md"
                                size="sm"
                                color="success"
                                className="text-white"
                                onPress={() => confirmar()}
                                isLoading={isLoading}>
                                <i className="bi bi-check-circle-fill"></i>
                                Confirmar y reservar
                            </Button>
                        )}
                        {estado == "confirmado" && (
                            <Button color='warning' className='text-white' onPress={() => cambiar_borrador()} isLoading={isLoading} radius="md" size="sm">
                                <i className="bi bi-backspace-fill"></i>
                                Regresar a borrador
                            </Button>
                        )}
                        {estado == "confirmado" && (
                            <Button color='success' className='text-white' onPress={() => entregar()} isLoading={isLoading} radius="md" size="sm">
                                <i className="bi bi-arrow-right-circle-fill"></i>
                                Entregar
                            </Button>
                        )}
                        {((estado == "entregado" || estado == "recepcionado_operador") && es_asignacion) && (
                            <Button
                                radius="md"
                                size="sm"
                                color='secondary'
                                className='text-white'
                                onPress={() => devolver()}
                                isLoading={isLoading}>
                                <i className="bi bi-door-open"></i>
                                Cerrar solicitud
                            </Button>
                        )}
                        {estado !== "cancelada" && (
                            <Button
                                radius="md"
                                size="sm"
                                color="success"
                                as={Link}
                                isExternal={true}
                                className="text-white"
                                onPress={() => OpenArchive(`/tms_travel/solicitudes_equipo/pdf/${id_solicitud}`)}>
                                <i className="bi bi-file-earmark-pdf-fill"></i>
                                Formato de entrega
                            </Button>
                        )}
                        {(!modoEdicion && estado == 'borrador') && (
                            <Button
                                radius="md"
                                size="sm"
                                color="danger"
                                className="text-white"
                                onPress={() => setOpenCancelar(true)}
                                isLoading={isLoading}>
                                <i className="bi bi-x-circle-fill"></i>
                                Cancelar
                            </Button>
                        )}

                        <div style={{ marginLeft: 'auto', width: '1000px' }}>
                            <EstadoSolicitud control={control} />
                        </div>
                    </Stack>


                    <Grid container spacing={2}>
                        <Grid item xs={12} md={9}>

                            <Card>
                                <CardHeader style={{
                                    background: 'linear-gradient(90deg, #0b2149, #002887)',
                                    color: 'white',
                                    fontWeight: 'bold'
                                }}>
                                    Datos de la solicitud
                                </CardHeader>
                                <Divider></Divider>
                                <CardBody>
                                    <Grid container spacing={2}>

                                        {vista == 'solicitudes' && (<>

                                            <Grid item xs={12} sm={6}>
                                                <TextInput control={control} name="carta_porte" label="Carta porte" variant="flat" readOnly={true}></TextInput>
                                            </Grid>

                                            <Grid item xs={12} sm={6}>
                                                <TextInput control={control} name="operador" label="Operador" variant="flat" readOnly={true}></TextInput>
                                            </Grid>

                                            <Grid item xs={12} sm={6}>
                                                <TextInput control={control} name="cliente" label="Cliente" variant="flat" readOnly={true}></TextInput>
                                            </Grid>

                                            <Grid item xs={12} sm={6}>
                                                <TextInput control={control} name="subcliente" label="Subcliente" variant="flat" readOnly={true}></TextInput>
                                            </Grid>

                                            <Grid item xs={12} sm={6}>
                                                <TextInput control={control} name="x_tipo" label="Tipo de solicitud" variant="flat" readOnly={true}></TextInput>
                                            </Grid>

                                            <Grid item xs={12} sm={6}>
                                                <TextareaInput control={control} name="direccion" label="Dirección" variant="flat" isReadOnly={true}></TextareaInput>
                                            </Grid>

                                            <Grid item xs={12} sm={6}>
                                                <TextInput control={control} name="inicio_programado" label="Inicio programado" variant="flat" readOnly={true}></TextInput>
                                            </Grid>
                                        </>
                                        )}

                                        {vista == 'asignaciones' && (<>
                                            <Grid item xs={6} sm={6}>
                                                <SelectEmpleado control={control} name="x_operador_id" label="Empleado" readOnly={!modoEdicion} rules={{ required: true }}></SelectEmpleado>
                                            </Grid>
                                            <Grid item xs={6} sm={6}>
                                                <TextInput control={control} name="x_tipo" label="Tipo de solicitud" variant="flat" readOnly={!modoEdicion}></TextInput>
                                            </Grid>
                                        </>
                                        )}

                                    </Grid>
                                </CardBody>
                            </Card>

                            <Card className="mt-3">
                                <CardHeader style={{
                                    background: 'linear-gradient(90deg, #0b2149, #002887)',
                                    color: 'white',
                                    fontWeight: 'bold'
                                }}>
                                    Equipo asignado para viaje
                                </CardHeader>
                                <CardBody>
                                    <Grid container spacing={2}>
                                        <Grid item xs={12} sm={6}>
                                            <TextInput control={control} name="trailer1" label="Remolque 1" variant="flat" readOnly={true}></TextInput>
                                        </Grid>

                                        <Grid item xs={12} sm={6}>
                                            <TextInput control={control} name="trailer2" label="Remolque 2" variant="flat" readOnly={true}></TextInput>
                                        </Grid>
                                    </Grid>
                                </CardBody>
                            </Card>

                            {travel_id && (
                                <Contenedores id_viaje={travel_id}></Contenedores>
                            )}

                            <Card className="mt-4">
                                <CardBody>
                                    <EPPSolicitados tipo={x_tipo} control={control} setValue={setValue} modoEdicion={modoEdicion}></EPPSolicitados>
                                </CardBody>
                            </Card>

                        </Grid>

                        <Grid item xs={12} md={3}>
                            <Card>
                                <CardHeader
                                    style={{
                                        background: 'linear-gradient(90deg, #0b2149, #002887)',
                                        color: 'white',
                                        fontWeight: 'bold'
                                    }}>Historial de cambios</CardHeader>
                                <Divider></Divider>

                                {(estado == 'cancelada') && (
                                    <Card className="m-3">
                                        <CardHeader className="bg-danger text-white">
                                            Cancelada
                                        </CardHeader>
                                        <Divider></Divider>
                                        <CardContent>
                                            <p>Motivo de cancelación: {x_motivo_cancelacion}</p>
                                            <p>Comentarios: {x_comentarios_cancelacion}</p>
                                        </CardContent>
                                    </Card>
                                )}

                                <CardBody>
                                    <HistorialCambios data={mails || []} />
                                </CardBody>
                            </Card>

                            <Card className="mt-5">
                                <CardHeader
                                    style={{
                                        background: 'linear-gradient(90deg, #0b2149, #002887)',
                                        color: 'white',
                                        fontWeight: 'bold'
                                    }}>Evidencias
                                </CardHeader>
                                <Divider></Divider>
                                <CardBody>
                                    {id_solicitud && (
                                        <UploadFiles
                                            fileList={fileList}
                                            setFileList={setFileList}
                                            id={id_solicitud}
                                            tabla={"x_solicitudes_equipo"}
                                            disabledFom={!modoEdicion}
                                        />
                                    )}
                                </CardBody>
                            </Card>
                        </Grid>
                    </Grid>
                </DialogContent>
            </Dialog>

            {id_solicitud && (
                <CancelarSolicitudDialog
                    open={openCancelar}
                    onClose={() => setOpenCancelar(false)}
                    id_solicitud={id_solicitud}
                />
            )}
        </>
    );
};

export default SolicitudForm;
