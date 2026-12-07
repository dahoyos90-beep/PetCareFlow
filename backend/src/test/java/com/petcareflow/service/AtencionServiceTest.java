package com.petcareflow.service;

import com.petcareflow.dto.AtencionEstadoRequestDTO;
import com.petcareflow.dto.AtencionRequestDTO;
import com.petcareflow.dto.AtencionResponseDTO;
import com.petcareflow.dto.NotificationPayload;
import com.petcareflow.entity.Atencion;
import com.petcareflow.entity.Dueno;
import com.petcareflow.entity.EstadoAtencion;
import com.petcareflow.entity.Especie;
import com.petcareflow.entity.Mascota;
import com.petcareflow.entity.TipoServicio;
import com.petcareflow.exception.MascotaNoEncontradaException;
import com.petcareflow.exception.FalloEnvioNotificacionException;
import com.petcareflow.exception.NotificacionNoPendienteException;
import com.petcareflow.exception.TransicionInvalidaException;
import com.petcareflow.repository.AtencionRepository;
import com.petcareflow.repository.MascotaRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.mockito.ArgumentCaptor;

import java.time.Instant;
import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.times;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

class AtencionServiceTest {

    private AtencionRepository atencionRepository;
    private MascotaRepository mascotaRepository;
    private WorkerNotificationClient notificationClient;
    private AtencionService atencionService;
    private Atencion persistedAtencion;

    @BeforeEach
    void setUp() {
        atencionRepository = mock(AtencionRepository.class);
        mascotaRepository = mock(MascotaRepository.class);
        notificationClient = mock(WorkerNotificationClient.class);
        persistedAtencion = null;
        AtencionPersistenceService persistenceService =
                new AtencionPersistenceService(atencionRepository, mascotaRepository);
        atencionService = new AtencionService(persistenceService, notificationClient);

        when(atencionRepository.findById(any())).thenAnswer(invocation -> Optional.ofNullable(persistedAtencion));
        when(atencionRepository.save(any())).thenAnswer(invocation -> {
            Atencion atencion = invocation.getArgument(0);
            if (atencion.getId() == null) {
                atencion.setId(100L);
            }
            if (atencion.getFechaIngreso() == null) {
                atencion.setFechaIngreso(Instant.parse("2026-12-01T20:10:00Z"));
            }
            if (atencion.getFechaActualizacion() == null) {
                atencion.setFechaActualizacion(atencion.getFechaIngreso());
            }
            persistedAtencion = atencion;
            return atencion;
        });
    }

    @Test
    void crearAtencionFuerzaEstadoYEnviaEventoDeIngreso() {
        when(mascotaRepository.findById(10L)).thenReturn(Optional.of(mascota()));
        when(notificationClient.enviarNotificacion(any())).thenReturn(true);

        AtencionResponseDTO result = atencionService.crear(
                new AtencionRequestDTO(10L, TipoServicio.BANO_Y_CORTE, "Collar rojo")
        );

        assertEquals(EstadoAtencion.EN_ATENCION, result.estado());
        assertTrue(result.notificacionEnviada());
        ArgumentCaptor<NotificationPayload> payload = ArgumentCaptor.forClass(NotificationPayload.class);
        verify(notificationClient).enviarNotificacion(payload.capture());
        assertEquals("INGRESO_SERVICIO", payload.getValue().evento());
        assertEquals("dueno@ejemplo.com", payload.getValue().destinatario());
        verify(atencionRepository, times(2)).save(any(Atencion.class));
    }

    @Test
    void crearAtencionConMascotaInexistenteLanza404() {
        when(mascotaRepository.findById(99L)).thenReturn(Optional.empty());

        assertThrows(MascotaNoEncontradaException.class, () -> atencionService.crear(
                new AtencionRequestDTO(99L, TipoServicio.BANO_Y_CORTE, null)
        ));
        verify(notificationClient, never()).enviarNotificacion(any());
    }

    @Test
    void crearAtencionSiWorkerFallaSeConservaConNotificacionPendiente() {
        when(mascotaRepository.findById(10L)).thenReturn(Optional.of(mascota()));
        when(notificationClient.enviarNotificacion(any())).thenReturn(false);

        AtencionResponseDTO result = atencionService.crear(
                new AtencionRequestDTO(10L, TipoServicio.GUARDERIA_DIA, null)
        );

        assertEquals(EstadoAtencion.EN_ATENCION, result.estado());
        assertFalse(result.notificacionEnviada());
        verify(atencionRepository).save(any(Atencion.class));

        AtencionResponseDTO cancelled = atencionService.cambiarEstado(
                result.id(),
                new AtencionEstadoRequestDTO(EstadoAtencion.CANCELADA, "Cancelada")
        );
        assertEquals(EstadoAtencion.CANCELADA, cancelled.estado());
        assertFalse(cancelled.notificacionEnviada());
        verify(atencionRepository, times(2)).save(any(Atencion.class));
    }

