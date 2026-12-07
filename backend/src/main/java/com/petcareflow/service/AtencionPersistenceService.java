package com.petcareflow.service;

import com.petcareflow.dto.AtencionEstadoRequestDTO;
import com.petcareflow.dto.AtencionRequestDTO;
import com.petcareflow.dto.AtencionResponseDTO;
import com.petcareflow.entity.Atencion;
import com.petcareflow.entity.EstadoAtencion;
import com.petcareflow.exception.AtencionNoEncontradaException;
import com.petcareflow.exception.MascotaNoEncontradaException;
import com.petcareflow.exception.TransicionInvalidaException;
import com.petcareflow.repository.AtencionRepository;
import com.petcareflow.repository.MascotaRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Optional;

@Service
public class AtencionPersistenceService {

    private final AtencionRepository atencionRepository;
    private final MascotaRepository mascotaRepository;

    public AtencionPersistenceService(
            AtencionRepository atencionRepository,
            MascotaRepository mascotaRepository
    ) {
        this.atencionRepository = atencionRepository;
        this.mascotaRepository = mascotaRepository;
    }

    @Transactional
    public AtencionResponseDTO crear(AtencionRequestDTO request) {
        var mascota = mascotaRepository.findById(request.mascotaId())
                .orElseThrow(() -> new MascotaNoEncontradaException(request.mascotaId()));

        Atencion atencion = new Atencion();
        atencion.setMascota(mascota);
        atencion.setTipoServicio(request.tipoServicio());
        atencion.setEstado(EstadoAtencion.EN_ATENCION);
        atencion.setNotasServicio(request.notasServicio());

        return AtencionResponseDTO.fromEntity(atencionRepository.save(atencion));
    }

    @Transactional
    public AtencionResponseDTO cambiarEstado(Long id, AtencionEstadoRequestDTO request) {
        Atencion atencion = atencionRepository.findById(id)
                .orElseThrow(() -> new AtencionNoEncontradaException(id));

        if (!transicionPermitida(atencion.getEstado(), request.estado())) {
            throw new TransicionInvalidaException(atencion.getEstado(), request.estado());
        }

        atencion.setEstado(request.estado());
        atencion.setNotasServicio(request.notasServicio());
        if (request.estado() != EstadoAtencion.ENTREGADA) {
            atencion.setNotificacionEnviada(false);
        }

        return AtencionResponseDTO.fromEntity(atencionRepository.save(atencion));
    }

    @Transactional
    public AtencionResponseDTO marcarNotificacionEnviada(Long id) {
        Atencion atencion = atencionRepository.findById(id)
                .orElseThrow(() -> new AtencionNoEncontradaException(id));
        atencion.setNotificacionEnviada(true);
        return AtencionResponseDTO.fromEntity(atencionRepository.save(atencion));
    }

    @Transactional(readOnly = true)
    public AtencionResponseDTO obtener(Long id) {
        return atencionRepository.findById(id)
                .map(AtencionResponseDTO::fromEntity)
                .orElseThrow(() -> new AtencionNoEncontradaException(id));
    }

    @Transactional(readOnly = true)
    public List<AtencionResponseDTO> listar(Optional<EstadoAtencion> estado) {
        List<Atencion> atenciones = estado
                .map(atencionRepository::findByEstado)
                .orElseGet(atencionRepository::findAll);
        return atenciones.stream().map(AtencionResponseDTO::fromEntity).toList();
    }

    private boolean transicionPermitida(EstadoAtencion actual, EstadoAtencion destino) {
        return switch (actual) {
            case EN_ATENCION -> destino == EstadoAtencion.LISTA_PARA_RECOGER
                    || destino == EstadoAtencion.CANCELADA;
            case LISTA_PARA_RECOGER -> destino == EstadoAtencion.ENTREGADA;
            case ENTREGADA, CANCELADA -> false;
        };
    }
}
