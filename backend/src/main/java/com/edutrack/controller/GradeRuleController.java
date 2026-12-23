package com.edutrack.controller;

import com.edutrack.dto.GradeRuleDto;
import com.edutrack.service.GradeRuleService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/grade-rules")
public class GradeRuleController {

    private final GradeRuleService gradeRuleService;

    public GradeRuleController(GradeRuleService gradeRuleService) {
        this.gradeRuleService = gradeRuleService;
    }

    @GetMapping
    public ResponseEntity<List<GradeRuleDto>> getAllRules() {
        return ResponseEntity.ok(gradeRuleService.getAllRules());
    }

    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<GradeRuleDto> createRule(@Valid @RequestBody GradeRuleDto dto) {
        return ResponseEntity.status(HttpStatus.CREATED).body(gradeRuleService.createRule(dto));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<GradeRuleDto> updateRule(@PathVariable Long id, @Valid @RequestBody GradeRuleDto dto) {
        return ResponseEntity.ok(gradeRuleService.updateRule(id, dto));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Map<String, String>> deleteRule(@PathVariable Long id) {
        gradeRuleService.deleteRule(id);
        return ResponseEntity.ok(Map.of("message", "Grade rule deleted successfully"));
    }
}
