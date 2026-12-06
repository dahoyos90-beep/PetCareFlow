import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import worker from "./index";
import type { Env, NotifyPayload } from "./types";

const testEnv: Env = {
	WORKER_SECRET_KEY: "test-secret",
	RESEND_API_KEY: "re_test-key",
};

const validPayload: NotifyPayload = {
	evento: "INGRESO_SERVICIO",
	to: "carlos.mendoza@ejemplo.com",
	duenoNombre: "Carlos Mendoza",
	mascotaNombre: "Max",
	tipoServicio: "BANO_Y_CORTE",
	estado: "EN_ATENCION",
	notas: "Ingreso sin novedad",
};

const sendEmail = vi.fn<typeof fetch>();

function notifyRequest(payload: unknown, apiKey = testEnv.WORKER_SECRET_KEY) {
	return new Request("https://worker.test/notify", {
		method: "POST",
		headers: {
			...(apiKey ? { "x-api-key": apiKey } : {}),
			"Content-Type": "application/json",
		},
		body: JSON.stringify(payload),
	});
}

async function handle(request: Request, env: Env = testEnv): Promise<Response> {
	return worker.fetch(request, env);
}

function mockResendSuccess(providerId = "email_abc123") {
	sendEmail.mockResolvedValue(
		new Response(JSON.stringify({ id: providerId }), {
			status: 200,
			headers: { "Content-Type": "application/json" },
		}),
	);
}

