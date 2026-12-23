package com.edutrack.controller;

import com.edutrack.dto.SubjectDtos;
import com.edutrack.security.CustomUserDetails;
import com.edutrack.service.SubjectService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/subjects")
public class SubjectController {

    private final SubjectService subjectService;

    public SubjectController(SubjectService subjectService) {
        this.subjectService = subjectService;
    }

    @GetMapping
    public ResponseEntity<List<SubjectDtos.SubjectResponse>> getAllSubjects(
            @AuthenticationPrincipal CustomUserDetails principal,
            @RequestParam(value = "assignedOnly", defaultValue = "false") boolean assignedOnly) {
        return ResponseEntity.ok(subjectService.getAllSubjects(principal, assignedOnly));
    }

    @GetMapping("/{id}")
    public ResponseEntity<SubjectDtos.SubjectResponse> getSubjectById(@PathVariable Long id) {
        return ResponseEntity.ok(subjectService.getSubjectById(id));
    }

    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<SubjectDtos.SubjectResponse> createSubject(
            @Valid @RequestBody SubjectDtos.SubjectRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(subjectService.createSubject(request));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<SubjectDtos.SubjectResponse> updateSubject(
            @PathVariable Long id,
            @Valid @RequestBody SubjectDtos.SubjectRequest request) {
        return ResponseEntity.ok(subjectService.updateSubject(id, request));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Map<String, String>> deleteSubject(@PathVariable Long id) {
        subjectService.deleteSubject(id);
        return ResponseEntity.ok(Map.of("message", "Subject deleted successfully"));
    }
}
