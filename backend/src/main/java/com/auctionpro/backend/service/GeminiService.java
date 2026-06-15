package com.auctionpro.backend.service;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.nio.charset.StandardCharsets;
import java.time.Duration;

@Service
public class GeminiService {

    @Value("${gemini.api.key:}")
    private String apiKey;

    private final HttpClient httpClient = HttpClient.newBuilder()
            .connectTimeout(Duration.ofSeconds(10))
            .build();

    public String generateDescription(String itemName) {
        if (apiKey == null || apiKey.trim().isEmpty()) {
            return generateFallbackDescription(itemName);
        }

        try {
            String url = "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=" + apiKey;
            
            // Format prompt
            String escapedItemName = itemName.replace("\"", "\\\"");
            String prompt = "Write a concise, professional, and appealing product description for an auction listing. The item is: " + escapedItemName + ". Provide only the description, without any markdown formatting or introductory text.";
            
            String requestBody = "{"
                    + "\"contents\": [{"
                    + "\"parts\": [{"
                    + "\"text\": \"" + prompt + "\""
                    + "}]"
                    + "}]"
                    + "}";

            HttpRequest request = HttpRequest.newBuilder()
                    .uri(URI.create(url))
                    .header("Content-Type", "application/json")
                    .POST(HttpRequest.BodyPublishers.ofString(requestBody, StandardCharsets.UTF_8))
                    .timeout(Duration.ofSeconds(10))
                    .build();

            HttpResponse<String> response = httpClient.send(request, HttpResponse.BodyHandlers.ofString());

            if (response.statusCode() == 200) {
                return parseTextFromGeminiResponse(response.body());
            } else {
                System.err.println("Gemini API call failed with status: " + response.statusCode() + ", response: " + response.body());
                return generateFallbackDescription(itemName);
            }
        } catch (Exception e) {
            System.err.println("Gemini API call encountered an error: " + e.getMessage());
            e.printStackTrace();
            return generateFallbackDescription(itemName);
        }
    }

    private String parseTextFromGeminiResponse(String responseBody) {
        try {
            // Locate "text": "..." within the response body
            String searchPattern = "\"text\": \"";
            int index = responseBody.indexOf(searchPattern);
            if (index == -1) {
                return responseBody;
            }
            int start = index + searchPattern.length();
            int end = responseBody.indexOf("\"", start);
            
            String rawText = responseBody.substring(start, end);
            
            // Simple unescape for newlines and quotes
            return rawText
                    .replace("\\n", "\n")
                    .replace("\\\"", "\"")
                    .replace("\\\\", "\\");
        } catch (Exception e) {
            return "Excellent item in great condition. Perfect for display, collecting, or everyday practical use.";
        }
    }

    private String generateFallbackDescription(String itemName) {
        return "Up for auction is a premium " + itemName + ". This item has been well-maintained and is in excellent functional and aesthetic condition. "
                + "Perfect for collectors or active users who appreciate quality craftsmanship. "
                + "Please review the auction details, timeline, and place your bids to participate!";
    }
}
