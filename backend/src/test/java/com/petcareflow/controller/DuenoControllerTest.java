package com.petcareflow.controller;

import com.petcareflow.dto.DuenoRequestDTO;
import com.petcareflow.dto.DuenoResponseDTO;
import com.petcareflow.exception.CorreoDuplicadoException;
import com.petcareflow.service.DuenoService;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.TestConfiguration;
import org.springframework.boot.webmvc.test.autoconfigure.WebMvcTest;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Primary;
import org.springframework.test.web.servlet.MockMvc;

import java.time.Instant;
import java.util.List;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@WebMvcTest(DuenoController.class)
class DuenoControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private DuenoService duenoService;

    @TestConfiguration
    static class TestConfig {
        @Bean
        @Primary
        public DuenoService duenoService() {
            return mock(DuenoService.class);
        }
    }

    @Test
    void postValidoRetorna201() throws Exception {
        DuenoResponseDTO response = new DuenoResponseDTO(
                1L,
                "Carlos Mendoza",
                "carlos.mendoza@ejemplo.com",
                "3105551234",
                Instant.parse("2026-12-01T20:00:00Z")
        );
        when(duenoService.crear(any(DuenoRequestDTO.class))).thenReturn(response);

        mockMvc.perform(post("/api/v1/duenos")
                        .contentType("application/json")
                        .content("""
                                {
                                  "nombre": "Carlos Mendoza",
                                  "correo": "carlos.mendoza@ejemplo.com",
                                  "telefono": "3105551234"
                                }
                                """))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.id").value(1))
                .andExpect(jsonPath("$.correo").value("carlos.mendoza@ejemplo.com"));
    }

    @Test
    void postCorreoInvalidoRetorna400() throws Exception {
        mockMvc.perform(post("/api/v1/duenos")
                        .contentType("application/json")
                        .content("""
                                {
                                  "nombre": "Carlos Mendoza",
                                  "correo": "correo-invalido",
                                  "telefono": "3105551234"
                                }
                                """))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.status").value(400))
                .andExpect(jsonPath("$.path").value("/api/v1/duenos"));
    }

    @Test
    void postCamposVaciosRetorna400() throws Exception {
        mockMvc.perform(post("/api/v1/duenos")
                        .contentType("application/json")
                        .content("""
                                {
                                  "nombre": "",
                                  "correo": "",
                                  "telefono": ""
                                }
                                """))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.status").value(400));
    }

    @Test
    void postCorreoDuplicadoRetorna409() throws Exception {
        when(duenoService.crear(any(DuenoRequestDTO.class)))
                .thenThrow(new CorreoDuplicadoException("carlos.mendoza@ejemplo.com"));

        mockMvc.perform(post("/api/v1/duenos")
                        .contentType("application/json")
                        .content("""
                                {
                                  "nombre": "Carlos Mendoza",
                                  "correo": "carlos.mendoza@ejemplo.com",
                                  "telefono": "3105551234"
                                }
                                """))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.status").value(409));
    }

    @Test
    void getRetornaLista() throws Exception {
        when(duenoService.listar()).thenReturn(List.of());

        mockMvc.perform(get("/api/v1/duenos"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$").isArray())
                .andExpect(jsonPath("$").isEmpty());
    }
}
