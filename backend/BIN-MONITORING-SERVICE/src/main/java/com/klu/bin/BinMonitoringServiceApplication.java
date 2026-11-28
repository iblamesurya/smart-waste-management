package com.klu.bin;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

@SpringBootApplication
public class BinMonitoringServiceApplication {

	public static void main(String[] args) {
		freePort(8082);
		SpringApplication.run(BinMonitoringServiceApplication.class, args);
	}

	private static void freePort(int port) {
		try {
			new ProcessBuilder("powershell", "-NoProfile", "-Command",
				"Get-NetTCPConnection -LocalPort " + port + " -State Listen -ErrorAction SilentlyContinue | ForEach-Object { Stop-Process -Id $_.OwningProcess -Force -ErrorAction SilentlyContinue }")
				.start().waitFor();
		} catch (Exception ignored) {}
	}
}
