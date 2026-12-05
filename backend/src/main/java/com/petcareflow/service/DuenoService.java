package com.petcareflow.service;

import com.petcareflow.dto.DuenoRequestDTO;
import com.petcareflow.dto.DuenoResponseDTO;
import com.petcareflow.entity.Dueno;
import com.petcareflow.exception.CorreoDuplicadoException;
import com.petcareflow.repository.DuenoRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.text.Collator;
import java.util.Comparator;
import java.util.List;
import java.util.Locale;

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
        Collator spanishCollator = Collator.getInstance(Locale.forLanguageTag("es"));
        spanishCollator.setStrength(Collator.PRIMARY);
        return duenoRepository.findAll().stream()
                .map(DuenoResponseDTO::fromEntity)
                .sorted(Comparator.comparing(DuenoResponseDTO::nombre, spanishCollator)
                        .thenComparing(DuenoResponseDTO::id))
                .toList();
    }
}
