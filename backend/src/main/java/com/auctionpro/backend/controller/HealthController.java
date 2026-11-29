package com.auctionpro.backend.controller;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;
import java.time.Instant;
import java.util.LinkedHashMap;
import java.util.Map;

@RestController
public class HealthController {

    @GetMapping({"/", "/api/health"})
    public ResponseEntity<Map<String, Object>> health() {
        Map<String, Object> endpoints = new LinkedHashMap<>();
        endpoints.put("auctions", "/api/auctions");
        endpoints.put("login", "/api/auth/login");
        endpoints.put("register", "/api/auth/register");
        endpoints.put("websocket", "/ws");
        endpoints.put("h2Console", "/h2-console");

        Map<String, Object> body = new LinkedHashMap<>();
        body.put("status", "UP");
        body.put("service", "AuctionPro Backend API");
        body.put("port", 8080);
        body.put("frontendUrl", "http://localhost:5173");
        body.put("timestamp", Instant.now().toString());
        body.put("endpoints", endpoints);

        return ResponseEntity.ok(body);
    }
}
