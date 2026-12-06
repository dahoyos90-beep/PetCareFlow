export type NotifyEvent =
	| "INGRESO_SERVICIO"
	| "MASCOTA_LISTA"
	| "ATENCION_CANCELADA";

export type TipoServicio =
	| "BANO_Y_CORTE"
	| "GUARDERIA_DIA"
	| "CONSULTA_GENERAL"
	| "DESPARASITACION";

export type EstadoAtencion =
	| "EN_ATENCION"
	| "LISTA_PARA_RECOGER"
	| "CANCELADA";

export interface NotifyPayload {
	evento: NotifyEvent;
	to: string;
	duenoNombre: string;
	mascotaNombre: string;
	tipoServicio: TipoServicio;
	estado: EstadoAtencion;
	notas?: string;
}

export interface Env {
	WORKER_SECRET_KEY: string;
	RESEND_API_KEY: string;
	OVERRIDE_EMAIL_TO?: string;
}
