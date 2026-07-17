package com.auctionpro.backend.security;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;
import java.nio.charset.StandardCharsets;
import java.security.InvalidKeyException;
import java.security.NoSuchAlgorithmException;
import java.util.Base64;
import java.util.Date;
import java.util.HashMap;
import java.util.Map;

@Service
public class JwtService {

    @Value("${jwt.secret}")
    private String secret;

    @Value("${jwt.expiration}")
    private long jwtExpiration;

    @Value("${jwt.refresh-expiration}")
    private long refreshExpiration;

    public String generateToken(String email, Map<String, Object> extraClaims) {
        return buildToken(extraClaims, email, jwtExpiration);
    }

    public String generateRefreshToken(String email) {
        return buildToken(new HashMap<>(), email, refreshExpiration);
    }

    private String buildToken(Map<String, Object> claims, String subject, long expiration) {
        try {
            String headerJson = "{\"alg\":\"HS256\",\"typ\":\"JWT\"}";
            String encodedHeader = base64UrlEncode(headerJson.getBytes(StandardCharsets.UTF_8));

            long now = System.currentTimeMillis();
            long exp = now + expiration;

            StringBuilder payloadBuilder = new StringBuilder("{");
            payloadBuilder.append("\"sub\":\"").append(subject).append("\",");
            payloadBuilder.append("\"iat\":").append(now / 1000).append(",");
            payloadBuilder.append("\"exp\":").append(exp / 1000);

            for (Map.Entry<String, Object> entry : claims.entrySet()) {
                payloadBuilder.append(",");
                payloadBuilder.append("\"").append(entry.getKey()).append("\":");
                if (entry.getValue() instanceof Number || entry.getValue() instanceof Boolean) {
                    payloadBuilder.append(entry.getValue());
                } else {
                    payloadBuilder.append("\"").append(entry.getValue()).append("\"");
                }
            }
            payloadBuilder.append("}");
            String encodedPayload = base64UrlEncode(payloadBuilder.toString().getBytes(StandardCharsets.UTF_8));

            String signingInput = encodedHeader + "." + encodedPayload;
            byte[] signatureBytes = hmacSha256(signingInput, secret);
            String encodedSignature = base64UrlEncode(signatureBytes);

            return signingInput + "." + encodedSignature;
        } catch (Exception e) {
            throw new RuntimeException("Failed to generate JWT", e);
        }
    }

    public boolean isTokenValid(String token, String email) {
        final String username = extractEmail(token);
        return (username.equals(email)) && !isTokenExpired(token);
    }

    public boolean isTokenExpired(String token) {
        try {
            long exp = extractClaim(token, "exp", Long.class);
            return exp * 1000 < System.currentTimeMillis();
        } catch (Exception e) {
            return true;
        }
    }

    public String extractEmail(String token) {
        return extractClaim(token, "sub", String.class);
    }

    public String extractRole(String token) {
        return extractClaim(token, "role", String.class);
    }

    public Long extractUserId(String token) {
        Object idVal = extractClaim(token, "userId", Object.class);
        if (idVal instanceof Number) {
            return ((Number) idVal).longValue();
        } else if (idVal instanceof String) {
            return Long.parseLong((String) idVal);
        }
        return null;
    }

    @SuppressWarnings("unchecked")
    public <T> T extractClaim(String token, String claimName, Class<T> targetClass) {
        try {
            String[] parts = token.split("\\.");
            if (parts.length < 3) {
                throw new IllegalArgumentException("Invalid JWT format");
            }
            String signingInput = parts[0] + "." + parts[1];
            byte[] expectedSig = hmacSha256(signingInput, secret);
            String encodedExpectedSig = base64UrlEncode(expectedSig);
            if (!java.security.MessageDigest.isEqual(
                    encodedExpectedSig.getBytes(StandardCharsets.UTF_8),
                    parts[2].getBytes(StandardCharsets.UTF_8))) {
                throw new SecurityException("JWT signature validation failed");
            }

            String payload = new String(Base64.getUrlDecoder().decode(parts[1]), StandardCharsets.UTF_8);
            String searchPattern = "\"" + claimName + "\":";
            int index = payload.indexOf(searchPattern);
            if (index == -1) {
                return null;
            }
            int start = index + searchPattern.length();
            char firstChar = payload.charAt(start);
            String rawValue;
            if (firstChar == '"') {
                int end = payload.indexOf("\"", start + 1);
                rawValue = payload.substring(start + 1, end);
            } else {
                int end = payload.indexOf(",", start);
                if (end == -1) {
                    end = payload.indexOf("}", start);
                }
                rawValue = payload.substring(start, end).trim();
            }

            if (targetClass == String.class) {
                return (T) rawValue;
            } else if (targetClass == Long.class) {
                return (T) Long.valueOf(rawValue);
            } else if (targetClass == Integer.class) {
                return (T) Integer.valueOf(rawValue);
            } else if (targetClass == Boolean.class) {
                return (T) Boolean.valueOf(rawValue);
            } else {
                return (T) rawValue;
            }
        } catch (Exception e) {
            throw new RuntimeException("Failed to parse claim: " + claimName, e);
        }
    }

    private String base64UrlEncode(byte[] input) {
        return Base64.getUrlEncoder().withoutPadding().encodeToString(input);
    }

    private byte[] hmacSha256(String data, String secret) throws NoSuchAlgorithmException, InvalidKeyException {
        byte[] hash = secret.getBytes(StandardCharsets.UTF_8);
        Mac sha256_HMAC = Mac.getInstance("HmacSHA256");
        SecretKeySpec secret_key = new SecretKeySpec(hash, "HmacSHA256");
        sha256_HMAC.init(secret_key);
        return sha256_HMAC.doFinal(data.getBytes(StandardCharsets.UTF_8));
    }
}
