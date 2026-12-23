package com.edutrack.repository;

import com.edutrack.model.TeacherSubject;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface TeacherSubjectRepository extends JpaRepository<TeacherSubject, Long> {
    @Query("SELECT ts FROM TeacherSubject ts JOIN FETCH ts.teacher JOIN FETCH ts.subject")
    List<TeacherSubject> findAllWithDetails();

    @Query("SELECT ts FROM TeacherSubject ts JOIN FETCH ts.teacher JOIN FETCH ts.subject WHERE ts.teacher.id = :teacherId")
    List<TeacherSubject> findByTeacherId(@Param("teacherId") Long teacherId);

    @Query("SELECT ts FROM TeacherSubject ts JOIN FETCH ts.teacher JOIN FETCH ts.subject WHERE ts.subject.id = :subjectId")
    List<TeacherSubject> findBySubjectId(@Param("subjectId") Long subjectId);

    Optional<TeacherSubject> findByTeacherIdAndSubjectId(Long teacherId, Long subjectId);
    boolean existsByTeacherIdAndSubjectId(Long teacherId, Long subjectId);
    void deleteByTeacherIdAndSubjectId(Long teacherId, Long subjectId);
    void deleteByTeacherId(Long teacherId);
    void deleteBySubjectId(Long subjectId);
}
