package com.edutrack.controller;

import com.edutrack.dto.SettingsDto;
import com.edutrack.service.SettingsService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/settings")
public class SettingsController {

    private final SettingsService settingsService;

    public SettingsController(SettingsService settingsService) {
        this.settingsService = settingsService;
    }

    @GetMapping("/public")
    public ResponseEntity<SettingsDto> getPublicSettings() {
        return ResponseEntity.ok(settingsService.getSettings());
    }

    @PutMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<SettingsDto> updateSettings(@Valid @RequestBody SettingsDto dto) {
        return ResponseEntity.ok(settingsService.updateSettings(dto));
    }
}
