package com.petcareflow.service;

import com.petcareflow.dto.NotificationPayload;
import com.petcareflow.dto.NotificationEmailPreviewDTO;
import com.petcareflow.exception.FalloVistaPreviaNotificacionException;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.client.JdkClientHttpRequestFactory;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientException;

import java.net.http.HttpClient;
import java.net.URI;
import java.time.Duration;

@Component
public class WorkerNotificationClient {

    private static final Logger logger = LoggerFactory.getLogger(WorkerNotificationClient.class);
    private final RestClient restClient;
    private final URI previewUri;

    public WorkerNotificationClient(
            @Value("${app.worker.url}") String baseUrl,
            @Value("${app.worker.secret-key}") String secretKey
    ) {
        this.previewUri = URI.create(baseUrl).resolve("/preview");
        JdkClientHttpRequestFactory requestFactory =
                new JdkClientHttpRequestFactory(HttpClient.newBuilder()
                        .connectTimeout(Duration.ofSeconds(5))
                        .build());
        requestFactory.setReadTimeout(Duration.ofSeconds(5));

        this.restClient = RestClient.builder()
                .baseUrl(baseUrl)
                .requestFactory(requestFactory)
                .defaultHeader("x-api-key", secretKey)
                .build();
    }

    public boolean enviarNotificacion(NotificationPayload payload) {
        try {
            return restClient.post()
                    .uri("")
                    .body(payload)
                    .retrieve()
                    .toBodilessEntity()
                    .getStatusCode()
                    .value() == 200;
        } catch (RestClientException exception) {
            logger.warn("No se pudo enviar la notificacion al Worker; queda pendiente", exception);
            return false;
        }
    }

    public NotificationEmailPreviewDTO obtenerVistaPrevia(NotificationPayload payload) {
        try {
            NotificationEmailPreviewDTO preview = restClient.post()
                    .uri(previewUri)
                    .body(payload)
                    .retrieve()
                    .body(NotificationEmailPreviewDTO.class);
            if (preview == null || preview.subject() == null || preview.html() == null) {
                throw new FalloVistaPreviaNotificacionException(
                        new IllegalStateException("El Worker devolvió una vista previa vacía")
                );
            }
            return preview;
        } catch (RestClientException exception) {
            throw new FalloVistaPreviaNotificacionException(exception);
        }
    }
}
