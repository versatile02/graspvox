package com.graspvox.api.service;

import com.graspvox.api.config.AppProperties;
import com.graspvox.api.entity.UserEntity;
import com.graspvox.api.exception.ApiException;
import com.graspvox.api.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.ZoneOffset;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class AiRateLimitService {

    private final UserRepository userRepository;
    private final AppProperties appProperties;

    @Transactional
    public void consumeQuotaOrThrow(UUID userId) {
        UserEntity user = userRepository.findById(userId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "User not found."));

        LocalDate today = LocalDate.now(ZoneOffset.UTC);
        if (!today.equals(user.getLastAiRequestDate())) {
            user.setAiRequestsToday(0);
            user.setLastAiRequestDate(today);
        }

        int limit = appProperties.getAi().getDailyLimit();
        if (user.getAiRequestsToday() >= limit) {
            throw new ApiException(
                    HttpStatus.TOO_MANY_REQUESTS,
                    "Daily AI limit reached (" + limit + " requests/day). Pre-seeded career paths remain unlimited!"
            );
        }

        user.setAiRequestsToday(user.getAiRequestsToday() + 1);
        userRepository.save(user);
    }
}
