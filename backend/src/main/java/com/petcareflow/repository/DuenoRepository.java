package com.petcareflow.repository;

import com.petcareflow.entity.Dueno;
import org.springframework.data.jpa.repository.JpaRepository;

public interface DuenoRepository extends JpaRepository<Dueno, Long> {
    boolean existsByCorreo(String correo);
}