    @Test
    void cambiarAListaEnviaEventoMascotaLista() {
        prepararAtencionExistente(EstadoAtencion.EN_ATENCION);
        when(notificationClient.enviarNotificacion(any())).thenReturn(true);

        AtencionResponseDTO result = atencionService.cambiarEstado(
                100L,
                new AtencionEstadoRequestDTO(EstadoAtencion.LISTA_PARA_RECOGER, "Listo")
        );

        assertEquals(EstadoAtencion.LISTA_PARA_RECOGER, result.estado());
        assertTrue(result.notificacionEnviada());
        ArgumentCaptor<NotificationPayload> payload = ArgumentCaptor.forClass(NotificationPayload.class);
        verify(notificationClient).enviarNotificacion(payload.capture());
        assertEquals("MASCOTA_LISTA", payload.getValue().evento());
    }

    @Test
    void cancelarAtencionEnviaEventoCancelado() {
        prepararAtencionExistente(EstadoAtencion.EN_ATENCION);
        when(notificationClient.enviarNotificacion(any())).thenReturn(true);

        AtencionResponseDTO result = atencionService.cambiarEstado(
                100L,
                new AtencionEstadoRequestDTO(EstadoAtencion.CANCELADA, "Cancelada por el dueño")
        );

        assertEquals(EstadoAtencion.CANCELADA, result.estado());
        ArgumentCaptor<NotificationPayload> payload = ArgumentCaptor.forClass(NotificationPayload.class);
        verify(notificationClient).enviarNotificacion(payload.capture());
        assertEquals("ATENCION_CANCELADA", payload.getValue().evento());
    }

    @Test
    void entregarAtencionNoEnviaNotificacion() {
        prepararAtencionExistente(EstadoAtencion.LISTA_PARA_RECOGER);

        AtencionResponseDTO result = atencionService.cambiarEstado(
                100L,
                new AtencionEstadoRequestDTO(EstadoAtencion.ENTREGADA, null)
        );

        assertEquals(EstadoAtencion.ENTREGADA, result.estado());
        verify(notificationClient, never()).enviarNotificacion(any());
    }

    @Test
    void noPermitePasarDirectamenteDeEnAtencionAEntregada() {
        prepararAtencionExistente(EstadoAtencion.EN_ATENCION);

        assertThrows(TransicionInvalidaException.class, () -> atencionService.cambiarEstado(
                100L,
                new AtencionEstadoRequestDTO(EstadoAtencion.ENTREGADA, null)
        ));
        verify(notificationClient, never()).enviarNotificacion(any());
    }

    @Test
    void noPermiteCambiarEstadoDeAtencionEntregada() {
        prepararAtencionExistente(EstadoAtencion.ENTREGADA);

        assertThrows(TransicionInvalidaException.class, () -> atencionService.cambiarEstado(
                100L,
                new AtencionEstadoRequestDTO(EstadoAtencion.LISTA_PARA_RECOGER, null)
        ));
    }

    @Test
    void noPermiteCambiarEstadoDeAtencionCancelada() {
        prepararAtencionExistente(EstadoAtencion.CANCELADA);

        assertThrows(TransicionInvalidaException.class, () -> atencionService.cambiarEstado(
                100L,
                new AtencionEstadoRequestDTO(EstadoAtencion.LISTA_PARA_RECOGER, null)
        ));
    }

    @Test
    void reintentaNotificacionPendienteYLaMarcaEnviada() {
        prepararAtencionExistente(EstadoAtencion.EN_ATENCION);
        persistedAtencion.setNotificacionEnviada(false);
        when(notificationClient.enviarNotificacion(any())).thenReturn(true);

        AtencionResponseDTO result = atencionService.reintentarNotificacion(100L);

        assertTrue(result.notificacionEnviada());
        ArgumentCaptor<NotificationPayload> payload = ArgumentCaptor.forClass(NotificationPayload.class);
        verify(notificationClient).enviarNotificacion(payload.capture());
        assertEquals("INGRESO_SERVICIO", payload.getValue().evento());
    }

    @Test
    void reintentaEventoDeMascotaListaSegunEstado() {
        prepararAtencionExistente(EstadoAtencion.LISTA_PARA_RECOGER);
        persistedAtencion.setNotificacionEnviada(false);
        when(notificationClient.enviarNotificacion(any())).thenReturn(true);

        atencionService.reintentarNotificacion(100L);

        ArgumentCaptor<NotificationPayload> payload = ArgumentCaptor.forClass(NotificationPayload.class);
        verify(notificationClient).enviarNotificacion(payload.capture());
        assertEquals("MASCOTA_LISTA", payload.getValue().evento());
    }

    @Test
    void reintentaEventoDeCancelacionSegunEstado() {
        prepararAtencionExistente(EstadoAtencion.CANCELADA);
        persistedAtencion.setNotificacionEnviada(false);
        when(notificationClient.enviarNotificacion(any())).thenReturn(true);

        atencionService.reintentarNotificacion(100L);

        ArgumentCaptor<NotificationPayload> payload = ArgumentCaptor.forClass(NotificationPayload.class);
        verify(notificationClient).enviarNotificacion(payload.capture());
        assertEquals("ATENCION_CANCELADA", payload.getValue().evento());
    }

