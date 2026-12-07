package com.petcareflow.service;

import com.petcareflow.dto.AtencionEstadoRequestDTO;
import com.petcareflow.dto.AtencionRequestDTO;
import com.petcareflow.dto.AtencionResponseDTO;
import com.petcareflow.dto.NotificationEmailPreviewDTO;
import com.petcareflow.dto.NotificationPayload;
import com.petcareflow.entity.EstadoAtencion;
import com.petcareflow.exception.FalloEnvioNotificacionException;
import com.petcareflow.exception.NotificacionNoPendienteException;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Optional;

@Service
public class AtencionService {

    private final AtencionPersistenceService persistenceService;
    private final WorkerNotificationClient notificationClient;

    public AtencionService(
            AtencionPersistenceService persistenceService,
            WorkerNotificationClient notificationClient
    ) {
        this.persistenceService = persistenceService;
        this.notificationClient = notificationClient;
    }

    public AtencionResponseDTO crear(AtencionRequestDTO request) {
        AtencionResponseDTO atencion = persistenceService.crear(request);
        NotificationPayload payload = payload("INGRESO_SERVICIO", atencion);
        return enviarYMarcar(atencion, payload);
    }

    public AtencionResponseDTO cambiarEstado(Long id, AtencionEstadoRequestDTO request) {
        AtencionResponseDTO atencion = persistenceService.cambiarEstado(id, request);
        String evento = switch (atencion.estado()) {
            case LISTA_PARA_RECOGER -> "MASCOTA_LISTA";
            case CANCELADA -> "ATENCION_CANCELADA";
            case EN_ATENCION, ENTREGADA -> null;
        };

        if (evento == null) {
            return atencion;
        }
        return enviarYMarcar(atencion, payload(evento, atencion));
    }

    public AtencionResponseDTO reintentarNotificacion(Long id) {
        return reintentarNotificacion(id, null);
    }

    public AtencionResponseDTO reintentarNotificacion(Long id, String emailAlterno) {
        AtencionResponseDTO atencion = persistenceService.obtener(id);
        if (atencion.notificacionEnviada()) {
            throw new NotificacionNoPendienteException(id);
        }

        String evento = switch (atencion.estado()) {
            case EN_ATENCION -> "INGRESO_SERVICIO";
            case LISTA_PARA_RECOGER -> "MASCOTA_LISTA";
            case CANCELADA -> "ATENCION_CANCELADA";
            case ENTREGADA -> null;
        };
        if (evento == null) {
            throw new NotificacionNoPendienteException(id);
        }

        String destinatario = emailAlterno == null || emailAlterno.isBlank()
                ? atencion.duenoCorreo()
                : emailAlterno.trim();
        NotificationPayload notificationPayload =
                payload(evento, atencion, destinatario, atencion.estado());
        if (!notificationClient.enviarNotificacion(notificationPayload)) {
            throw new FalloEnvioNotificacionException();
        }
        return persistenceService.marcarNotificacionEnviada(id);
    }

    public NotificationEmailPreviewDTO obtenerVistaPreviaNotificacion(Long id) {
        AtencionResponseDTO atencion = persistenceService.obtener(id);
        NotificationPayload payload = switch (atencion.estado()) {
            case EN_ATENCION -> payload("INGRESO_SERVICIO", atencion);
            case LISTA_PARA_RECOGER -> payload("MASCOTA_LISTA", atencion);
            case CANCELADA -> payload("ATENCION_CANCELADA", atencion);
            case ENTREGADA -> payload(
                    "MASCOTA_LISTA",
                    atencion,
                    atencion.duenoCorreo(),
                    EstadoAtencion.LISTA_PARA_RECOGER
            );
        };
        return notificationClient.obtenerVistaPrevia(payload);
    }

    public List<AtencionResponseDTO> listar(Optional<EstadoAtencion> estado) {
        return persistenceService.listar(estado);
    }

    private AtencionResponseDTO enviarYMarcar(AtencionResponseDTO atencion, NotificationPayload payload) {
        if (!notificationClient.enviarNotificacion(payload)) {
            return atencion;
        }
        return persistenceService.marcarNotificacionEnviada(atencion.id());
    }

    private NotificationPayload payload(String evento, AtencionResponseDTO atencion) {
        return payload(evento, atencion, atencion.duenoCorreo(), atencion.estado());
    }

    private NotificationPayload payload(
            String evento,
            AtencionResponseDTO atencion,
            String recipient,
            EstadoAtencion state
    ) {
        return new NotificationPayload(
                evento,
                recipient,
                atencion.duenoNombre(),
                atencion.mascotaNombre(),
                atencion.tipoServicio(),
                state,
                atencion.notasServicio()
        );
    }
}
