package com.graspvox.api.entity;

import jakarta.persistence.*;
import lombok.*;

import java.time.Instant;
import java.time.LocalDate;
import java.util.UUID;

@Entity
@Table(name = "users")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class UserEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @Column(nullable = false, length = 120)
    private String name;

    @Column(nullable = false, unique = true, length = 180)
    private String email;

    @Column(name = "password_hash")
    private String passwordHash;

    @Column(name = "auth_provider", nullable = false, length = 30)
    @Builder.Default
    private String authProvider = "LOCAL";

    @Column(name = "avatar_url", length = 512)
    private String avatarUrl;

    @Column(name = "selected_path", nullable = false, length = 60)
    @Builder.Default
    private String selectedPath = "java-full-stack";

    @Column(name = "hidden_custom_skills", columnDefinition = "TEXT")
    private String hiddenCustomSkills;

    @Column(name = "current_streak", nullable = false)
    @Builder.Default
    private int currentStreak = 0;

    @Column(name = "last_active_date")
    private LocalDate lastActiveDate;

    @Column(name = "ai_requests_today", nullable = false)
    @Builder.Default
    private int aiRequestsToday = 0;

    @Column(name = "last_ai_request_date")
    private LocalDate lastAiRequestDate;

    @Column(name = "created_at", nullable = false, updatable = false)
    private Instant createdAt;

    @PrePersist
    protected void onCreate() {
        if (createdAt == null) {
            createdAt = Instant.now();
        }
    }
}
