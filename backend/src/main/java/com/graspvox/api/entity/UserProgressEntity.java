package com.graspvox.api.entity;

import jakarta.persistence.*;
import lombok.*;

import java.time.Instant;
import java.util.UUID;

@Entity
@Table(
    name = "user_progress",
    uniqueConstraints = {
        @UniqueConstraint(name = "uk_user_skill_topic", columnNames = {"user_id", "skill_slug", "topic_id"})
    }
)
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class UserProgressEntity {

    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private UUID id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "user_id", nullable = false)
    private UserEntity user;

    @Column(name = "skill_slug", nullable = false, length = 120)
    private String skillSlug;

    @Column(name = "topic_id", nullable = false, length = 150)
    private String topicId;

    @Column(nullable = false)
    @Builder.Default
    private boolean mastered = false;

    @Column(name = "practice_solved", nullable = false)
    @Builder.Default
    private boolean practiceSolved = false;

    @Column(name = "updated_at", nullable = false)
    private Instant updatedAt;

    @PrePersist
    @PreUpdate
    protected void onTouch() {
        updatedAt = Instant.now();
    }
}
