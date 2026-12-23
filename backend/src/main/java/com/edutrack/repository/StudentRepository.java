package com.edutrack.repository;

import com.edutrack.model.Student;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface StudentRepository extends JpaRepository<Student, Long> {
    @Query("SELECT s FROM Student s JOIN FETCH s.user")
    List<Student> findAllWithUser();

    @Query("SELECT s FROM Student s JOIN FETCH s.user WHERE s.id = :id")
    Optional<Student> findByIdWithUser(@Param("id") Long id);

    @Query("SELECT s FROM Student s JOIN FETCH s.user WHERE s.user.id = :userId")
    Optional<Student> findByUserId(@Param("userId") Long userId);

    Optional<Student> findByRegistrationNumberIgnoreCase(String registrationNumber);
    boolean existsByRegistrationNumberIgnoreCase(String registrationNumber);
    boolean existsByEmailIgnoreCase(String email);

    @Query("SELECT s FROM Student s JOIN FETCH s.user " +
           "WHERE LOWER(s.studentName) LIKE LOWER(CONCAT('%', :q, '%')) " +
           "OR LOWER(s.registrationNumber) LIKE LOWER(CONCAT('%', :q, '%'))")
    List<Student> searchByNameOrRegistration(@Param("q") String query);
}
