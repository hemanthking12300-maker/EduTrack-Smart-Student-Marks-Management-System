package com.edutrack.repository;

import com.edutrack.model.Mark;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface MarkRepository extends JpaRepository<Mark, Long> {
    @Query("SELECT m FROM Mark m JOIN FETCH m.student JOIN FETCH m.subject JOIN FETCH m.teacher ORDER BY m.updatedAt DESC")
    List<Mark> findAllWithDetails();

    @Query("SELECT m FROM Mark m JOIN FETCH m.student JOIN FETCH m.subject JOIN FETCH m.teacher WHERE m.id = :id")
    Optional<Mark> findByIdWithDetails(@Param("id") Long id);

    @Query("SELECT m FROM Mark m JOIN FETCH m.student JOIN FETCH m.subject JOIN FETCH m.teacher WHERE m.student.id = :studentId ORDER BY m.subject.subjectCode ASC")
    List<Mark> findByStudentIdWithDetails(@Param("studentId") Long studentId);

    @Query("SELECT m FROM Mark m JOIN FETCH m.student JOIN FETCH m.subject JOIN FETCH m.teacher WHERE m.subject.id = :subjectId ORDER BY m.student.registrationNumber ASC")
    List<Mark> findBySubjectIdWithDetails(@Param("subjectId") Long subjectId);

    @Query("SELECT m FROM Mark m JOIN FETCH m.student JOIN FETCH m.subject JOIN FETCH m.teacher WHERE m.subject.id IN :subjectIds ORDER BY m.updatedAt DESC")
    List<Mark> findBySubjectIdInWithDetails(@Param("subjectIds") List<Long> subjectIds);

    Optional<Mark> findByStudentIdAndSubjectId(Long studentId, Long subjectId);
    boolean existsByStudentIdAndSubjectId(Long studentId, Long subjectId);
    long countBySubjectIdIn(List<Long> subjectIds);
    void deleteByStudentId(Long studentId);
    void deleteBySubjectId(Long subjectId);
}
