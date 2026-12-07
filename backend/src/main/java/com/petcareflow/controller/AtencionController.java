package com.petcareflow.controller;

import com.petcareflow.dto.AtencionEstadoRequestDTO;
import com.petcareflow.dto.AtencionRequestDTO;
import com.petcareflow.dto.AtencionResponseDTO;
import com.petcareflow.dto.ReintentarNotificacionRequestDTO;
import com.petcareflow.entity.EstadoAtencion;
import com.petcareflow.service.AtencionService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.Optional;

@RestController
@RequestMapping("/api/v1/atenciones")
public class AtencionController {

    private final AtencionService atencionService;

    public AtencionController(AtencionService atencionService) {
        this.atencionService = atencionService;
    }

    @PostMapping
    public ResponseEntity<AtencionResponseDTO> crear(@Valid @RequestBody AtencionRequestDTO request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(atencionService.crear(request));
    }

    @GetMapping
    public ResponseEntity<List<AtencionResponseDTO>> listar(
            @RequestParam(required = false) EstadoAtencion estado
    ) {
        return ResponseEntity.ok(atencionService.listar(Optional.ofNullable(estado)));
    }

    @PatchMapping("/{id}/estado")
    public ResponseEntity<AtencionResponseDTO> cambiarEstado(
            @PathVariable Long id,
            @Valid @RequestBody AtencionEstadoRequestDTO request
    ) {
        return ResponseEntity.ok(atencionService.cambiarEstado(id, request));
    }

    @PostMapping({"/{id}/notificacion/reintentar", "/{id}/reintentar-notificacion"})
    public ResponseEntity<AtencionResponseDTO> reintentarNotificacion(
            @PathVariable Long id,
            @Valid @RequestBody(required = false) ReintentarNotificacionRequestDTO request
    ) {
        if (request != null && request.email() != null && !request.email().isBlank()) {
            return ResponseEntity.ok(atencionService.reintentarNotificacion(id, request.email()));
        }
        return ResponseEntity.ok(atencionService.reintentarNotificacion(id));
    }
}
