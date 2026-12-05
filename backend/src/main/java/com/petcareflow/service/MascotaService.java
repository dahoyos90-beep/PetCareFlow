package com.petcareflow.service;

import com.petcareflow.dto.MascotaRequestDTO;
import com.petcareflow.dto.MascotaResponseDTO;
import com.petcareflow.entity.Dueno;
import com.petcareflow.entity.Mascota;
import com.petcareflow.exception.DuenoNoEncontradoException;
import com.petcareflow.repository.DuenoRepository;
import com.petcareflow.repository.MascotaRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.text.Collator;
import java.util.Comparator;
import java.util.List;
import java.util.Locale;

@Service
public class MascotaService {

    private final MascotaRepository mascotaRepository;
    private final DuenoRepository duenoRepository;

    public MascotaService(MascotaRepository mascotaRepository, DuenoRepository duenoRepository) {
        this.mascotaRepository = mascotaRepository;
        this.duenoRepository = duenoRepository;
    }

    @Transactional
    public MascotaResponseDTO crear(MascotaRequestDTO request) {
        Dueno dueno = duenoRepository.findById(request.duenoId())
                .orElseThrow(() -> new DuenoNoEncontradoException(request.duenoId()));

        Mascota mascota = new Mascota();
        mascota.setNombre(request.nombre());
        mascota.setEspecie(request.especie());
        mascota.setRaza(request.raza());
        mascota.setPesoKg(request.pesoKg());
        mascota.setNotasCuidado(request.notasCuidado());
        mascota.setDueno(dueno);

        return MascotaResponseDTO.fromEntity(mascotaRepository.save(mascota));
    }

    @Transactional(readOnly = true)
    public List<MascotaResponseDTO> listar() {
        Collator spanishCollator = Collator.getInstance(Locale.forLanguageTag("es"));
        spanishCollator.setStrength(Collator.PRIMARY);
        return mascotaRepository.findAll().stream()
                .map(MascotaResponseDTO::fromEntity)
                .sorted(Comparator.comparing(MascotaResponseDTO::nombre, spanishCollator)
                        .thenComparing(MascotaResponseDTO::id))
                .toList();
    }
}
