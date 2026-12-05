package com.petcareflow.dto;

import com.fasterxml.jackson.annotation.JsonProperty;
import com.petcareflow.entity.EstadoAtencion;
import com.petcareflow.entity.TipoServicio;

public record NotificationPayload(
        String evento,
        @JsonProperty("to") String destinatario,
        String duenoNombre,
        String mascotaNombre,
        TipoServicio tipoServicio,
        EstadoAtencion estado,
        String notas
) {
}
