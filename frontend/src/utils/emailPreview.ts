import type { Atencion } from '../types/atencion';

export interface EmailPreview {
  subject: string;
  html: string;
}

function escapeHtml(value: string): string {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function renderEmail(
  title: string,
  message: string,
  attention: Atencion,
  stateForEmail: Atencion['estado'],
): string {
  const notes = attention.notasServicio?.trim() || 'Sin observaciones adicionales.';

  return `<!doctype html>
<html lang="es">
<head>
\t<meta charset="utf-8">
\t<meta name="viewport" content="width=device-width, initial-scale=1">
\t<title>${escapeHtml(title)}</title>
</head>
<body style="margin:0;padding:24px;background-color:#f4f7f5;font-family:Arial,sans-serif;color:#24332b;">
\t<table role="presentation" style="width:100%;max-width:600px;margin:0 auto;border-collapse:collapse;background-color:#ffffff;border-radius:12px;overflow:hidden;">
\t\t<tr>
\t\t\t<td style="padding:28px 32px;background-color:#19734b;color:#ffffff;">
\t\t\t\t<p style="margin:0 0 8px;font-size:13px;letter-spacing:1px;text-transform:uppercase;">PetCareFlow</p>
\t\t\t\t<h1 style="margin:0;font-size:24px;line-height:1.3;">${escapeHtml(title)}</h1>
\t\t\t</td>
\t\t</tr>
\t\t<tr>
\t\t\t<td style="padding:28px 32px;">
\t\t\t\t<p style="margin:0 0 16px;font-size:16px;line-height:1.6;">Hola ${escapeHtml(attention.duenoNombre)}, ${escapeHtml(message)}</p>
\t\t\t\t<table role="presentation" style="width:100%;border-collapse:collapse;font-size:15px;line-height:1.6;">
\t\t\t\t\t<tr><td style="padding:8px 0;font-weight:bold;">Mascota</td><td style="padding:8px 0;">${escapeHtml(attention.mascotaNombre)}</td></tr>
\t\t\t\t\t<tr><td style="padding:8px 0;font-weight:bold;">Servicio</td><td style="padding:8px 0;">${escapeHtml(attention.tipoServicio)}</td></tr>
\t\t\t\t\t<tr><td style="padding:8px 0;font-weight:bold;">Estado</td><td style="padding:8px 0;">${escapeHtml(stateForEmail)}</td></tr>
\t\t\t\t</table>
\t\t\t\t<p style="margin:20px 0 0;font-size:14px;line-height:1.6;"><strong>Observaciones:</strong> ${escapeHtml(notes)}</p>
\t\t\t\t<p style="margin:24px 0 0;font-size:14px;line-height:1.6;">Gracias por confiar en PetCareFlow.</p>
\t\t\t</td>
\t\t</tr>
\t</table>
</body>
</html>`;
}

/**
 * Genera la vista previa exacta del correo HTML enviado por el Worker
 * según el estado actual de la atención.
 */
export function buildEmailPreview(attention: Atencion): EmailPreview {
  if (attention.estado === 'EN_ATENCION') {
    return {
      subject: `PetCareFlow: ${attention.mascotaNombre} ha ingresado a ${attention.tipoServicio}`,
      html: renderEmail(
        'Tu mascota ha ingresado al servicio',
        'te contamos que tu mascota ha ingresado al servicio.',
        attention,
        'EN_ATENCION',
      ),
    };
  }

  if (attention.estado === 'CANCELADA') {
    return {
      subject: `PetCareFlow: Atencion cancelada para ${attention.mascotaNombre}`,
      html: renderEmail(
        'Atencion cancelada',
        'te informamos que la atencion de tu mascota fue cancelada.',
        attention,
        'CANCELADA',
      ),
    };
  }

  return {
    subject: `PetCareFlow: ${attention.mascotaNombre} ya esta lista para recoger`,
    html: renderEmail(
      'Lista para recoger',
      'tu mascota ya esta lista para recoger.',
      attention,
      'LISTA_PARA_RECOGER',
    ),
  };
}
