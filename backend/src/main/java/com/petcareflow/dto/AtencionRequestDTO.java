package com.petcareflow.dto;

import com.petcareflow.entity.TipoServicio;
import jakarta.validation.constraints.NotNull;

public record AtencionRequestDTO(
        @NotNull(message = "mascotaId es obligatorio")
        Long mascotaId,
        @NotNull(message = "tipoServicio es obligatorio")
        TipoServicio tipoServicio,
        String notasServicio
) {
}
