package com.graspvox.api.repository;

import com.graspvox.api.entity.SkillEntity;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;
import java.util.Optional;
import java.util.UUID;

public interface SkillRepository extends JpaRepository<SkillEntity, UUID> {
    Optional<SkillEntity> findBySlug(String slug);
    List<SkillEntity> findAllByOrderByOrderIndexAscCreatedAtAsc();
}
