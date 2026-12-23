package com.edutrack.controller;

import com.edutrack.dto.MarksDtos;
import com.edutrack.security.CustomUserDetails;
import com.edutrack.service.MarksService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/marks")
public class MarksController {

    private final MarksService marksService;

    public MarksController(MarksService marksService) {
        this.marksService = marksService;
    }

    @GetMapping
    public ResponseEntity<List<MarksDtos.MarksResponse>> getMarks(
            @AuthenticationPrincipal CustomUserDetails principal,
            @RequestParam(value = "studentId", required = false) Long studentId,
            @RequestParam(value = "subjectId", required = false) Long subjectId) {
        return ResponseEntity.ok(marksService.getMarks(principal, studentId, subjectId));
    }

    @GetMapping("/{id}")
    public ResponseEntity<MarksDtos.MarksResponse> getMarkById(
            @PathVariable Long id,
            @AuthenticationPrincipal CustomUserDetails principal) {
        return ResponseEntity.ok(marksService.getMarkById(id, principal));
    }

    @PostMapping
    @PreAuthorize("hasAnyRole('ADMIN', 'TEACHER')")
    public ResponseEntity<MarksDtos.MarksResponse> createMark(
            @Valid @RequestBody MarksDtos.MarksRequest request,
            @AuthenticationPrincipal CustomUserDetails principal) {
        return ResponseEntity.status(HttpStatus.CREATED).body(marksService.createMark(request, principal));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN', 'TEACHER')")
    public ResponseEntity<MarksDtos.MarksResponse> updateMark(
            @PathVariable Long id,
            @Valid @RequestBody MarksDtos.MarksRequest request,
            @AuthenticationPrincipal CustomUserDetails principal) {
        return ResponseEntity.ok(marksService.updateMark(id, request, principal));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasAnyRole('ADMIN', 'TEACHER')")
    public ResponseEntity<Map<String, String>> deleteMark(
            @PathVariable Long id,
            @AuthenticationPrincipal CustomUserDetails principal) {
        marksService.deleteMark(id, principal);
        return ResponseEntity.ok(Map.of("message", "Marks record deleted successfully"));
    }
}
