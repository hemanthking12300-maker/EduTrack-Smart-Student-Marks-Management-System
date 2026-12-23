package com.edutrack.model;

import jakarta.persistence.*;

@Entity
@Table(name = "parents", indexes = {
    @Index(name = "idx_parents_student", columnList = "student_id")
})
public class Parent {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @OneToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "user_id", nullable = false, unique = true)
    private User user;

    @Column(name = "parent_name", nullable = false, length = 120)
    private String parentName;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "student_id", nullable = false)
    private Student student;

    public Parent() {}

    public Parent(User user, String parentName, Student student) {
        this.user = user;
        this.parentName = parentName;
        this.student = student;
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public User getUser() { return user; }
    public void setUser(User user) { this.user = user; }

    public String getParentName() { return parentName; }
    public void setParentName(String parentName) { this.parentName = parentName; }

    public Student getStudent() { return student; }
    public void setStudent(Student student) { this.student = student; }
}
