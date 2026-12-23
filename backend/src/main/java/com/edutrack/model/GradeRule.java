package com.edutrack.model;

import jakarta.persistence.*;
import java.math.BigDecimal;

@Entity
@Table(name = "grade_rules")
public class GradeRule {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "minimum_mark", nullable = false, unique = true, precision = 5, scale = 2)
    private BigDecimal minimumMark;

    @Column(nullable = false, unique = true, length = 10)
    private String grade;

    @Column(nullable = false, length = 120)
    private String description;

    public GradeRule() {}

    public GradeRule(BigDecimal minimumMark, String grade, String description) {
        this.minimumMark = minimumMark;
        this.grade = grade;
        this.description = description;
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public BigDecimal getMinimumMark() { return minimumMark; }
    public void setMinimumMark(BigDecimal minimumMark) { this.minimumMark = minimumMark; }

    public String getGrade() { return grade; }
    public void setGrade(String grade) { this.grade = grade; }

    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }
}
