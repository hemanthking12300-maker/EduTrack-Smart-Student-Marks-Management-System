package com.edutrack.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public class SubjectDtos {

    public static class SubjectRequest {
        @NotBlank(message = "Subject code is required")
        @Size(max = 25)
        private String subjectCode;

        @NotBlank(message = "Subject name is required")
        @Size(max = 150)
        private String subjectName;

        public String getSubjectCode() { return subjectCode; }
        public void setSubjectCode(String subjectCode) { this.subjectCode = subjectCode; }
        public String getSubjectName() { return subjectName; }
        public void setSubjectName(String subjectName) { this.subjectName = subjectName; }
    }

    public static class SubjectResponse {
        private Long id;
        private String subjectCode;
        private String subjectName;
        private String assignedTeacherName;
        private Long assignedTeacherId;

        public SubjectResponse() {}

        public SubjectResponse(Long id, String subjectCode, String subjectName) {
            this.id = id;
            this.subjectCode = subjectCode;
            this.subjectName = subjectName;
        }

        public Long getId() { return id; }
        public void setId(Long id) { this.id = id; }
        public String getSubjectCode() { return subjectCode; }
        public void setSubjectCode(String subjectCode) { this.subjectCode = subjectCode; }
        public String getSubjectName() { return subjectName; }
        public void setSubjectName(String subjectName) { this.subjectName = subjectName; }
        public String getAssignedTeacherName() { return assignedTeacherName; }
        public void setAssignedTeacherName(String assignedTeacherName) { this.assignedTeacherName = assignedTeacherName; }
        public Long getAssignedTeacherId() { return assignedTeacherId; }
        public void setAssignedTeacherId(Long assignedTeacherId) { this.assignedTeacherId = assignedTeacherId; }
    }
}
