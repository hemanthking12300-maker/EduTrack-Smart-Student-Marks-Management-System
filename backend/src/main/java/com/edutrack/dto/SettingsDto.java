package com.edutrack.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public class SettingsDto {
    @NotBlank(message = "College name is required")
    @Size(max = 255)
    private String collegeName;

    private String projectTitle = "EduTrack – Smart Student Marks Management System";

    public SettingsDto() {}

    public SettingsDto(String collegeName) {
        this.collegeName = collegeName;
    }

    public String getCollegeName() { return collegeName; }
    public void setCollegeName(String collegeName) { this.collegeName = collegeName; }
    public String getProjectTitle() { return projectTitle; }
    public void setProjectTitle(String projectTitle) { this.projectTitle = projectTitle; }
}
