export type CompletedTravel = {
 id_viaje: number | null;
 fecha_inicio: string;
 fecha_finalizado: string;
 pod_enviado: string;
 tipo_armado: string;
 tipo: string;
};

export type ActiveTravel = {
 id_viaje: number;
 x_status_viaje: string;
 name: string;
 ejecutivo: string;
 ultimo_envio_ejecutivo: string;
 codigo_postal: number;
 distancia_km: number;
 tiempo_estimado_horas: number;
 observacion_ubicacion: string;
};

export type PDVTravel = {
 id_viaje: number;
 x_comentarios_maniobra?: string;
 date_order: string;
};

export type ScheduledTravel = {
 id_viaje: number;
 name: string;
 ejecutivo: string;
 ultimo_envio_ejecutivo: string;
 codigo_postal: number;
 distancia_km: number;
 tiempo_estimado_horas: number;
 observacion_ubicacion: string;
 inicio_programado: string;
};