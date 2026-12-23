package com.edutrack.dto;

import jakarta.validation.constraints.DecimalMax;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.math.BigDecimal;

public class GradeRuleDto {
    private Long id;

    @NotNull(message = "Minimum mark threshold is required")
    @DecimalMin(value = "0.00", message = "Minimum mark must be between 0 and 40")
    @DecimalMax(value = "40.00", message = "Minimum mark must be between 0 and 40")
    private BigDecimal minimumMark;

    @NotBlank(message = "Grade label is required")
    @Size(max = 10)
    private String grade;

    @NotBlank(message = "Description is required")
    @Size(max = 120)
    private String description;

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
    public BigDecimal getMinimumMark() { return minimumMark; }
    public void setMinimumMark(BigDecimal minimumMark) { this.minimumMark = minimumMark; }
    public String getGrade() { return grade; }
    public void setGrade(String grade) { this.grade = grade; }
    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }
}
