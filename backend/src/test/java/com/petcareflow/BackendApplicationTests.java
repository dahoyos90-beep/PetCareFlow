package com.petcareflow;

import com.petcareflow.dto.NotificationPayload;
import com.petcareflow.entity.Dueno;
import com.petcareflow.entity.EstadoAtencion;
import com.petcareflow.entity.Especie;
import com.petcareflow.entity.Mascota;
import com.petcareflow.entity.TipoServicio;
import com.petcareflow.repository.AtencionRepository;
import com.petcareflow.repository.DuenoRepository;
import com.petcareflow.repository.MascotaRepository;
import com.petcareflow.service.WorkerNotificationClient;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.TestConfiguration;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.web.server.LocalServerPort;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Import;
import org.springframework.context.annotation.Primary;
import org.springframework.transaction.support.TransactionSynchronizationManager;

import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.util.concurrent.atomic.AtomicBoolean;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;

// ════════════════════════════════════════════════════════════════
// BLOQUE: Prueba de contexto base
// Verifica que el contexto principal de Spring pueda cargarse.
// Al agregar H2, esta prueba pasará sin intentar conectar a Postgres.
// ════════════════════════════════════════════════════════════════
@SpringBootTest(webEnvironment = SpringBootTest.WebEnvironment.RANDOM_PORT)
@Import(BackendApplicationTests.TestConfig.class)
class BackendApplicationTests {

    @LocalServerPort
    private int port;

    @Autowired
    private DuenoRepository duenoRepository;

    @Autowired
    private MascotaRepository mascotaRepository;

    @Autowired
    private AtencionRepository atencionRepository;

    @Autowired
    private WorkerNotificationClient notificationClient;

    private final HttpClient httpClient = HttpClient.newHttpClient();

    @Test
    void contextLoads() {
    }

    @Test
    void endpointsDeAtencionOperanConWorkerPendienteSinRevertirLaAtencion() throws Exception {
        Dueno dueno = duenoRepository.save(new Dueno("Carlos Mendoza", "carlos@ejemplo.com", "3105551234"));
        Mascota mascota = new Mascota();
        mascota.setNombre("Max");
        mascota.setEspecie(Especie.PERRO);
        mascota.setDueno(dueno);
        mascota = mascotaRepository.save(mascota);

        AtomicBoolean atencionConfirmadaAntesDeNotificar = new AtomicBoolean(false);
        when(notificationClient.enviarNotificacion(any(NotificationPayload.class))).thenAnswer(invocation -> {
            atencionConfirmadaAntesDeNotificar.set(
                    !TransactionSynchronizationManager.isActualTransactionActive()
                            && atencionRepository.count() == 1
            );
            NotificationPayload payload = invocation.getArgument(0);
            return "MASCOTA_LISTA".equals(payload.evento());
        });

        HttpResponse<String> creada = httpClient.send(
                HttpRequest.newBuilder(uri("/api/v1/atenciones"))
                        .header("Content-Type", "application/json")
                        .POST(HttpRequest.BodyPublishers.ofString("""
                                {
                                  "mascotaId": %d,
                                  "tipoServicio": "BANO_Y_CORTE",
                                  "notasServicio": "Collar rojo"
                                }
                                """.formatted(mascota.getId())))
                        .build(),
                HttpResponse.BodyHandlers.ofString()
        );

        assertEquals(201, creada.statusCode());
        assertTrue(creada.body().contains("\"notificacionEnviada\":false"));
        assertTrue(atencionConfirmadaAntesDeNotificar.get());
        assertEquals(1, atencionRepository.count());

        HttpResponse<String> lista = httpClient.send(
                HttpRequest.newBuilder(uri("/api/v1/atenciones?estado=EN_ATENCION")).GET().build(),
                HttpResponse.BodyHandlers.ofString()
        );
        assertEquals(200, lista.statusCode());
        assertTrue(lista.body().contains("\"estado\":\"EN_ATENCION\""));

        Long atencionId = atencionRepository.findAll().getFirst().getId();
        HttpResponse<String> actualizada = httpClient.send(
                HttpRequest.newBuilder(uri("/api/v1/atenciones/" + atencionId + "/estado"))
                        .header("Content-Type", "application/json")
                        .method("PATCH", HttpRequest.BodyPublishers.ofString("""
                                {"estado":"LISTA_PARA_RECOGER","notasServicio":"Lista"}
                                """))
                        .build(),
                HttpResponse.BodyHandlers.ofString()
        );
        assertEquals(200, actualizada.statusCode());
        assertTrue(actualizada.body().contains("\"notificacionEnviada\":true"));
        assertTrue(actualizada.body().contains("\"estado\":\"LISTA_PARA_RECOGER\""));
        assertTrue(atencionConfirmadaAntesDeNotificar.get());
    }

    private URI uri(String path) {
        return URI.create("http://localhost:" + port + path);
    }

    @TestConfiguration
    static class TestConfig {
        @Bean
        @Primary
        WorkerNotificationClient mockWorkerNotificationClient() {
            return mock(WorkerNotificationClient.class);
        }
    }
}