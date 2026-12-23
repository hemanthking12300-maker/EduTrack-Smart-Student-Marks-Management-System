package com.edutrack.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import java.util.List;

public class TeacherDtos {

    public static class TeacherRequest {
        @NotBlank(message = "Teacher name is required")
        @Size(max = 120)
        private String teacherName;

        @NotBlank(message = "Email is required")
        @Email(message = "Invalid email address")
        private String email;

        @Size(max = 80)
        private String department;

        @Size(min = 3, max = 60)
        private String username;

        @Size(min = 6, max = 100)
        private String password;

        private List<Long> subjectIds;

        public String getTeacherName() { return teacherName; }
        public void setTeacherName(String teacherName) { this.teacherName = teacherName; }
        public String getEmail() { return email; }
        public void setEmail(String email) { this.email = email; }
        public String getDepartment() { return department; }
        public void setDepartment(String department) { this.department = department; }
        public String getUsername() { return username; }
        public void setUsername(String username) { this.username = username; }
        public String getPassword() { return password; }
        public void setPassword(String password) { this.password = password; }
        public List<Long> getSubjectIds() { return subjectIds; }
        public void setSubjectIds(List<Long> subjectIds) { this.subjectIds = subjectIds; }
    }

    public static class AssignSubjectsRequest {
        private List<Long> subjectIds;
        public List<Long> getSubjectIds() { return subjectIds; }
        public void setSubjectIds(List<Long> subjectIds) { this.subjectIds = subjectIds; }
    }

    public static class TeacherResponse {
        private Long id;
        private Long userId;
        private String username;
        private String teacherName;
        private String email;
        private String department;
        private boolean active;
        private List<SubjectDtos.SubjectResponse> assignedSubjects;

        public Long getId() { return id; }
        public void setId(Long id) { this.id = id; }
        public Long getUserId() { return userId; }
        public void setUserId(Long userId) { this.userId = userId; }
        public String getUsername() { return username; }
        public void setUsername(String username) { this.username = username; }
        public String getTeacherName() { return teacherName; }
        public void setTeacherName(String teacherName) { this.teacherName = teacherName; }
        public String getEmail() { return email; }
        public void setEmail(String email) { this.email = email; }
        public String getDepartment() { return department; }
        public void setDepartment(String department) { this.department = department; }
        public boolean isActive() { return active; }
        public void setActive(boolean active) { this.active = active; }
        public List<SubjectDtos.SubjectResponse> getAssignedSubjects() { return assignedSubjects; }
        public void setAssignedSubjects(List<SubjectDtos.SubjectResponse> assignedSubjects) { this.assignedSubjects = assignedSubjects; }
    }
}
