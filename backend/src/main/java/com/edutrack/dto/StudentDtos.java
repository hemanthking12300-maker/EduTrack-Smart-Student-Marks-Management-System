package com.edutrack.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public class StudentDtos {

    public static class StudentRequest {
        @NotBlank(message = "Student name is required")
        @Size(max = 120)
        private String studentName;

        @NotBlank(message = "Registration number is required")
        @Size(max = 40)
        private String registrationNumber;

        @NotBlank(message = "Class name is required")
        @Size(max = 60)
        private String className;

        @NotBlank(message = "Email is required")
        @Email(message = "Invalid email address")
        private String email;

        @Size(min = 3, max = 60)
        private String username;

        @Size(min = 6, max = 100)
        private String password;

        public String getStudentName() { return studentName; }
        public void setStudentName(String studentName) { this.studentName = studentName; }
        public String getRegistrationNumber() { return registrationNumber; }
        public void setRegistrationNumber(String registrationNumber) { this.registrationNumber = registrationNumber; }
        public String getClassName() { return className; }
        public void setClassName(String className) { this.className = className; }
        public String getEmail() { return email; }
        public void setEmail(String email) { this.email = email; }
        public String getUsername() { return username; }
        public void setUsername(String username) { this.username = username; }
        public String getPassword() { return password; }
        public void setPassword(String password) { this.password = password; }
    }

    public static class StudentResponse {
        private Long id;
        private Long userId;
        private String username;
        private String studentName;
        private String registrationNumber;
        private String className;
        private String email;
        private boolean active;

        public Long getId() { return id; }
        public void setId(Long id) { this.id = id; }
        public Long getUserId() { return userId; }
        public void setUserId(Long userId) { this.userId = userId; }
        public String getUsername() { return username; }
        public void setUsername(String username) { this.username = username; }
        public String getStudentName() { return studentName; }
        public void setStudentName(String studentName) { this.studentName = studentName; }
        public String getRegistrationNumber() { return registrationNumber; }
        public void setRegistrationNumber(String registrationNumber) { this.registrationNumber = registrationNumber; }
        public String getClassName() { return className; }
        public void setClassName(String className) { this.className = className; }
        public String getEmail() { return email; }
        public void setEmail(String email) { this.email = email; }
        public boolean isActive() { return active; }
        public void setActive(boolean active) { this.active = active; }
    }
}
