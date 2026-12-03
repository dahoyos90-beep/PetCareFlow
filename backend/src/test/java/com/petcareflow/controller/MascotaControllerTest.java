package com.petcareflow.controller;

import com.petcareflow.dto.MascotaRequestDTO;
import com.petcareflow.dto.MascotaResponseDTO;
import com.petcareflow.entity.Especie;
import com.petcareflow.exception.DuenoNoEncontradoException;
import com.petcareflow.service.MascotaService;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.TestConfiguration;
import org.springframework.boot.webmvc.test.autoconfigure.WebMvcTest;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Primary;
import org.springframework.test.web.servlet.MockMvc;

import java.math.BigDecimal;
import java.util.List;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@WebMvcTest(MascotaController.class)
class MascotaControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private MascotaService mascotaService;

    @TestConfiguration
    static class TestConfig {
        @Bean
        @Primary
        public MascotaService mascotaService() {
            return mock(MascotaService.class);
        }
    }

    @Test
    void postValidoRetorna201() throws Exception {
        MascotaResponseDTO response = new MascotaResponseDTO(
                10L, "Max", Especie.PERRO, "Beagle", new BigDecimal("12.50"),
                "Alergico", 1L, "Carlos Mendoza", "carlos@ejemplo.com"
        );
        when(mascotaService.crear(any(MascotaRequestDTO.class))).thenReturn(response);

        mockMvc.perform(post("/api/v1/mascotas")
                        .contentType("application/json")
                        .content("""
                                {
                                  "nombre": "Max",
                                  "especie": "PERRO",
                                  "raza": "Beagle",
                                  "pesoKg": 12.50,
                                  "notasCuidado": "Alergico",
                                  "duenoId": 1
                                }
                                """))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.id").value(10))
                .andExpect(jsonPath("$.duenoId").value(1));
    }

    @Test
    void postDuenoInexistenteRetorna404() throws Exception {
        when(mascotaService.crear(any(MascotaRequestDTO.class)))
                .thenThrow(new DuenoNoEncontradoException(99L));

        mockMvc.perform(post("/api/v1/mascotas")
                        .contentType("application/json")
                        .content("""
                                {"nombre":"Max","especie":"PERRO","duenoId":99}
                                """))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.status").value(404));
    }

    @Test
    void postPesoInvalidoRetorna400() throws Exception {
        mockMvc.perform(post("/api/v1/mascotas")
                        .contentType("application/json")
                        .content("""
                                {"nombre":"Max","especie":"PERRO","pesoKg":0,"duenoId":1}
                                """))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.status").value(400));
    }

    @Test
    void postEspecieInvalidaRetorna400() throws Exception {
        mockMvc.perform(post("/api/v1/mascotas")
                        .contentType("application/json")
                        .content("""
                                {"nombre":"Max","especie":"AVE","pesoKg":12.5,"duenoId":1}
                                """))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.status").value(400));
    }

    @Test
    void getRetornaLista() throws Exception {
        when(mascotaService.listar()).thenReturn(List.of());

        mockMvc.perform(get("/api/v1/mascotas"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$").isArray())
                .andExpect(jsonPath("$").isEmpty());
    }
}
