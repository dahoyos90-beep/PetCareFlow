package com.petcareflow.service;

import com.petcareflow.dto.NotificationPayload;
import com.petcareflow.entity.EstadoAtencion;
import com.petcareflow.entity.TipoServicio;
import com.sun.net.httpserver.HttpServer;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.Test;

import java.io.IOException;
import java.net.InetSocketAddress;
import java.nio.charset.StandardCharsets;
import java.util.concurrent.atomic.AtomicReference;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;

class WorkerNotificationClientTest {

    private HttpServer server;
    private final AtomicReference<String> requestPath = new AtomicReference<>();
    private final AtomicReference<String> apiKey = new AtomicReference<>();
    private final AtomicReference<String> requestBody = new AtomicReference<>();

    @AfterEach
    void stopServer() {
        if (server != null) {
            server.stop(0);
        }
    }

    @Test
    void enviaPayloadYApiKeyAlWorker() throws IOException {
        WorkerNotificationClient client = clientFor(200);

        boolean sent = client.enviarNotificacion(new NotificationPayload(
                "INGRESO_SERVICIO",
                "dueno@ejemplo.com",
                "Carlos",
                "Max",
                TipoServicio.BANO_Y_CORTE,
                EstadoAtencion.EN_ATENCION,
                "Collar rojo"
        ));

        assertTrue(sent);
        assertEquals("/notify", requestPath.get());
        assertEquals("secreto", apiKey.get());
        assertTrue(requestBody.get().contains("\"evento\":\"INGRESO_SERVICIO\""));
        assertTrue(requestBody.get().contains("\"to\":\"dueno@ejemplo.com\""));
        assertTrue(requestBody.get().contains("\"estado\":\"EN_ATENCION\""));
    }

    @Test
    void omiteNotasCuandoNoHayObservaciones() throws IOException {
        WorkerNotificationClient client = clientFor(200);

        boolean sent = client.enviarNotificacion(new NotificationPayload(
                "MASCOTA_LISTA",
                "dueno@ejemplo.com",
                "Carlos",
                "Max",
                TipoServicio.BANO_Y_CORTE,
                EstadoAtencion.LISTA_PARA_RECOGER,
                null
        ));

        assertTrue(sent);
        assertFalse(requestBody.get().contains("\"notas\""));
    }

    @Test
    void respuestaHttpNoExitosaDejaLaNotificacionPendiente() throws IOException {
        WorkerNotificationClient client = clientFor(503);

        assertFalse(client.enviarNotificacion(new NotificationPayload(
                "MASCOTA_LISTA",
                "dueno@ejemplo.com",
                "Carlos",
                "Max",
                TipoServicio.BANO_Y_CORTE,
                EstadoAtencion.LISTA_PARA_RECOGER,
                null
        )));
    }

    private WorkerNotificationClient clientFor(int status) throws IOException {
        server = HttpServer.create(new InetSocketAddress("127.0.0.1", 0), 0);
        server.createContext("/notify", exchange -> {
            requestPath.set(exchange.getRequestURI().getPath());
            apiKey.set(exchange.getRequestHeaders().getFirst("x-api-key"));
            requestBody.set(new String(exchange.getRequestBody().readAllBytes(), StandardCharsets.UTF_8));
            exchange.sendResponseHeaders(status, -1);
            exchange.close();
        });
        server.start();
        return new WorkerNotificationClient(
                "http://127.0.0.1:" + server.getAddress().getPort() + "/notify",
                "secreto"
        );
    }
}
