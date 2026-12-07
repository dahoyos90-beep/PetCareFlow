package com.petcareflow.controller;

import com.petcareflow.dto.AtencionEstadoRequestDTO;
import com.petcareflow.dto.AtencionRequestDTO;
import com.petcareflow.dto.AtencionResponseDTO;
import com.petcareflow.entity.EstadoAtencion;
import com.petcareflow.entity.TipoServicio;
import com.petcareflow.exception.AtencionNoEncontradaException;
import com.petcareflow.exception.MascotaNoEncontradaException;
import com.petcareflow.exception.FalloEnvioNotificacionException;
import com.petcareflow.exception.NotificacionNoPendienteException;
import com.petcareflow.exception.TransicionInvalidaException;
import com.petcareflow.service.AtencionService;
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
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.doReturn;
import static org.mockito.Mockito.doThrow;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.patch;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@WebMvcTest(AtencionController.class)
class AtencionControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private AtencionService atencionService;

    @TestConfiguration
    static class TestConfig {
        @Bean
        @Primary
        AtencionService atencionService() {
            return mock(AtencionService.class);
        }
    }

    @Test
    void postValidoRetorna201() throws Exception {
        when(atencionService.crear(any(AtencionRequestDTO.class))).thenReturn(response(EstadoAtencion.EN_ATENCION));

        mockMvc.perform(post("/api/v1/atenciones")
                        .contentType("application/json")
                        .content("""
                                {
                                  "mascotaId": 10,
                                  "tipoServicio": "BANO_Y_CORTE",
                                  "notasServicio": "Collar rojo"
                                }
                                """))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.estado").value("EN_ATENCION"))
                .andExpect(jsonPath("$.notificacionEnviada").value(true));
    }

    @Test
    void postMascotaInexistenteRetorna404() throws Exception {
        when(atencionService.crear(any(AtencionRequestDTO.class)))
                .thenThrow(new MascotaNoEncontradaException(99L));

        mockMvc.perform(post("/api/v1/atenciones")
                        .contentType("application/json")
                        .content("""
                                {"mascotaId":99,"tipoServicio":"BANO_Y_CORTE"}
                                """))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.status").value(404));
    }

    @Test
    void postTipoServicioInvalidoRetorna400() throws Exception {
        mockMvc.perform(post("/api/v1/atenciones")
                        .contentType("application/json")
                        .content("""
                                {"mascotaId":10,"tipoServicio":"PELUQUERIA"}
                                """))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.status").value(400))
                .andExpect(jsonPath("$.message").value("Tipo de servicio invalido"));
    }

    @Test
    void patchTransicionValidaRetorna200() throws Exception {
        when(atencionService.cambiarEstado(eq(100L), any(AtencionEstadoRequestDTO.class)))
                .thenReturn(response(EstadoAtencion.LISTA_PARA_RECOGER));

        mockMvc.perform(patch("/api/v1/atenciones/100/estado")
                        .contentType("application/json")
                        .content("""
                                {"estado":"LISTA_PARA_RECOGER","notasServicio":"Lista"}
                                """))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.estado").value("LISTA_PARA_RECOGER"));
    }

    @Test
    void patchTransicionInvalidaRetorna409() throws Exception {
        when(atencionService.cambiarEstado(eq(100L), any(AtencionEstadoRequestDTO.class)))
                .thenThrow(new TransicionInvalidaException(
                        EstadoAtencion.EN_ATENCION,
                        EstadoAtencion.ENTREGADA
                ));

        mockMvc.perform(patch("/api/v1/atenciones/100/estado")
                        .contentType("application/json")
                        .content("""
                                {"estado":"ENTREGADA"}
                                """))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.status").value(409));
    }

    @Test
    void patchAtencionInexistenteRetorna404() throws Exception {
        when(atencionService.cambiarEstado(eq(404L), any(AtencionEstadoRequestDTO.class)))
                .thenThrow(new AtencionNoEncontradaException(404L));

        mockMvc.perform(patch("/api/v1/atenciones/404/estado")
                        .contentType("application/json")
                        .content("""
                                {"estado":"ENTREGADA"}
                                """))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.status").value(404));
    }

    @Test
    void postReintentoExitosoRetornaAtencionActualizada() throws Exception {
        doReturn(response(EstadoAtencion.EN_ATENCION))
                .when(atencionService).reintentarNotificacion(100L);

        mockMvc.perform(post("/api/v1/atenciones/100/notificacion/reintentar"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.notificacionEnviada").value(true));
    }

    @Test
    void postReintentoSinPendienteRetorna409() throws Exception {
        doThrow(new NotificacionNoPendienteException(100L))
                .when(atencionService).reintentarNotificacion(100L);

        mockMvc.perform(post("/api/v1/atenciones/100/notificacion/reintentar"))
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.status").value(409));
    }

    @Test
    void postReintentoFallidoRetorna502() throws Exception {
        doThrow(new FalloEnvioNotificacionException())
                .when(atencionService).reintentarNotificacion(100L);

        mockMvc.perform(post("/api/v1/atenciones/100/notificacion/reintentar"))
                .andExpect(status().isBadGateway())
                .andExpect(jsonPath("$.status").value(502));
    }

    @Test
    void postReintentoConCorreoAlternoRetorna200() throws Exception {
        doReturn(response(EstadoAtencion.EN_ATENCION))
                .when(atencionService).reintentarNotificacion(100L, "alterno@ejemplo.com");

        mockMvc.perform(post("/api/v1/atenciones/100/reintentar-notificacion")
                        .contentType("application/json")
                        .content("""
                                {"email":"alterno@ejemplo.com"}
                                """))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.notificacionEnviada").value(true));
    }

    @Test
    void postReintentoConCorreoAlternoInvalidoRetorna400() throws Exception {
        mockMvc.perform(post("/api/v1/atenciones/100/reintentar-notificacion")
                        .contentType("application/json")
                        .content("""
                                {"email":"correo-invalido"}
                                """))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.status").value(400));
    }

    @Test
    void getConFiltroValidoRetorna200() throws Exception {
        when(atencionService.listar(any())).thenReturn(List.of(response(EstadoAtencion.EN_ATENCION)));

        mockMvc.perform(get("/api/v1/atenciones").param("estado", "EN_ATENCION"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$[0].estado").value("EN_ATENCION"));
    }

    @Test
    void getConFiltroInvalidoRetorna400() throws Exception {
        mockMvc.perform(get("/api/v1/atenciones").param("estado", "INEXISTENTE"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.status").value(400))
                .andExpect(jsonPath("$.message").value("Estado de atencion invalido"));
    }

    private AtencionResponseDTO response(EstadoAtencion estado) {
        return new AtencionResponseDTO(
                100L,
                10L,
                "Max",
                "Carlos",
                "carlos@ejemplo.com",
                TipoServicio.BANO_Y_CORTE,
                estado,
                "Collar rojo",
                true,
                Instant.parse("2026-12-01T20:10:00Z"),
                Instant.parse("2026-12-01T20:10:00Z")
        );
    }
}
