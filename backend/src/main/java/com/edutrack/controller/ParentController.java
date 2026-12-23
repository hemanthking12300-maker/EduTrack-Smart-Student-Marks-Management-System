package com.edutrack.controller;

import com.edutrack.dto.ParentDtos;
import com.edutrack.service.ParentService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/parents")
@PreAuthorize("hasRole('ADMIN')")
public class ParentController {

    private final ParentService parentService;

    public ParentController(ParentService parentService) {
        this.parentService = parentService;
    }

    @GetMapping
    public ResponseEntity<List<ParentDtos.ParentResponse>> getAllParents() {
        return ResponseEntity.ok(parentService.getAllParents());
    }

    @PostMapping
    public ResponseEntity<ParentDtos.ParentResponse> createParent(
            @Valid @RequestBody ParentDtos.ParentRequest request) {
        return ResponseEntity.status(HttpStatus.CREATED).body(parentService.createParent(request));
    }

    @PutMapping("/{id}")
    public ResponseEntity<ParentDtos.ParentResponse> updateParent(
            @PathVariable Long id,
            @Valid @RequestBody ParentDtos.ParentRequest request) {
        return ResponseEntity.ok(parentService.updateParent(id, request));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Map<String, String>> deleteParent(@PathVariable Long id) {
        parentService.deleteParent(id);
        return ResponseEntity.ok(Map.of("message", "Parent account deleted successfully"));
    }
}
