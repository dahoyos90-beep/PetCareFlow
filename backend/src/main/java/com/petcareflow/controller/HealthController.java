package com.petcareflow.controller;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import javax.sql.DataSource;
import java.sql.Connection;
import java.time.Instant;
import java.util.HashMap;
import java.util.Map;

// ════════════════════════════════════════════════════════════════
// BLOQUE: Controlador de Healthcheck
// Expone un endpoint público para verificar que la API está viva
// y que la conexión con la base de datos (H2 o PostgreSQL) funciona.
// ════════════════════════════════════════════════════════════════
@RestController
@RequestMapping("/api/v1/health")
public class HealthController {

    private final DataSource dataSource;

    public HealthController(DataSource dataSource) {
        this.dataSource = dataSource;
    }

    // ════════════════════════════════════════════════════════════════
    // BLOQUE: Endpoint GET /health
    // Retorna 200 UP si la conexión a la BD es exitosa, o 500 DOWN si falla.
    // ════════════════════════════════════════════════════════════════
    @GetMapping
    public ResponseEntity<Map<String, String>> healthCheck() {
        Map<String, String> response = new HashMap<>();
        
        try (Connection connection = dataSource.getConnection()) {
            if (connection.isValid(2)) {
                response.put("status", "UP");
                response.put("database", "CONNECTED");
                response.put("timestamp", Instant.now().toString());
                return ResponseEntity.ok(response);
            } else {
                throw new RuntimeException("Conexion invalida");
            }
        } catch (Exception e) {
            response.put("status", "DOWN");
            response.put("database", "DISCONNECTED");
            response.put("timestamp", Instant.now().toString());
            return ResponseEntity.status(500).body(response);
        }
    }
}