package com.petcareflow.exception;

import com.petcareflow.dto.ApiErrorDTO;
import jakarta.validation.ConstraintViolationException;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.http.converter.HttpMessageNotReadableException;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.method.annotation.MethodArgumentTypeMismatchException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.context.request.ServletWebRequest;
import org.springframework.web.context.request.WebRequest;

import java.time.Instant;

@RestControllerAdvice
public class GlobalExceptionHandler {

    @ExceptionHandler(CorreoDuplicadoException.class)
    public ResponseEntity<ApiErrorDTO> handleDuplicate(CorreoDuplicadoException ex, WebRequest request) {
        return response(HttpStatus.CONFLICT, ex.getMessage(), request);
    }

    @ExceptionHandler(DuenoNoEncontradoException.class)
    public ResponseEntity<ApiErrorDTO> handleOwnerMissing(DuenoNoEncontradoException ex, WebRequest request) {
        return response(HttpStatus.NOT_FOUND, ex.getMessage(), request);
    }

    @ExceptionHandler({MascotaNoEncontradaException.class, AtencionNoEncontradaException.class})
    public ResponseEntity<ApiErrorDTO> handleResourceMissing(RuntimeException ex, WebRequest request) {
        return response(HttpStatus.NOT_FOUND, ex.getMessage(), request);
    }

    @ExceptionHandler(TransicionInvalidaException.class)
    public ResponseEntity<ApiErrorDTO> handleInvalidTransition(
            TransicionInvalidaException ex,
            WebRequest request
    ) {
        return response(HttpStatus.CONFLICT, ex.getMessage(), request);
    }

    @ExceptionHandler(NotificacionNoPendienteException.class)
    public ResponseEntity<ApiErrorDTO> handleNotificationNotPending(
            NotificacionNoPendienteException ex,
            WebRequest request
    ) {
        return response(HttpStatus.CONFLICT, ex.getMessage(), request);
    }

    @ExceptionHandler(FalloEnvioNotificacionException.class)
    public ResponseEntity<ApiErrorDTO> handleNotificationFailure(
            FalloEnvioNotificacionException ex,
            WebRequest request
    ) {
        return response(HttpStatus.BAD_GATEWAY, ex.getMessage(), request);
    }

    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ResponseEntity<ApiErrorDTO> handleValidation(MethodArgumentNotValidException ex, WebRequest request) {
        String message = ex.getBindingResult().getFieldErrors().stream()
                .findFirst()
                .map(error -> error.getDefaultMessage())
                .orElse("Datos de entrada invalidos");
        return response(HttpStatus.BAD_REQUEST, message, request);
    }

    @ExceptionHandler({
            ConstraintViolationException.class,
            HttpMessageNotReadableException.class,
            MethodArgumentTypeMismatchException.class
    })
    public ResponseEntity<ApiErrorDTO> handleBadRequest(Exception ex, WebRequest request) {
        if (ex instanceof HttpMessageNotReadableException) {
            String path = request instanceof ServletWebRequest servletRequest
                    ? servletRequest.getRequest().getRequestURI()
                    : "";
            if (path.endsWith("/atenciones")) {
                return response(HttpStatus.BAD_REQUEST, "Tipo de servicio invalido", request);
            }
            if (path.endsWith("/estado")) {
                return response(HttpStatus.BAD_REQUEST, "Estado de atencion invalido", request);
            }
            return response(HttpStatus.BAD_REQUEST, "Datos de entrada invalidos", request);
        }
        if (ex instanceof MethodArgumentTypeMismatchException mismatch
                && "estado".equals(mismatch.getName())) {
            return response(HttpStatus.BAD_REQUEST, "Estado de atencion invalido", request);
        }
        return response(HttpStatus.BAD_REQUEST, ex.getMessage(), request);
    }

    @ExceptionHandler(DataIntegrityViolationException.class)
    public ResponseEntity<ApiErrorDTO> handleDataIntegrity(DataIntegrityViolationException ex, WebRequest request) {
        return response(HttpStatus.CONFLICT, "Ya existe un dueno registrado con ese correo", request);
    }

    private ResponseEntity<ApiErrorDTO> response(HttpStatus status, String message, WebRequest request) {
        String path = request instanceof ServletWebRequest servletRequest
                ? servletRequest.getRequest().getRequestURI()
                : "";
        ApiErrorDTO body = new ApiErrorDTO(
                Instant.now(),
                status.value(),
                status.getReasonPhrase(),
                message,
                path
        );
        return ResponseEntity.status(status).body(body);
    }
}
