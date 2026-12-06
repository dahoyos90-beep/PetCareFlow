import type { NotifyPayload } from "./types";

interface EmailTemplate {
	subject: string;
	html: string;
}

function escapeHtml(value: string): string {
	return value
		.replaceAll("&", "&amp;")
		.replaceAll("<", "&lt;")
		.replaceAll(">", "&gt;")
		.replaceAll('"', "&quot;")
		.replaceAll("'", "&#39;");
}

function renderEmail(
	title: string,
	message: string,
	payload: NotifyPayload,
	originalRecipient?: string,
): string {
	const notes = payload.notas?.trim() || "Sin observaciones adicionales.";
	const recipientNote = originalRecipient
		? `<p style="margin:20px 0 0;font-size:13px;line-height:1.6;"><strong>Destinatario original:</strong> ${escapeHtml(originalRecipient)}</p>`
		: "";

	return `<!doctype html>
<html lang="es">
<head>
	<meta charset="utf-8">
	<meta name="viewport" content="width=device-width, initial-scale=1">
	<title>${escapeHtml(title)}</title>
</head>
<body style="margin:0;padding:24px;background-color:#f4f7f5;font-family:Arial,sans-serif;color:#24332b;">
	<table role="presentation" style="width:100%;max-width:600px;margin:0 auto;border-collapse:collapse;background-color:#ffffff;border-radius:12px;overflow:hidden;">
		<tr>
			<td style="padding:28px 32px;background-color:#19734b;color:#ffffff;">
				<p style="margin:0 0 8px;font-size:13px;letter-spacing:1px;text-transform:uppercase;">PetCareFlow</p>
				<h1 style="margin:0;font-size:24px;line-height:1.3;">${escapeHtml(title)}</h1>
			</td>
		</tr>
		<tr>
			<td style="padding:28px 32px;">
				<p style="margin:0 0 16px;font-size:16px;line-height:1.6;">Hola ${escapeHtml(payload.duenoNombre)}, ${escapeHtml(message)}</p>
				<table role="presentation" style="width:100%;border-collapse:collapse;font-size:15px;line-height:1.6;">
					<tr><td style="padding:8px 0;font-weight:bold;">Mascota</td><td style="padding:8px 0;">${escapeHtml(payload.mascotaNombre)}</td></tr>
					<tr><td style="padding:8px 0;font-weight:bold;">Servicio</td><td style="padding:8px 0;">${escapeHtml(payload.tipoServicio)}</td></tr>
					<tr><td style="padding:8px 0;font-weight:bold;">Estado</td><td style="padding:8px 0;">${escapeHtml(payload.estado)}</td></tr>
				</table>
				<p style="margin:20px 0 0;font-size:14px;line-height:1.6;"><strong>Observaciones:</strong> ${escapeHtml(notes)}</p>
				${recipientNote}
				<p style="margin:24px 0 0;font-size:14px;line-height:1.6;">Gracias por confiar en PetCareFlow.</p>
			</td>
		</tr>
	</table>
</body>
</html>`;
}

export function renderIngreso(
	payload: NotifyPayload,
	originalRecipient?: string,
): EmailTemplate {
	return {
		subject: `PetCareFlow: ${payload.mascotaNombre} ha ingresado a ${payload.tipoServicio}`,
		html: renderEmail(
			"Tu mascota ha ingresado al servicio",
			"te contamos que tu mascota ha ingresado al servicio.",
			payload,
			originalRecipient,
		),
	};
}

export function renderLista(
	payload: NotifyPayload,
	originalRecipient?: string,
): EmailTemplate {
	return {
		subject: `PetCareFlow: ${payload.mascotaNombre} ya esta lista para recoger`,
		html: renderEmail(
			"Lista para recoger",
			"tu mascota ya esta lista para recoger.",
			payload,
			originalRecipient,
		),
	};
}

export function renderCancelada(
	payload: NotifyPayload,
	originalRecipient?: string,
): EmailTemplate {
	return {
		subject: `PetCareFlow: Atencion cancelada para ${payload.mascotaNombre}`,
		html: renderEmail(
			"Atencion cancelada",
			"te informamos que la atencion de tu mascota fue cancelada.",
			payload,
			originalRecipient,
		),
	};
}
