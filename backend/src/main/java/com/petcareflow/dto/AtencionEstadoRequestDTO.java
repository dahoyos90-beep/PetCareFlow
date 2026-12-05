package com.petcareflow.dto;

import com.petcareflow.entity.EstadoAtencion;
import jakarta.validation.constraints.NotNull;

public record AtencionEstadoRequestDTO(
        @NotNull(message = "estado es obligatorio")
        EstadoAtencion estado,
        String notasServicio
) {
}
