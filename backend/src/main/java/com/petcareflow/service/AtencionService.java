package com.petcareflow.service;

import com.petcareflow.dto.AtencionEstadoRequestDTO;
import com.petcareflow.dto.AtencionRequestDTO;
import com.petcareflow.dto.AtencionResponseDTO;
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

        if (!notificationClient.enviarNotificacion(payload(evento, atencion))) {
            throw new FalloEnvioNotificacionException();
        }
        return persistenceService.marcarNotificacionEnviada(id);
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
        return new NotificationPayload(
                evento,
                atencion.duenoCorreo(),
                atencion.duenoNombre(),
                atencion.mascotaNombre(),
                atencion.tipoServicio(),
                atencion.estado(),
                atencion.notasServicio()
        );
    }
}
