package com.klu.report;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

@SpringBootApplication
public class ReportServiceApplication {

	public static void main(String[] args) {
		freePort(8085);
		SpringApplication.run(ReportServiceApplication.class, args);
	}

	private static void freePort(int port) {
		try {
			new ProcessBuilder("powershell", "-NoProfile", "-Command",
				"Get-NetTCPConnection -LocalPort " + port + " -State Listen -ErrorAction SilentlyContinue | ForEach-Object { Stop-Process -Id $_.OwningProcess -Force -ErrorAction SilentlyContinue }")
				.start().waitFor();
		} catch (Exception ignored) {}
	}
}
