export interface Unidad {
 id_unidad: number;
 x_name: string;
}

export interface UnidadDisponible {
 key: number;
 label: string;
}

export interface Equipo {
 id: number;
 x_name: string;
 create_date: string;
 x_tipo: string;
}

export type LineaSolicitud = {
 id: number
 x_producto_id: number;
 x_cantidad_solicitada: number;
 x_tipo_entrega: string;
}

export type ReservasUnidad = {
 id_reserva: number;
 x_name: string;
 id_unidad: number;
 id_solicitud_equipo_line: number;
 devuelta?: boolean;
 fecha_devuelto?: string;
 motivo_no_devuelta?: string;
 comentarios_no_devuelta?: string;
 recibido_operador?: boolean;
 nombre_usuario_devolvio?: string;
}

export type SolicitudEquipo = {
 id: number | null;
 carta_porte: string;
 x_waybill_id: number | null;
 inicio_programado: string;
 direccion: string;
 x_tipo: string;
 cliente: string;
 subcliente: string;
 x_operador_id: number | null;
 operador: string;
 x_studio_estado: string;
 es_asignacion: boolean;
 x_motivo_cancelacion: string;
 x_comentarios_cancelacion: string;
 travel_id?: number;
 mails: any[];
 lineas: LineaSolicitud[];
 reservas: ReservasUnidad[];
 trailer1?: string;
 trailer2?: string;
}