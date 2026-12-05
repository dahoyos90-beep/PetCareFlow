package com.petcareflow.repository;

import com.petcareflow.entity.Atencion;
import com.petcareflow.entity.EstadoAtencion;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface AtencionRepository extends JpaRepository<Atencion, Long> {
    List<Atencion> findByEstado(EstadoAtencion estado);
}
