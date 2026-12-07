package com.petcareflow.dto;

import jakarta.validation.constraints.AssertTrue;

import java.util.regex.Pattern;

public record ReintentarNotificacionRequestDTO(String email) {

    private static final Pattern EMAIL_PATTERN =
            Pattern.compile("^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$");

    @AssertTrue(message = "Correo electrónico inválido")
    public boolean isEmailValido() {
        return email == null
                || email.isBlank()
                || (email.length() <= 254 && EMAIL_PATTERN.matcher(email.trim()).matches());
    }
}