    @Test
    void reintentaNotificacionConCorreoAlternoUsaEseDestinatario() {
        prepararAtencionExistente(EstadoAtencion.EN_ATENCION);
        persistedAtencion.setNotificacionEnviada(false);
        when(notificationClient.enviarNotificacion(any())).thenReturn(true);

        AtencionResponseDTO result = atencionService.reintentarNotificacion(100L, "  alterno@ejemplo.com  ");

        assertTrue(result.notificacionEnviada());
        ArgumentCaptor<NotificationPayload> payload = ArgumentCaptor.forClass(NotificationPayload.class);
        verify(notificationClient).enviarNotificacion(payload.capture());
        assertEquals("alterno@ejemplo.com", payload.getValue().destinatario());
        assertEquals("INGRESO_SERVICIO", payload.getValue().evento());
    }

    @Test
    void reintentaNotificacionConCorreoAlternoEnBlancoUsaCorreoDelDueno() {
        prepararAtencionExistente(EstadoAtencion.EN_ATENCION);
        persistedAtencion.setNotificacionEnviada(false);
        when(notificationClient.enviarNotificacion(any())).thenReturn(true);

        AtencionResponseDTO result = atencionService.reintentarNotificacion(100L, "   ");

        assertTrue(result.notificacionEnviada());
        ArgumentCaptor<NotificationPayload> payload = ArgumentCaptor.forClass(NotificationPayload.class);
        verify(notificationClient).enviarNotificacion(payload.capture());
        assertEquals("dueno@ejemplo.com", payload.getValue().destinatario());
    }

    @Test
    void noMarcaComoEnviadaSiFallaElReintento() {
        prepararAtencionExistente(EstadoAtencion.LISTA_PARA_RECOGER);
        persistedAtencion.setNotificacionEnviada(false);
        when(notificationClient.enviarNotificacion(any())).thenReturn(false);

        assertThrows(FalloEnvioNotificacionException.class,
                () -> atencionService.reintentarNotificacion(100L));

        assertFalse(persistedAtencion.isNotificacionEnviada());
        verify(atencionRepository, never()).save(any(Atencion.class));
    }

    @Test
    void rechazaReintentoSiNoHayNotificacionPendiente() {
        prepararAtencionExistente(EstadoAtencion.EN_ATENCION);

        assertThrows(NotificacionNoPendienteException.class,
                () -> atencionService.reintentarNotificacion(100L));

        verify(notificationClient, never()).enviarNotificacion(any());
    }

    @Test
    void rechazaReintentoDeAtencionEntregadaAunqueSigaPendiente() {
        prepararAtencionExistente(EstadoAtencion.ENTREGADA);
        persistedAtencion.setNotificacionEnviada(false);

        assertThrows(NotificacionNoPendienteException.class,
                () -> atencionService.reintentarNotificacion(100L));

        verify(notificationClient, never()).enviarNotificacion(any());
    }

    @Test
    void listarSinFiltroDevuelveTodasLasAtenciones() {
        when(atencionRepository.findAll()).thenReturn(List.of(atencion(EstadoAtencion.EN_ATENCION)));

        assertEquals(1, atencionService.listar(Optional.empty()).size());
        verify(atencionRepository).findAll();
    }

    @Test
    void listarConEstadoFiltraAtenciones() {
        when(atencionRepository.findByEstado(EstadoAtencion.EN_ATENCION))
                .thenReturn(List.of(atencion(EstadoAtencion.EN_ATENCION)));

        List<AtencionResponseDTO> result = atencionService.listar(Optional.of(EstadoAtencion.EN_ATENCION));

        assertEquals(1, result.size());
        assertEquals(EstadoAtencion.EN_ATENCION, result.getFirst().estado());
        verify(atencionRepository).findByEstado(EstadoAtencion.EN_ATENCION);
    }

    private void prepararAtencionExistente(EstadoAtencion estado) {
        Atencion atencion = atencion(estado);
        persistedAtencion = atencion;
        when(atencionRepository.findById(100L)).thenReturn(Optional.of(atencion));
    }

    private Atencion atencion(EstadoAtencion estado) {
        Atencion atencion = new Atencion();
        atencion.setId(100L);
        atencion.setMascota(mascota());
        atencion.setTipoServicio(TipoServicio.BANO_Y_CORTE);
        atencion.setEstado(estado);
        atencion.setFechaIngreso(Instant.parse("2026-12-01T20:10:00Z"));
        atencion.setFechaActualizacion(Instant.parse("2026-12-01T20:10:00Z"));
        atencion.setNotificacionEnviada(true);
        return atencion;
    }

    private Mascota mascota() {
        Dueno dueno = new Dueno("Carlos", "dueno@ejemplo.com", "3105551234");
        dueno.setId(1L);
        Mascota mascota = new Mascota();
        mascota.setId(10L);
        mascota.setNombre("Max");
        mascota.setEspecie(Especie.PERRO);
        mascota.setDueno(dueno);
        return mascota;
    }
}
