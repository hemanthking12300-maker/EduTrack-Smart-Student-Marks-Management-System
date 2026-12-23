package com.edutrack.controller;

import com.edutrack.dto.StudentDtos;
import com.edutrack.security.CustomUserDetails;
import com.edutrack.service.StudentService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/students")
public class StudentController {

    private final StudentService studentService;

    public StudentController(StudentService studentService) {
        this.studentService = studentService;
    }

    @GetMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'TEACHER')")
    public ResponseEntity<List<StudentDtos.StudentResponse>> getAllStudents(
            @RequestParam(value = "q", required = false) String query) {
        return ResponseEntity.ok(studentService.getAllStudents(query));
    }

    @GetMapping("/me")
    @PreAuthorize("hasAnyRole('STUDENT', 'PARENT')")
    public ResponseEntity<StudentDtos.StudentResponse> getMyProfile(
            @AuthenticationPrincipal CustomUserDetails principal) {
        return ResponseEntity.ok(studentService.getMyStudentProfile(principal));
    }

    @GetMapping("/{id}")
    public ResponseEntity<StudentDtos.StudentResponse> getStudentById(
            @PathVariable Long id,
            @AuthenticationPrincipal CustomUserDetails principal) {
        return ResponseEntity.ok(studentService.getStudentById(id, principal));
    }

    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<StudentDtos.StudentResponse> createStudent(
            @Valid @RequestBody StudentDtos.StudentRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(studentService.createStudent(request));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<StudentDtos.StudentResponse> updateStudent(
            @PathVariable Long id,
            @Valid @RequestBody StudentDtos.StudentRequest request) {
        return ResponseEntity.ok(studentService.updateStudent(id, request));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Map<String, String>> deleteStudent(@PathVariable Long id) {
        studentService.deleteStudent(id);
        return ResponseEntity.ok(Map.of("message", "Student deleted successfully"));
    }
}
