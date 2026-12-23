package com.edutrack.controller;

import com.edutrack.dto.DashboardDtos;
import com.edutrack.security.CustomUserDetails;
import com.edutrack.service.DashboardService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/dashboard")
public class DashboardController {

    private final DashboardService dashboardService;

    public DashboardController(DashboardService dashboardService) {
        this.dashboardService = dashboardService;
    }

    @GetMapping("/admin")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<DashboardDtos.AdminDashboardDto> getAdminDashboard(
            @AuthenticationPrincipal CustomUserDetails principal) {
        return ResponseEntity.ok(dashboardService.getAdminDashboard(principal));
    }

    @GetMapping("/teacher")
    @PreAuthorize("hasRole('TEACHER')")
    public ResponseEntity<DashboardDtos.TeacherDashboardDto> getTeacherDashboard(
            @AuthenticationPrincipal CustomUserDetails principal) {
        return ResponseEntity.ok(dashboardService.getTeacherDashboard(principal));
    }
}
