package com.edutrack.model;

import jakarta.persistence.*;

@Entity
@Table(name = "teachers", indexes = {
    @Index(name = "idx_teachers_name", columnList = "teacher_name")
})
public class Teacher {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @OneToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "user_id", nullable = false, unique = true)
    private User user;

    @Column(name = "teacher_name", nullable = false, length = 120)
    private String teacherName;

    @Column(nullable = false, unique = true, length = 120)
    private String email;

    @Column(length = 80)
    private String department;

    public Teacher() {}

    public Teacher(User user, String teacherName, String email, String department) {
        this.user = user;
        this.teacherName = teacherName;
        this.email = email;
        this.department = department;
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public User getUser() { return user; }
    public void setUser(User user) { this.user = user; }

    public String getTeacherName() { return teacherName; }
    public void setTeacherName(String teacherName) { this.teacherName = teacherName; }

    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }

    public String getDepartment() { return department; }
    public void setDepartment(String department) { this.department = department; }
}
