package com.petcareflow.exception;

import com.petcareflow.entity.EstadoAtencion;

public class TransicionInvalidaException extends RuntimeException {
    public TransicionInvalidaException(EstadoAtencion actual, EstadoAtencion destino) {
        super("Transicion de estado no permitida de " + actual + " a " + destino);
    }
}
