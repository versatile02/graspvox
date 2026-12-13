package com.graspvox.api.config;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.env.EnvironmentPostProcessor;
import org.springframework.core.env.ConfigurableEnvironment;
import org.springframework.core.env.MapPropertySource;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

/**
 * Loads key=value pairs from a local .env file if present, without overriding
 * real OS/cloud environment variables (Render, Railway, Docker).
 */
public class DotenvEnvironmentPostProcessor implements EnvironmentPostProcessor {

    private static final List<Path> CANDIDATE_PATHS = List.of(
            Path.of(".env"),
            Path.of("backend", ".env")
    );

    @Override
    public void postProcessEnvironment(ConfigurableEnvironment environment, SpringApplication application) {
        for (Path candidate : CANDIDATE_PATHS) {
            if (!Files.isRegularFile(candidate)) continue;
            Map<String, Object> parsed = parseEnvFile(candidate);
            if (!parsed.isEmpty()) {
                // addLast ensures system/Docker/Render environment variables always take precedence
                environment.getPropertySources().addLast(new MapPropertySource("localDotenv:" + candidate, parsed));
            }
            break;
        }
    }

    private Map<String, Object> parseEnvFile(Path file) {
        Map<String, Object> map = new HashMap<>();
        try {
            for (String rawLine : Files.readAllLines(file)) {
                String line = rawLine.trim();
                if (line.isEmpty() || line.startsWith("#")) continue;
                int eq = line.indexOf('=');
                if (eq <= 0) continue;

                String key = line.substring(0, eq).trim();
                String val = line.substring(eq + 1).trim();
                if ((val.startsWith("\"") && val.endsWith("\""))
                        || (val.startsWith("'") && val.endsWith("'"))) {
                    if (val.length() >= 2) {
                        val = val.substring(1, val.length() - 1);
                    }
                }
                if (!key.isEmpty()) {
                    map.put(key, val);
                }
            }
        } catch (IOException ignored) {
            // Fall back silently to environment variables
        }
        return map;
    }
}
