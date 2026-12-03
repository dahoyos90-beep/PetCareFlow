package com.petcareflow.dto;

import com.petcareflow.entity.Dueno;

import java.time.Instant;

public record DuenoResponseDTO(
        Long id,
        String nombre,
        String correo,
        String telefono,
        Instant creadoEn
) {
    public static DuenoResponseDTO fromEntity(Dueno dueno) {
        return new DuenoResponseDTO(
                dueno.getId(),
                dueno.getNombre(),
                dueno.getCorreo(),
                dueno.getTelefono(),
                dueno.getCreadoEn()
        );
    }
}
