package com.edutrack.model;

import jakarta.persistence.*;

@Entity
@Table(
    name = "teacher_subjects",
    uniqueConstraints = @UniqueConstraint(name = "uk_teacher_subject", columnNames = {"teacher_id", "subject_id"}),
    indexes = {
        @Index(name = "idx_ts_teacher", columnList = "teacher_id"),
        @Index(name = "idx_ts_subject", columnList = "subject_id")
    }
)
public class TeacherSubject {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "teacher_id", nullable = false)
    private Teacher teacher;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "subject_id", nullable = false)
    private Subject subject;

    public TeacherSubject() {}

    public TeacherSubject(Teacher teacher, Subject subject) {
        this.teacher = teacher;
        this.subject = subject;
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public Teacher getTeacher() { return teacher; }
    public void setTeacher(Teacher teacher) { this.teacher = teacher; }

    public Subject getSubject() { return subject; }
    public void setSubject(Subject subject) { this.subject = subject; }
}
