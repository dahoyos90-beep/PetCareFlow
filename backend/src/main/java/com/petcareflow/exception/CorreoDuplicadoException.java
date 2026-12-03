package com.petcareflow.exception;

public class CorreoDuplicadoException extends RuntimeException {
    public CorreoDuplicadoException(String correo) {
        super("Ya existe un dueno registrado con ese correo");
    }
}
