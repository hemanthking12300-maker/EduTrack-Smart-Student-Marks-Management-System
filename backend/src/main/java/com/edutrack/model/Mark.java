package com.edutrack.model;

import jakarta.persistence.*;
import java.math.BigDecimal;
import java.time.LocalDateTime;

@Entity
@Table(
    name = "marks",
    uniqueConstraints = @UniqueConstraint(name = "uk_marks_student_subject", columnNames = {"student_id", "subject_id"}),
    indexes = {
        @Index(name = "idx_marks_student", columnList = "student_id"),
        @Index(name = "idx_marks_subject", columnList = "subject_id"),
        @Index(name = "idx_marks_teacher", columnList = "teacher_id"),
        @Index(name = "idx_marks_result", columnList = "result")
    }
)
public class Mark {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "student_id", nullable = false)
    private Student student;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "subject_id", nullable = false)
    private Subject subject;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "teacher_id", nullable = false)
    private Teacher teacher;

    @Column(name = "internal_test_1", nullable = false, precision = 5, scale = 2)
    private BigDecimal internalTest1;

    @Column(name = "internal_test_2", nullable = false, precision = 5, scale = 2)
    private BigDecimal internalTest2;

    @Column(name = "total_marks", nullable = false, precision = 6, scale = 2)
    private BigDecimal totalMarks;

    @Column(name = "converted_marks", nullable = false, precision = 5, scale = 2)
    private BigDecimal convertedMarks;

    @Column(nullable = false, length = 10)
    private String grade;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 10)
    private ResultStatus result;

    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt;

    @Column(name = "updated_at", nullable = false)
    private LocalDateTime updatedAt;

    @PrePersist
    protected void onCreate() {
        LocalDateTime now = LocalDateTime.now();
        this.createdAt = now;
        this.updatedAt = now;
    }

    @PreUpdate
    protected void onUpdate() {
        this.updatedAt = LocalDateTime.now();
    }

    public Mark() {}

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public Student getStudent() { return student; }
    public void setStudent(Student student) { this.student = student; }

    public Subject getSubject() { return subject; }
    public void setSubject(Subject subject) { this.subject = subject; }

    public Teacher getTeacher() { return teacher; }
    public void setTeacher(Teacher teacher) { this.teacher = teacher; }

    public BigDecimal getInternalTest1() { return internalTest1; }
    public void setInternalTest1(BigDecimal internalTest1) { this.internalTest1 = internalTest1; }

    public BigDecimal getInternalTest2() { return internalTest2; }
    public void setInternalTest2(BigDecimal internalTest2) { this.internalTest2 = internalTest2; }

    public BigDecimal getTotalMarks() { return totalMarks; }
    public void setTotalMarks(BigDecimal totalMarks) { this.totalMarks = totalMarks; }

    public BigDecimal getConvertedMarks() { return convertedMarks; }
    public void setConvertedMarks(BigDecimal convertedMarks) { this.convertedMarks = convertedMarks; }

    public String getGrade() { return grade; }
    public void setGrade(String grade) { this.grade = grade; }

    public ResultStatus getResult() { return result; }
    public void setResult(ResultStatus result) { this.result = result; }

    public LocalDateTime getCreatedAt() { return createdAt; }
    public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }

    public LocalDateTime getUpdatedAt() { return updatedAt; }
    public void setUpdatedAt(LocalDateTime updatedAt) { this.updatedAt = updatedAt; }
}
