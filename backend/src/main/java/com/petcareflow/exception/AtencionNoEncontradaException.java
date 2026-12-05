package com.petcareflow.exception;

public class AtencionNoEncontradaException extends RuntimeException {
    public AtencionNoEncontradaException(Long id) {
        super("Atencion no encontrada con id " + id);
    }
}
