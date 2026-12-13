package com.graspvox.api.repository;

import com.graspvox.api.entity.QuizAttemptEntity;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.UUID;

public interface QuizAttemptRepository extends JpaRepository<QuizAttemptEntity, UUID> {
    List<QuizAttemptEntity> findByUserIdOrderByAttemptedAtDesc(UUID userId);
}
