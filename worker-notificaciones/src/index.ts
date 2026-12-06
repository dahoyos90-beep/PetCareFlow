import { renderCancelada, renderIngreso, renderLista } from "./templates";
import type { Env, NotifyEvent, NotifyPayload } from "./types";

const EVENTS = [
	"INGRESO_SERVICIO",
	"MASCOTA_LISTA",
	"ATENCION_CANCELADA",
] as const satisfies readonly NotifyEvent[];

const SERVICE_TYPES = [
	"BANO_Y_CORTE",
	"GUARDERIA_DIA",
	"CONSULTA_GENERAL",
	"DESPARASITACION",
] as const;

const STATES = ["EN_ATENCION", "LISTA_PARA_RECOGER", "CANCELADA"] as const;

const RESEND_URL = "https://api.resend.com/emails";
const RESEND_FROM = "PetCareFlow <onboarding@resend.dev>";

function jsonResponse(
	body: Record<string, unknown>,
	status: number,
): Response {
	return Response.json(body, { status });
}

function isRecord(value: unknown): value is Record<string, unknown> {
	return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isNonEmptyString(value: unknown): value is string {
	return typeof value === "string" && value.trim().length > 0;
}

function isAllowedValue<const T extends readonly string[]>(
	value: string,
	allowed: T,
): value is T[number] {
	return allowed.some((candidate) => candidate === value);
}

function parsePayload(value: unknown): NotifyPayload | Response {
	if (!isRecord(value)) {
		return jsonResponse(
			{ ok: false, error: "Bad Request: missing required fields" },
			400,
		);
	}

	if (
		!isNonEmptyString(value.evento) ||
		!isNonEmptyString(value.to) ||
		!isNonEmptyString(value.duenoNombre) ||
		!isNonEmptyString(value.mascotaNombre) ||
		!isNonEmptyString(value.tipoServicio) ||
		!isNonEmptyString(value.estado)
	) {
		return jsonResponse(
			{ ok: false, error: "Bad Request: missing required fields" },
			400,
		);
	}

	if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.to)) {
		return jsonResponse(
			{ ok: false, error: "Bad Request: invalid to" },
			400,
		);
	}

	if (!isAllowedValue(value.evento, EVENTS)) {
		return jsonResponse(
			{ ok: false, error: "Bad Request: invalid evento" },
			400,
		);
	}

	if (
		!isAllowedValue(value.tipoServicio, SERVICE_TYPES) ||
		!isAllowedValue(value.estado, STATES) ||
		(value.notas !== undefined && typeof value.notas !== "string")
	) {
		return jsonResponse(
			{ ok: false, error: "Bad Request: invalid payload" },
			400,
		);
	}

	return {
		evento: value.evento,
		to: value.to,
		duenoNombre: value.duenoNombre,
		mascotaNombre: value.mascotaNombre,
		tipoServicio: value.tipoServicio,
		estado: value.estado,
		...(typeof value.notas === "string" ? { notas: value.notas } : {}),
	};
}

function getTemplate(payload: NotifyPayload, originalRecipient?: string) {
	switch (payload.evento) {
		case "INGRESO_SERVICIO":
			return renderIngreso(payload, originalRecipient);
		case "MASCOTA_LISTA":
			return renderLista(payload, originalRecipient);
		case "ATENCION_CANCELADA":
			return renderCancelada(payload, originalRecipient);
	}
}

export default {
	async fetch(request: Request, env: Env): Promise<Response> {
		if (request.method !== "POST") {
			return jsonResponse({ ok: false, error: "Method Not Allowed" }, 405);
		}

		if (!new URL(request.url).pathname.endsWith("/notify")) {
			return jsonResponse({ ok: false, error: "Not Found" }, 404);
		}

		if (request.headers.get("x-api-key") !== env.WORKER_SECRET_KEY) {
			return jsonResponse(
				{
					ok: false,
					error: "Unauthorized: invalid or missing x-api-key",
				},
				401,
			);
		}

		let body: unknown;
		try {
			body = await request.json();
		} catch {
			return jsonResponse({ ok: false, error: "Bad Request: invalid JSON" }, 400);
		}

		const payload = parsePayload(body);
		if (payload instanceof Response) {
			return payload;
		}

		const overrideRecipient = env.OVERRIDE_EMAIL_TO;
		const template = getTemplate(
			payload,
			overrideRecipient !== undefined ? payload.to : undefined,
		);
		let resendResponse: Response;
		try {
			resendResponse = await fetch(RESEND_URL, {
				method: "POST",
				headers: {
					Authorization: `Bearer ${env.RESEND_API_KEY}`,
					"Content-Type": "application/json",
				},
				body: JSON.stringify({
					from: RESEND_FROM,
					to: [overrideRecipient ?? payload.to],
					subject: template.subject,
					html: template.html,
				}),
			});
		} catch {
			return jsonResponse(
				{ ok: false, error: "Bad Gateway: Resend API error" },
				502,
			);
		}

		if (!resendResponse.ok) {
			return jsonResponse(
				{ ok: false, error: "Bad Gateway: Resend API error" },
				502,
			);
		}

		let providerResult: unknown;
		try {
			providerResult = await resendResponse.json();
		} catch {
			return jsonResponse(
				{ ok: false, error: "Bad Gateway: Resend API error" },
				502,
			);
		}

		if (!isRecord(providerResult) || !isNonEmptyString(providerResult.id)) {
			return jsonResponse(
				{ ok: false, error: "Bad Gateway: Resend API error" },
				502,
			);
		}

		return jsonResponse({ ok: true, providerId: providerResult.id }, 200);
	},
} satisfies ExportedHandler<Env>;
