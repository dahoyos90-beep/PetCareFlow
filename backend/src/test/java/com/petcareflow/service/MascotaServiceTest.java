package com.petcareflow.service;

import com.petcareflow.dto.MascotaRequestDTO;
import com.petcareflow.dto.MascotaResponseDTO;
import com.petcareflow.entity.Dueno;
import com.petcareflow.entity.Especie;
import com.petcareflow.entity.Mascota;
import com.petcareflow.exception.DuenoNoEncontradoException;
import com.petcareflow.repository.DuenoRepository;
import com.petcareflow.repository.MascotaRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;

import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;

class MascotaServiceTest {

    private MascotaRepository mascotaRepository;
    private DuenoRepository duenoRepository;
    private MascotaService mascotaService;

    @BeforeEach
    void setUp() {
        mascotaRepository = mock(MascotaRepository.class);
        duenoRepository = mock(DuenoRepository.class);
        mascotaService = new MascotaService(mascotaRepository, duenoRepository);
    }

    @Test
    void crearMascotaValidaDevuelveDatosDelDueno() {
        Dueno dueno = new Dueno("Carlos Mendoza", "carlos@ejemplo.com", "3105551234");
        dueno.setId(1L);
        Mascota mascota = new Mascota();
        mascota.setId(10L);
        mascota.setNombre("Max");
        mascota.setEspecie(Especie.PERRO);
        mascota.setRaza("Beagle");
        mascota.setPesoKg(new BigDecimal("12.50"));
        mascota.setNotasCuidado("Alergico");
        mascota.setDueno(dueno);

        MascotaRequestDTO request = new MascotaRequestDTO(
                "Max", Especie.PERRO, "Beagle", new BigDecimal("12.50"),
                "Alergico", 1L
        );
        when(duenoRepository.findById(1L)).thenReturn(Optional.of(dueno));
        when(mascotaRepository.save(any(Mascota.class))).thenReturn(mascota);

        MascotaResponseDTO result = mascotaService.crear(request);

        assertEquals(10L, result.id());
        assertEquals(1L, result.duenoId());
        assertEquals("Carlos Mendoza", result.duenoNombre());
    }

    @Test
    void crearMascotaConDuenoInexistenteLanzaExcepcion() {
        MascotaRequestDTO request = new MascotaRequestDTO(
                "Max", Especie.PERRO, "Beagle", new BigDecimal("12.50"),
                null, 99L
        );
        when(duenoRepository.findById(99L)).thenReturn(Optional.empty());

        assertThrows(DuenoNoEncontradoException.class, () -> mascotaService.crear(request));
    }

    @Test
    void listarDevuelveListaVacia() {
        when(mascotaRepository.findAll()).thenReturn(List.of());
        assertEquals(List.of(), mascotaService.listar());
    }

    @Test
    void listarOrdenaMascotasPorNombreSinDistinguirMayusculasNiTildes() {
        Dueno dueno = new Dueno("Ana Ruiz", "ana@example.com", "3001234567");
        dueno.setId(1L);
        Mascota zulu = new Mascota();
        zulu.setId(1L);
        zulu.setNombre("Zulu");
        zulu.setDueno(dueno);
        Mascota luna = new Mascota();
        luna.setId(2L);
        luna.setNombre("Luna");
        luna.setDueno(dueno);
        Mascota anita = new Mascota();
        anita.setId(3L);
        anita.setNombre("Ánita");
        anita.setDueno(dueno);
        when(mascotaRepository.findAll()).thenReturn(List.of(zulu, luna, anita));

        assertEquals(
                List.of("Ánita", "Luna", "Zulu"),
                mascotaService.listar().stream().map(MascotaResponseDTO::nombre).toList()
        );
    }
}
