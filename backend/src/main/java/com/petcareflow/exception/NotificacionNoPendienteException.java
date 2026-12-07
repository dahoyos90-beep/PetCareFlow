package com.petcareflow.exception;

public class NotificacionNoPendienteException extends RuntimeException {

    public NotificacionNoPendienteException(Long id) {
        super("La atencion " + id + " no tiene una notificacion pendiente para reintentar");
    }
}
