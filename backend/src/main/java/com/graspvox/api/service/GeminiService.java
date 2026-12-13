package com.graspvox.api.service;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.databind.node.ArrayNode;
import com.fasterxml.jackson.databind.node.ObjectNode;
import com.graspvox.api.config.AppProperties;
import com.graspvox.api.dto.TeacherChatRequest;
import com.graspvox.api.exception.ApiException;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.*;
import org.springframework.stereotype.Service;
import org.springframework.web.client.HttpStatusCodeException;
import org.springframework.web.client.RestTemplate;

import java.util.List;

@Slf4j
@Service
@RequiredArgsConstructor
public class GeminiService {

    private static final List<String> GEMINI_MODELS = List.of(
            "gemini-3.5-flash-lite",
            "gemini-3.0-flash",
            "gemini-3.5-flash",
            "gemini-2.5-flash"
    );

    private final AppProperties appProperties;
    private final RestTemplate restTemplate;
    private final ObjectMapper objectMapper;

    public JsonNode generateJsonPrompt(String prompt, double temperature) {
        String rawText = callGemini(prompt, true, temperature);
        try {
            String cleaned = rawText
                    .replaceFirst("^```json\\s*", "")
                    .replaceFirst("^```\\s*", "")
                    .replaceFirst("\\s*```$", "")
                    .trim();
            return objectMapper.readTree(cleaned);
        } catch (Exception ex) {
            log.warn("Malformed Gemini JSON output: {}", ex.getMessage());
            throw new ApiException(HttpStatus.BAD_GATEWAY, "AI returned malformed structured data. Please retry.");
        }
    }

    public String generateTeacherReply(TeacherChatRequest req) {
        boolean hinglish = "hinglish".equalsIgnoreCase(req.languageMode())
                || req.userMessage().toLowerCase().contains("hinglish");

        StringBuilder historyText = new StringBuilder();
        if (req.history() != null) {
            int start = Math.max(0, req.history().size() - 6);
            for (int i = start; i < req.history().size(); i++) {
                TeacherChatRequest.ChatTurn turn = req.history().get(i);
                historyText.append(turn.role()).append(": ").append(turn.text()).append("\n");
            }
        }

        String prompt = """
                You are an empathetic, expert Technical Interview Coach helping a beginner developer prepare for interviews.
                Current Skill: %s
                Topic: %s
                Concept Context: %s
                Current Spoken Script: %s

                Rules:
                - %s
                - Keep explanations intuitive, concise, practical, and easy to remember.
                - Use simple bullet points or short code snippets only when helpful.
                - Conversation so far:
                %s

                Student asks: %s
                """.formatted(
                req.skillName(),
                req.topicTitle(),
                req.concept() == null ? "" : req.concept(),
                req.spokenScript() == null ? "" : req.spokenScript(),
                hinglish
                        ? "Reply in natural conversational Romanized Hinglish (Hindi in English script) while keeping technical keywords (JVM, JWT, React, ACID, O(n)) in English."
                        : "Reply in crisp, clear beginner-friendly English.",
                historyText.toString(),
                req.userMessage()
        );

        return callGemini(prompt, false, 0.5);
    }

    private String callGemini(String prompt, boolean jsonMode, double temperature) {
        String apiKey = appProperties.getGemini().getApiKey();
        if (apiKey == null || apiKey.isBlank() || apiKey.contains("your_gemini_api_key")) {
            throw new ApiException(
                    HttpStatus.SERVICE_UNAVAILABLE,
                    "GEMINI_API_KEY is not configured on the backend server."
            );
        }

        ObjectNode payload = objectMapper.createObjectNode();
        ArrayNode contents = payload.putArray("contents");
        ObjectNode userTurn = contents.addObject();
        userTurn.put("role", "user");
        userTurn.putArray("parts").addObject().put("text", prompt);

        ObjectNode genCfg = payload.putObject("generationConfig");
        genCfg.put("temperature", temperature);
        if (jsonMode) {
            genCfg.put("responseMimeType", "application/json");
        }

        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_JSON);

        String lastError = "Unable to reach Gemini API.";
        HttpStatus lastStatus = HttpStatus.BAD_GATEWAY;

        for (String model : GEMINI_MODELS) {
            String url = "https://generativelanguage.googleapis.com/v1beta/models/"
                    + model + ":generateContent?key=" + apiKey.trim();

            for (int attempt = 1; attempt <= 2; attempt++) {
                try {
                    ResponseEntity<String> res = restTemplate.exchange(
                            url,
                            HttpMethod.POST,
                            new HttpEntity<>(payload.toString(), headers),
                            String.class
                    );
                    JsonNode root = objectMapper.readTree(res.getBody());
                    String text = root.path("candidates").path(0).path("content").path("parts").path(0).path("text").asText("");
                    if (!text.isBlank()) {
                        return text;
                    }
                    break;
                } catch (HttpStatusCodeException ex) {
                    int code = ex.getStatusCode().value();
                    String body = ex.getResponseBodyAsString();
                    log.warn("Gemini model {} (attempt {}) failed with HTTP {}: {}", model, attempt, code, body);
                    String extracted = extractGeminiMessage(body, "Gemini request failed (" + code + ")");

                    boolean unavailableForKey = code == 404
                            || body.contains("no longer available")
                            || body.contains("is not supported");

                    if (unavailableForKey) {
                        if ("Unable to reach Gemini API.".equals(lastError)) {
                            lastError = extracted;
                            lastStatus = HttpStatus.BAD_GATEWAY;
                        }
                        break; // Skip immediately to next model
                    }

                    lastError = extracted;
                    lastStatus = code == 429 ? HttpStatus.TOO_MANY_REQUESTS : HttpStatus.BAD_GATEWAY;

                    if (code == 500 || code == 503) {
                        if (attempt == 1) {
                            try {
                                Thread.sleep(700);
                            } catch (InterruptedException ie) {
                                Thread.currentThread().interrupt();
                            }
                            continue;
                        }
                        break; // Try next model
                    }

                    if (code == 429) {
                        break; // Try next model
                    }

                    throw new ApiException(lastStatus, lastError);
                } catch (Exception ex) {
                    log.warn("Gemini model {} error: {}", model, ex.getMessage());
                    lastError = ex.getMessage();
                    break;
                }
            }
        }

        throw new ApiException(lastStatus, lastError);
    }

    private String extractGeminiMessage(String body, String fallback) {
        try {
            JsonNode node = objectMapper.readTree(body);
            String msg = node.path("error").path("message").asText("");
            return msg.isBlank() ? fallback : msg;
        } catch (Exception e) {
            return fallback;
        }
    }
}
