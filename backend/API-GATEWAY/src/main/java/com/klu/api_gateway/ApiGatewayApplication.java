package com.klu.api_gateway;

import java.util.List;
import java.util.Map;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

@SpringBootApplication
@RestController
public class ApiGatewayApplication {

	public static void main(String[] args) {
		freePort(8090);
		SpringApplication.run(ApiGatewayApplication.class, args);
	}

	@GetMapping({"/", "/actuator/info"})
	public Map<String, Object> status() {
		return Map.of(
			"service", "API-GATEWAY",
			"status", "UP",
			"routes", List.of("/auth/**", "/api/bins/**", "/api/collections/**", "/api/routes/**", "/api/reports/**")
		);
	}

	private static void freePort(int port) {
		try {
			new ProcessBuilder("powershell", "-NoProfile", "-Command",
				"Get-NetTCPConnection -LocalPort " + port + " -State Listen -ErrorAction SilentlyContinue | ForEach-Object { Stop-Process -Id $_.OwningProcess -Force -ErrorAction SilentlyContinue }")
				.start().waitFor();
		} catch (Exception ignored) {}
	}
}
