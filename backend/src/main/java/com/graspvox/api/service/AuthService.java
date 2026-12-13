package com.graspvox.api.service;

import com.graspvox.api.config.AppProperties;
import com.graspvox.api.dto.*;
import com.graspvox.api.entity.UserEntity;
import com.graspvox.api.exception.ApiException;
import com.graspvox.api.repository.UserRepository;
import com.graspvox.api.security.JwtUtil;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.ZoneOffset;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class AuthService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtUtil jwtUtil;
    private final GoogleTokenVerifierService googleTokenVerifier;
    private final AppProperties appProperties;

    @Transactional
    public AuthResponse register(RegisterRequest req) {
        String normalizedEmail = req.email().trim().toLowerCase();
        if (userRepository.existsByEmailIgnoreCase(normalizedEmail)) {
            throw new ApiException(HttpStatus.CONFLICT, "An account with this email already exists.");
        }

        UserEntity user = UserEntity.builder()
                .name(req.name().trim())
                .email(normalizedEmail)
                .passwordHash(passwordEncoder.encode(req.password()))
                .authProvider("LOCAL")
                .selectedPath("java-full-stack")
                .build();

        UserEntity saved = userRepository.save(user);
        String token = jwtUtil.generateToken(saved.getId(), saved.getEmail());
        return new AuthResponse(token, toProfileDto(saved));
    }

    @Transactional(readOnly = true)
    public AuthResponse login(LoginRequest req) {
        String normalizedEmail = req.email().trim().toLowerCase();
        UserEntity user = userRepository.findByEmailIgnoreCase(normalizedEmail)
                .orElseThrow(() -> new ApiException(HttpStatus.UNAUTHORIZED, "Invalid email or password."));

        if (user.getPasswordHash() == null || user.getPasswordHash().isBlank()) {
            throw new ApiException(
                    HttpStatus.UNAUTHORIZED,
                    "This account uses Google Sign-In. Please continue with Google."
            );
        }

        if (!passwordEncoder.matches(req.password(), user.getPasswordHash())) {
            throw new ApiException(HttpStatus.UNAUTHORIZED, "Invalid email or password.");
        }

        String token = jwtUtil.generateToken(user.getId(), user.getEmail());
        return new AuthResponse(token, toProfileDto(user));
    }

    @Transactional
    public AuthResponse googleLogin(GoogleAuthRequest req) {
        GoogleTokenVerifierService.GoogleUserInfo info = googleTokenVerifier.verify(req.idToken());

        UserEntity user = userRepository.findByEmailIgnoreCase(info.email())
                .map(existing -> {
                    if (info.avatarUrl() != null && !info.avatarUrl().isBlank()) {
                        existing.setAvatarUrl(info.avatarUrl());
                    }
                    if ("LOCAL".equals(existing.getAuthProvider())) {
                        existing.setAuthProvider("LOCAL+GOOGLE");
                    }
                    return userRepository.save(existing);
                })
                .orElseGet(() -> userRepository.save(UserEntity.builder()
                        .name(info.name())
                        .email(info.email())
                        .passwordHash(null)
                        .authProvider("GOOGLE")
                        .avatarUrl(info.avatarUrl())
                        .selectedPath("java-full-stack")
                        .build()));

        String token = jwtUtil.generateToken(user.getId(), user.getEmail());
        return new AuthResponse(token, toProfileDto(user));
    }

    @Transactional(readOnly = true)
    public UserProfileDto getProfile(UUID userId) {
        UserEntity user = findById(userId);
        return toProfileDto(user);
    }

    @Transactional
    public UserProfileDto updateSelectedPath(UUID userId, String selectedPath) {
        UserEntity user = findById(userId);
        user.setSelectedPath(selectedPath.trim());
        return toProfileDto(userRepository.save(user));
    }

    public UserEntity findById(UUID userId) {
        return userRepository.findById(userId)
                .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "User account not found."));
    }

    public UserProfileDto toProfileDto(UserEntity user) {
        LocalDate today = LocalDate.now(ZoneOffset.UTC);
        int usedToday = today.equals(user.getLastAiRequestDate()) ? user.getAiRequestsToday() : 0;
        return new UserProfileDto(
                user.getId(),
                user.getName(),
                user.getEmail(),
                user.getAuthProvider(),
                user.getAvatarUrl(),
                user.getSelectedPath(),
                user.getCurrentStreak(),
                user.getLastActiveDate(),
                usedToday,
                appProperties.getAi().getDailyLimit()
        );
    }
}
