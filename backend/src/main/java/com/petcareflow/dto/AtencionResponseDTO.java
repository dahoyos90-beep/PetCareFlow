package com.petcareflow.dto;

import com.petcareflow.entity.Atencion;
import com.petcareflow.entity.EstadoAtencion;
import com.petcareflow.entity.TipoServicio;

import java.time.Instant;

public record AtencionResponseDTO(
        Long id,
        Long mascotaId,
        String mascotaNombre,
        String duenoNombre,
        String duenoCorreo,
        TipoServicio tipoServicio,
        EstadoAtencion estado,
        String notasServicio,
        boolean notificacionEnviada,
        Instant fechaIngreso,
        Instant fechaActualizacion
) {
    public static AtencionResponseDTO fromEntity(Atencion atencion) {
        return new AtencionResponseDTO(
                atencion.getId(),
                atencion.getMascota().getId(),
                atencion.getMascota().getNombre(),
                atencion.getMascota().getDueno().getNombre(),
                atencion.getMascota().getDueno().getCorreo(),
                atencion.getTipoServicio(),
                atencion.getEstado(),
                atencion.getNotasServicio(),
                atencion.isNotificacionEnviada(),
                atencion.getFechaIngreso(),
                atencion.getFechaActualizacion()
        );
    }
}
