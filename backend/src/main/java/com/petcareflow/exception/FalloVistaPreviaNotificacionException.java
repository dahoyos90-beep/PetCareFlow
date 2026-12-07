package com.petcareflow.exception;

public class FalloVistaPreviaNotificacionException extends RuntimeException {

    public FalloVistaPreviaNotificacionException(Throwable cause) {
        super("No fue posible obtener la vista previa del correo.", cause);
    }
}
