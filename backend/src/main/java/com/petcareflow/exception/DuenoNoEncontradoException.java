package com.petcareflow.exception;

public class DuenoNoEncontradoException extends RuntimeException {
    public DuenoNoEncontradoException(Long id) {
        super("Dueno no encontrado con id " + id);
    }
}
