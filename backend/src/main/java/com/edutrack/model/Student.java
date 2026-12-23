package com.edutrack.model;

import jakarta.persistence.*;

@Entity
@Table(name = "students", indexes = {
    @Index(name = "idx_students_name", columnList = "student_name"),
    @Index(name = "idx_students_class", columnList = "class_name")
})
public class Student {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @OneToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "user_id", nullable = false, unique = true)
    private User user;

    @Column(name = "student_name", nullable = false, length = 120)
    private String studentName;

    @Column(name = "registration_number", nullable = false, unique = true, length = 40)
    private String registrationNumber;

    @Column(name = "class_name", nullable = false, length = 60)
    private String className;

    @Column(nullable = false, unique = true, length = 120)
    private String email;

    public Student() {}

    public Student(User user, String studentName, String registrationNumber, String className, String email) {
        this.user = user;
        this.studentName = studentName;
        this.registrationNumber = registrationNumber;
        this.className = className;
        this.email = email;
    }

    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }

    public User getUser() { return user; }
    public void setUser(User user) { this.user = user; }

    public String getStudentName() { return studentName; }
    public void setStudentName(String studentName) { this.studentName = studentName; }

    public String getRegistrationNumber() { return registrationNumber; }
    public void setRegistrationNumber(String registrationNumber) { this.registrationNumber = registrationNumber; }

    public String getClassName() { return className; }
    public void setClassName(String className) { this.className = className; }

    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }
}
