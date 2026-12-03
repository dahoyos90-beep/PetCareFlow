package com.petcareflow.service;

import com.petcareflow.dto.DuenoRequestDTO;
import com.petcareflow.dto.DuenoResponseDTO;
import com.petcareflow.entity.Dueno;
import com.petcareflow.exception.CorreoDuplicadoException;
import com.petcareflow.repository.DuenoRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class DuenoService {

    private final DuenoRepository duenoRepository;

    public DuenoService(DuenoRepository duenoRepository) {
        this.duenoRepository = duenoRepository;
    }

    @Transactional
    public DuenoResponseDTO crear(DuenoRequestDTO request) {
        if (duenoRepository.existsByCorreo(request.correo())) {
            throw new CorreoDuplicadoException(request.correo());
        }

        Dueno dueno = new Dueno(
                request.nombre(),
                request.correo(),
                request.telefono()
        );
        return DuenoResponseDTO.fromEntity(duenoRepository.save(dueno));
    }

    @Transactional(readOnly = true)
    public List<DuenoResponseDTO> listar() {
        return duenoRepository.findAll().stream()
                .map(DuenoResponseDTO::fromEntity)
                .toList();
    }
}
