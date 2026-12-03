package com.petcareflow.dto;

import com.petcareflow.entity.Especie;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;

import java.math.BigDecimal;

public record MascotaRequestDTO(
        @NotBlank(message = "El nombre es obligatorio")
        String nombre,

        @NotNull(message = "La especie es obligatoria")
        Especie especie,

        String raza,

        @Positive(message = "El peso debe ser mayor a 0")
        BigDecimal pesoKg,

        String notasCuidado,

        @NotNull(message = "El duenoId es obligatorio")
        Long duenoId
) {
}
