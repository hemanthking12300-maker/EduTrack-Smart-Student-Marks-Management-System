package com.edutrack.repository;

import com.edutrack.model.Teacher;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface TeacherRepository extends JpaRepository<Teacher, Long> {
    @Query("SELECT t FROM Teacher t JOIN FETCH t.user")
    List<Teacher> findAllWithUser();

    @Query("SELECT t FROM Teacher t JOIN FETCH t.user WHERE t.id = :id")
    Optional<Teacher> findByIdWithUser(@Param("id") Long id);

    @Query("SELECT t FROM Teacher t JOIN FETCH t.user WHERE t.user.id = :userId")
    Optional<Teacher> findByUserId(@Param("userId") Long userId);

    boolean existsByEmailIgnoreCase(String email);
}
