package com.graspvox.api.service;

import com.fasterxml.jackson.core.json.JsonReadFeature;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.fasterxml.jackson.databind.json.JsonMapper;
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

    private static final ObjectMapper LENIENT_JSON_MAPPER = JsonMapper.builder()
            .enable(JsonReadFeature.ALLOW_UNESCAPED_CONTROL_CHARS)
            .enable(JsonReadFeature.ALLOW_TRAILING_COMMA)
            .enable(JsonReadFeature.ALLOW_BACKSLASH_ESCAPING_ANY_CHARACTER)
            .build();

    private final AppProperties appProperties;
    private final RestTemplate restTemplate;
    private final ObjectMapper objectMapper;

    public JsonNode generateJsonPrompt(String prompt, double temperature) {
        GeminiResult result = executeAcrossModels(prompt, true, temperature);
        if (result.parsedJson() != null) {
            return result.parsedJson();
        }
        throw new ApiException(HttpStatus.BAD_GATEWAY, "AI returned malformed structured data. Please retry.");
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

        return executeAcrossModels(prompt, false, 0.5).rawText();
    }

    private GeminiResult executeAcrossModels(String prompt, boolean jsonMode, double temperature) {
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
            genCfg.put("maxOutputTokens", 8192);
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
                    if (text.isBlank()) {
                        lastError = "AI returned an empty response. Please retry.";
                        break;
                    }

                    if (!jsonMode) {
                        return new GeminiResult(text, null);
                    }

                    JsonNode parsed = tryParseJson(text);
                    if (parsed != null) {
                        return new GeminiResult(text, parsed);
                    }

                    String preview = text.length() > 240 ? text.substring(0, 240) + "..." : text;
                    log.warn("Gemini model {} (attempt {}) returned malformed JSON (len={}): {}", model, attempt, text.length(), preview);
                    lastError = "AI returned malformed structured data. Please retry.";
                    lastStatus = HttpStatus.BAD_GATEWAY;
                    if (attempt == 1) {
                        continue; // Retry same model once, then fall back to next model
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
                            sleepQuietly(700);
                            continue;
                        }
                        break;
                    }

                    if (code == 429) {
                        break; // Try next model
                    }

                    throw new ApiException(lastStatus, lastError);
                } catch (Exception ex) {
                    log.warn("Gemini model {} (attempt {}) I/O or parse error: {}", model, attempt, ex.getMessage());
                    lastError = ex.getMessage() != null ? ex.getMessage() : "Unable to reach Gemini API.";
                    lastStatus = HttpStatus.GATEWAY_TIMEOUT;
                    break; // Fall back to next model
                }
            }
        }

        throw new ApiException(lastStatus, lastError);
    }

    private JsonNode tryParseJson(String rawText) {
        String cleaned = rawText
                .replaceAll("(?s)^\\s*```(?:json)?\\s*", "")
                .replaceAll("(?s)\\s*```\\s*$", "")
                .trim();

        JsonNode parsed = parseLenient(cleaned);
        if (parsed != null) {
            return parsed;
        }

        int objStart = cleaned.indexOf('{');
        int objEnd = cleaned.lastIndexOf('}');
        if (objStart >= 0 && objEnd > objStart) {
            parsed = parseLenient(cleaned.substring(objStart, objEnd + 1));
            if (parsed != null) {
                return parsed;
            }
        }

        int arrStart = cleaned.indexOf('[');
        int arrEnd = cleaned.lastIndexOf(']');
        if (arrStart >= 0 && arrEnd > arrStart) {
            return parseLenient(cleaned.substring(arrStart, arrEnd + 1));
        }

        return null;
    }

    private JsonNode parseLenient(String candidate) {
        try {
            return LENIENT_JSON_MAPPER.readTree(candidate);
        } catch (Exception ignored) {
            return null;
        }
    }

    private void sleepQuietly(long ms) {
        try {
            Thread.sleep(ms);
        } catch (InterruptedException ie) {
            Thread.currentThread().interrupt();
        }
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

    private record GeminiResult(String rawText, JsonNode parsedJson) {
    }
}