describe("POST /notify", () => {
	beforeEach(() => {
		sendEmail.mockReset();
		vi.stubGlobal("fetch", sendEmail);
	});

	afterEach(() => {
		vi.unstubAllGlobals();
	});

	it("responde 401 cuando falta x-api-key", async () => {
		const response = await handle(notifyRequest(validPayload, ""));

		expect(response.status).toBe(401);
		expect(sendEmail).not.toHaveBeenCalled();
	});

	it("responde 401 con una x-api-key invalida", async () => {
		const response = await handle(notifyRequest(validPayload, "wrong-secret"));

		expect(response.status).toBe(401);
		expect(sendEmail).not.toHaveBeenCalled();
	});

	it("responde 400 para JSON invalido", async () => {
		const response = await handle(
			new Request("https://worker.test/notify", {
				method: "POST",
				headers: { "x-api-key": testEnv.WORKER_SECRET_KEY },
				body: "{",
			}),
		);

		expect(response.status).toBe(400);
		expect(sendEmail).not.toHaveBeenCalled();
	});

	it("responde 400 cuando faltan campos requeridos", async () => {
		const response = await handle(notifyRequest({ evento: "INGRESO_SERVICIO" }));

		expect(response.status).toBe(400);
		expect(sendEmail).not.toHaveBeenCalled();
	});

	it("responde 400 para un evento no soportado", async () => {
		const response = await handle(
			notifyRequest({ ...validPayload, evento: "OTRO_EVENTO" }),
		);

		expect(response.status).toBe(400);
		expect(sendEmail).not.toHaveBeenCalled();
	});

	it("responde 400 si el correo no cumple el contrato", async () => {
		const response = await handle(
			notifyRequest({ ...validPayload, to: "no-es-un-correo" }),
		);

		expect(response.status).toBe(400);
		expect(sendEmail).not.toHaveBeenCalled();
	});

	it.each([
		{ tipoServicio: "SERVICIO_INVALIDO" },
		{ estado: "ESTADO_INVALIDO" },
	])("responde 400 para enumeraciones fuera del contrato", async (changes) => {
		const response = await handle(
			notifyRequest({ ...validPayload, ...changes }),
		);

		expect(response.status).toBe(400);
		expect(sendEmail).not.toHaveBeenCalled();
	});

	it.each([
		{
			evento: "INGRESO_SERVICIO",
			estado: "EN_ATENCION",
			expectedSubject: "PetCareFlow: Max ha ingresado a BANO_Y_CORTE",
			expectedContent: "ha ingresado al servicio",
		},
		{
			evento: "MASCOTA_LISTA",
			estado: "LISTA_PARA_RECOGER",
			expectedSubject: "PetCareFlow: Max ya esta lista para recoger",
			expectedContent: "lista para recoger",
		},
		{
			evento: "ATENCION_CANCELADA",
			estado: "CANCELADA",
			expectedSubject: "PetCareFlow: Atencion cancelada para Max",
			expectedContent: "fue cancelada",
		},
	] as const)(
		"envia la plantilla $evento a Resend",
		async ({ evento, estado, expectedSubject, expectedContent }) => {
			mockResendSuccess();
			const response = await handle(
				notifyRequest({ ...validPayload, evento, estado }),
			);

			expect(response.status).toBe(200);
			expect(await response.json()).toEqual({
				ok: true,
				providerId: "email_abc123",
			});
			expect(sendEmail).toHaveBeenCalledOnce();
			expect(sendEmail).toHaveBeenCalledWith(
				"https://api.resend.com/emails",
				expect.objectContaining({
					method: "POST",
					headers: {
						Authorization: `Bearer ${testEnv.RESEND_API_KEY}`,
						"Content-Type": "application/json",
					},
				}),
			);

			const [, options] = sendEmail.mock.calls[0];
			const email = JSON.parse(String(options?.body)) as {
				from: string;
				to: string[];
				subject: string;
				html: string;
			};
			expect(email).toEqual(
				expect.objectContaining({
					from: "PetCareFlow <onboarding@resend.dev>",
					to: [validPayload.to],
					subject: expectedSubject,
				}),
			);
			expect(email.html).toContain(expectedContent);
			expect(email.html).toContain("Ingreso sin novedad");
			expect(email.html).toContain("max-width:600px");
			expect(email.html).not.toContain("Destinatario original:");
		},
	);

	it("redirige a OVERRIDE_EMAIL_TO e informa el destinatario original escapado", async () => {
		mockResendSuccess();
		const payload = { ...validPayload, to: "owner<&>@example.com" };
		const response = await handle(notifyRequest(payload), {
			...testEnv,
			OVERRIDE_EMAIL_TO: "dahoyos90@gmail.com",
		});

		expect(response.status).toBe(200);
		const [, options] = sendEmail.mock.calls[0];
		const email = JSON.parse(String(options?.body)) as {
			to: string[];
			html: string;
		};
		expect(email.to).toEqual(["dahoyos90@gmail.com"]);
		expect(email.html).toContain(
			"<strong>Destinatario original:</strong> owner&lt;&amp;&gt;@example.com",
		);
		expect(email.html).not.toContain("owner<&>@example.com");
		expect(payload.to).toBe("owner<&>@example.com");
	});

	it("escapa valores del payload antes de insertarlos en el HTML", async () => {
		mockResendSuccess();
		await handle(
			notifyRequest({
				...validPayload,
				duenoNombre: "<img src=x>",
				notas: "<script>alert(1)</script>",
			}),
		);

		const [, options] = sendEmail.mock.calls[0];
		const email = JSON.parse(String(options?.body)) as { html: string };
		expect(email.html).toContain("&lt;img src=x&gt;");
		expect(email.html).toContain("&lt;script&gt;alert(1)&lt;/script&gt;");
		expect(email.html).not.toContain("<script>");
	});

	it("responde 502 cuando Resend devuelve un error", async () => {
		sendEmail.mockResolvedValue(new Response("provider error", { status: 500 }));
		const response = await handle(notifyRequest(validPayload));

		expect(response.status).toBe(502);
		expect(await response.json()).toEqual({
			ok: false,
			error: "Bad Gateway: Resend API error",
		});
	});

	it("responde 502 cuando falla la conexion con Resend", async () => {
		sendEmail.mockRejectedValue(new Error("network error"));
		const response = await handle(notifyRequest(validPayload));

		expect(response.status).toBe(502);
		expect(await response.json()).toEqual({
			ok: false,
			error: "Bad Gateway: Resend API error",
		});
	});

	it("responde 405 si el metodo no es POST y 404 para otras rutas", async () => {
		const methodResponse = await handle(
			new Request("https://worker.test/notify"),
		);
		const routeResponse = await handle(
			new Request("https://worker.test/other", {
				method: "POST",
				headers: { "x-api-key": testEnv.WORKER_SECRET_KEY },
			}),
		);

		expect(methodResponse.status).toBe(405);
		expect(routeResponse.status).toBe(404);
	});
});
