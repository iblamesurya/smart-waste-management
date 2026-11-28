package com.klu;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.cloud.netflix.eureka.server.EnableEurekaServer;

@SpringBootApplication
@EnableEurekaServer
public class MsEurekaServerApplication {

	public static void main(String[] args) {
		freePort(8761);
		SpringApplication.run(MsEurekaServerApplication.class, args);
	}

	private static void freePort(int port) {
		try {
			new ProcessBuilder("powershell", "-NoProfile", "-Command",
				"Get-NetTCPConnection -LocalPort " + port + " -State Listen -ErrorAction SilentlyContinue | ForEach-Object { Stop-Process -Id $_.OwningProcess -Force -ErrorAction SilentlyContinue }")
				.start().waitFor();
		} catch (Exception ignored) {}
	}
}
