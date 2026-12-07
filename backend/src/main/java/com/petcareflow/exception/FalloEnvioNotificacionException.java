package com.petcareflow.exception;

public class FalloEnvioNotificacionException extends RuntimeException {

    public FalloEnvioNotificacionException() {
        super("No fue posible reenviar el correo. Intenta de nuevo.");
    }
}
