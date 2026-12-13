package com.graspvox.api.repository;

import com.graspvox.api.entity.UserProgressEntity;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface UserProgressRepository extends JpaRepository<UserProgressEntity, UUID> {
    List<UserProgressEntity> findByUserId(UUID userId);
    Optional<UserProgressEntity> findByUserIdAndSkillSlugAndTopicId(UUID userId, String skillSlug, String topicId);
}
