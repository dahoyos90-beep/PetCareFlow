package com.petcareflow.dto;

import com.petcareflow.entity.Mascota;
import com.petcareflow.entity.Especie;

import java.math.BigDecimal;

public record MascotaResponseDTO(
        Long id,
        String nombre,
        Especie especie,
        String raza,
        BigDecimal pesoKg,
        String notasCuidado,
        Long duenoId,
        String duenoNombre,
        String duenoCorreo
) {
    public static MascotaResponseDTO fromEntity(Mascota mascota) {
        return new MascotaResponseDTO(
                mascota.getId(),
                mascota.getNombre(),
                mascota.getEspecie(),
                mascota.getRaza(),
                mascota.getPesoKg(),
                mascota.getNotasCuidado(),
                mascota.getDueno().getId(),
                mascota.getDueno().getNombre(),
                mascota.getDueno().getCorreo()
        );
    }
}
