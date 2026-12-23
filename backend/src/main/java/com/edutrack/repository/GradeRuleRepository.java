package com.edutrack.repository;

import com.edutrack.model.GradeRule;
import org.springframework.data.jpa.repository.JpaRepository;

import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;

public interface GradeRuleRepository extends JpaRepository<GradeRule, Long> {
    List<GradeRule> findAllByOrderByMinimumMarkDesc();
    Optional<GradeRule> findByGradeIgnoreCase(String grade);
    boolean existsByGradeIgnoreCase(String grade);
    boolean existsByMinimumMark(BigDecimal minimumMark);
}
