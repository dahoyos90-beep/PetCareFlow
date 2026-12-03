package com.petcareflow.service;

import com.petcareflow.dto.DuenoRequestDTO;
import com.petcareflow.dto.DuenoResponseDTO;
import com.petcareflow.entity.Dueno;
import com.petcareflow.exception.CorreoDuplicadoException;
import com.petcareflow.repository.DuenoRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

import java.time.Instant;
import java.util.List;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;

class DuenoServiceTest {

    private DuenoRepository duenoRepository;
    private DuenoService duenoService;

    @BeforeEach
    void setUp() {
        duenoRepository = mock(DuenoRepository.class);
        duenoService = new DuenoService(duenoRepository);
    }

    @Test
    void crearDuenoValidoPersisteYDevuelveDto() {
        DuenoRequestDTO request = new DuenoRequestDTO(
                "Carlos Mendoza",
                "carlos.mendoza@ejemplo.com",
                "3105551234"
        );
        Dueno dueno = new Dueno(
                request.nombre(),
                request.correo(),
                request.telefono()
        );
        dueno.setId(1L);
        dueno.setCreadoEn(Instant.parse("2026-12-01T20:00:00Z"));

        when(duenoRepository.existsByCorreo(request.correo())).thenReturn(false);
        when(duenoRepository.save(any(Dueno.class))).thenReturn(dueno);

        DuenoResponseDTO result = duenoService.crear(request);

        assertEquals(1L, result.id());
        assertEquals("Carlos Mendoza", result.nombre());
        assertEquals("carlos.mendoza@ejemplo.com", result.correo());
    }

    @Test
    void crearDuenoConCorreoDuplicadoLanzaExcepcion() {
        DuenoRequestDTO request = new DuenoRequestDTO(
                "Carlos Mendoza",
                "carlos.mendoza@ejemplo.com",
                "3105551234"
        );
        when(duenoRepository.existsByCorreo(request.correo())).thenReturn(true);

        assertThrows(CorreoDuplicadoException.class, () -> duenoService.crear(request));
    }

    @Test
    void listarDevuelveListaVacia() {
        when(duenoRepository.findAll()).thenReturn(List.of());

        assertEquals(List.of(), duenoService.listar());
    }
}
