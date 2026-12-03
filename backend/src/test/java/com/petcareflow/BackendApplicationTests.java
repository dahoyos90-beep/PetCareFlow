package com.petcareflow;

import org.junit.jupiter.api.Test;
import org.springframework.boot.test.context.SpringBootTest;

// ════════════════════════════════════════════════════════════════
// BLOQUE: Prueba de contexto base
// Verifica que el contexto principal de Spring pueda cargarse.
// Al agregar H2, esta prueba pasará sin intentar conectar a Postgres.
// ════════════════════════════════════════════════════════════════
@SpringBootTest
class BackendApplicationTests {

	@Test
	void contextLoads() {
	}

}