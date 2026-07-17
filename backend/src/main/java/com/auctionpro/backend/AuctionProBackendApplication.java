package com.auctionpro.backend;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

@SpringBootApplication
public class AuctionProBackendApplication {

	static {
		String[] paths = {".env", "backend/.env", "../.env"};
		for (String path : paths) {
			java.nio.file.Path envPath = java.nio.file.Paths.get(path);
			if (java.nio.file.Files.exists(envPath)) {
				try {
					java.util.List<String> lines = java.nio.file.Files.readAllLines(envPath);
					for (String line : lines) {
						line = line.trim();
						if (line.isEmpty() || line.startsWith("#")) {
							continue;
						}
						int eqIdx = line.indexOf('=');
						if (eqIdx > 0) {
							String key = line.substring(0, eqIdx).trim();
							String value = line.substring(eqIdx + 1).trim();
							if (value.startsWith("\"") && value.endsWith("\"") && value.length() >= 2) {
								value = value.substring(1, value.length() - 1);
							} else if (value.startsWith("'") && value.endsWith("'") && value.length() >= 2) {
								value = value.substring(1, value.length() - 1);
							}
							System.setProperty(key, value);
						}
					}
					System.out.println("Loaded environment variables from: " + envPath.toAbsolutePath());
					break;
				} catch (java.io.IOException e) {
					System.err.println("Could not read .env file: " + e.getMessage());
				}
			}
		}
	}

	public static void main(String[] args) {
		SpringApplication.run(AuctionProBackendApplication.class, args);
	}

}
