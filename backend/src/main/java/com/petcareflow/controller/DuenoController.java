package com.petcareflow.controller;

import com.petcareflow.dto.DuenoRequestDTO;
import com.petcareflow.dto.DuenoResponseDTO;
import com.petcareflow.service.DuenoService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/v1/duenos")
public class DuenoController {

    private final DuenoService duenoService;

    public DuenoController(DuenoService duenoService) {
        this.duenoService = duenoService;
    }

    @PostMapping
    public ResponseEntity<DuenoResponseDTO> crear(@Valid @RequestBody DuenoRequestDTO request) {
        DuenoResponseDTO created = duenoService.crear(request);
        return ResponseEntity.status(HttpStatus.CREATED).body(created);
    }

    @GetMapping
    public ResponseEntity<List<DuenoResponseDTO>> listar() {
        return ResponseEntity.ok(duenoService.listar());
    }
}
