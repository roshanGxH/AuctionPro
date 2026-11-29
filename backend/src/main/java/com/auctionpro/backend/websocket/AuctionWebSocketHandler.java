package com.auctionpro.backend.websocket;

import com.auctionpro.backend.model.Bid;
import com.auctionpro.backend.security.JwtService;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.datatype.jsr310.JavaTimeModule;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Component;
import org.springframework.web.socket.CloseStatus;
import org.springframework.web.socket.TextMessage;
import org.springframework.web.socket.WebSocketSession;
import org.springframework.web.socket.handler.TextWebSocketHandler;
import java.io.IOException;
import java.util.*;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.CopyOnWriteArraySet;

@Component
@RequiredArgsConstructor
public class AuctionWebSocketHandler extends TextWebSocketHandler {

    private final JwtService jwtService;
    private final ObjectMapper objectMapper = new ObjectMapper().registerModule(new JavaTimeModule());

    // Active WebSocket sessions
    private final Map<String, WebSocketSession> sessions = new ConcurrentHashMap<>();
    
    // Maps session ID to authenticated User Email
    private final Map<String, String> sessionUsers = new ConcurrentHashMap<>();

    // Maps destination (e.g., "/topic/auction/1") to a set of active session IDs
    private final Map<String, Set<String>> subscriptions = new ConcurrentHashMap<>();

    @Override
    public void afterConnectionEstablished(WebSocketSession session) {
        sessions.put(session.getId(), session);
    }

    @Override
    public void afterConnectionClosed(WebSocketSession session, CloseStatus status) {
        String sessionId = session.getId();
        sessions.remove(sessionId);
        sessionUsers.remove(sessionId);
        
        // Clean up subscriptions
        java.util.Iterator<Map.Entry<String, Set<String>>> it = subscriptions.entrySet().iterator();
        while (it.hasNext()) {
            Map.Entry<String, Set<String>> entry = it.next();
            Set<String> subList = entry.getValue();
            subList.remove(sessionId);
            if (subList.isEmpty()) {
                it.remove();
            }
        }
    }

    @Override
    protected void handleTextMessage(WebSocketSession session, TextMessage message) {
        try {
            Map<?, ?> payload = objectMapper.readValue(message.getPayload(), Map.class);
            String type = (String) payload.get("type");
            Map<?, ?> data = (Map<?, ?>) payload.get("data");

            if (type == null) return;

            switch (type) {
                case "auth":
                    handleAuth(session, data);
                    break;
                case "subscribe":
                    handleSubscribe(session, data);
                    break;
                case "unsubscribe":
                    handleUnsubscribe(session, data);
                    break;
                default:
                    // Unknown message type
                    break;
            }
        } catch (Exception e) {
            System.err.println("[WebSocket] Error processing message: " + e.getMessage());
        }
    }

    private void handleAuth(WebSocketSession session, Map<?, ?> data) {
        String token = (String) data.get("token");
        if (token != null && !jwtService.isTokenExpired(token)) {
            String email = jwtService.extractEmail(token);
            sessionUsers.put(session.getId(), email);
        }
    }

    private void handleSubscribe(WebSocketSession session, Map<?, ?> data) {
        String destination = (String) data.get("destination");
        if (destination != null) {
            subscriptions.computeIfAbsent(destination, k -> new CopyOnWriteArraySet<>())
                    .add(session.getId());
        }
    }

    private void handleUnsubscribe(WebSocketSession session, Map<?, ?> data) {
        String destination = (String) data.get("destination");
        if (destination != null) {
            Set<String> subList = subscriptions.get(destination);
            if (subList != null) {
                subList.remove(session.getId());
                if (subList.isEmpty()) {
                    subscriptions.remove(destination);
                }
            }
        }
    }

    public void broadcastBid(Long auctionId, Bid bid) {
        String destination = "/topic/auction/" + auctionId;
        Map<String, Object> message = new HashMap<>();
        message.put("type", destination);
        message.put("data", Map.of(
                "type", "BID_PLACED",
                "bid", bid
        ));

        broadcastToDestination(destination, message);
    }

    public void broadcastAuctionEnded(Long auctionId, Bid winningBid) {
        String destination = "/topic/auction/" + auctionId;
        Map<String, Object> message = new HashMap<>();
        message.put("type", destination);
        message.put("data", Map.of(
                "type", "AUCTION_ENDED",
                "winner", winningBid != null ? winningBid : Map.of()
        ));

        broadcastToDestination(destination, message);
    }

    public void broadcastNotification(String userEmail, String title, String body, Long auctionId) {
        String destination = "/topic/notifications/" + userEmail;
        Map<String, Object> message = new HashMap<>();
        message.put("type", destination);
        message.put("data", Map.of(
                "type", "NOTIFICATION_RECEIVED",
                "notification", Map.of(
                        "id", UUID.randomUUID().toString(),
                        "title", title,
                        "body", body,
                        "auctionId", String.valueOf(auctionId),
                        "timestamp", java.time.LocalDateTime.now().toString(),
                        "read", false
                )
        ));

        broadcastToDestination(destination, message);
    }

    private void broadcastToDestination(String destination, Map<String, Object> messagePayload) {
        Set<String> sessionIds = subscriptions.get(destination);
        if (sessionIds == null || sessionIds.isEmpty()) return;

        try {
            String payloadString = objectMapper.writeValueAsString(messagePayload);
            TextMessage textMessage = new TextMessage(payloadString);

            for (String sessionId : sessionIds) {
                WebSocketSession session = sessions.get(sessionId);
                if (session != null && session.isOpen()) {
                    synchronized (session) {
                        if (session.isOpen()) {
                            session.sendMessage(textMessage);
                        }
                    }
                }
            }
        } catch (IOException e) {
            System.err.println("[WebSocket] Broadcast failure: " + e.getMessage());
        }
    }
}
