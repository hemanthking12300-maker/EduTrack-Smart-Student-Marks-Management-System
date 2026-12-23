package com.edutrack.dto;

import com.edutrack.model.ResultStatus;
import jakarta.validation.constraints.DecimalMax;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.NotNull;

import java.math.BigDecimal;
import java.time.LocalDateTime;

public class MarksDtos {

    public static class MarksRequest {
        @NotNull(message = "Student is required")
        private Long studentId;

        @NotNull(message = "Subject is required")
        private Long subjectId;

        private Long teacherId;

        @NotNull(message = "Internal Test 1 marks are required")
        @DecimalMin(value = "0.00", message = "Internal Test 1 marks must be at least 0")
        @DecimalMax(value = "50.00", message = "Internal Test 1 marks cannot exceed 50")
        private BigDecimal internalTest1;

        @NotNull(message = "Internal Test 2 marks are required")
        @DecimalMin(value = "0.00", message = "Internal Test 2 marks must be at least 0")
        @DecimalMax(value = "50.00", message = "Internal Test 2 marks cannot exceed 50")
        private BigDecimal internalTest2;

        public Long getStudentId() { return studentId; }
        public void setStudentId(Long studentId) { this.studentId = studentId; }
        public Long getSubjectId() { return subjectId; }
        public void setSubjectId(Long subjectId) { this.subjectId = subjectId; }
        public Long getTeacherId() { return teacherId; }
        public void setTeacherId(Long teacherId) { this.teacherId = teacherId; }
        public BigDecimal getInternalTest1() { return internalTest1; }
        public void setInternalTest1(BigDecimal internalTest1) { this.internalTest1 = internalTest1; }
        public BigDecimal getInternalTest2() { return internalTest2; }
        public void setInternalTest2(BigDecimal internalTest2) { this.internalTest2 = internalTest2; }
    }

    public static class MarksResponse {
        private Long id;
        private Long studentId;
        private String studentName;
        private String registrationNumber;
        private String className;
        private Long subjectId;
        private String subjectCode;
        private String subjectName;
        private Long teacherId;
        private String teacherName;
        private BigDecimal internalTest1;
        private BigDecimal internalTest2;
        private BigDecimal totalMarks;
        private BigDecimal convertedMarks;
        private String grade;
        private ResultStatus result;
        private String remarks;
        private LocalDateTime createdAt;
        private LocalDateTime updatedAt;

        public Long getId() { return id; }
        public void setId(Long id) { this.id = id; }
        public Long getStudentId() { return studentId; }
        public void setStudentId(Long studentId) { this.studentId = studentId; }
        public String getStudentName() { return studentName; }
        public void setStudentName(String studentName) { this.studentName = studentName; }
        public String getRegistrationNumber() { return registrationNumber; }
        public void setRegistrationNumber(String registrationNumber) { this.registrationNumber = registrationNumber; }
        public String getClassName() { return className; }
        public void setClassName(String className) { this.className = className; }
        public Long getSubjectId() { return subjectId; }
        public void setSubjectId(Long subjectId) { this.subjectId = subjectId; }
        public String getSubjectCode() { return subjectCode; }
        public void setSubjectCode(String subjectCode) { this.subjectCode = subjectCode; }
        public String getSubjectName() { return subjectName; }
        public void setSubjectName(String subjectName) { this.subjectName = subjectName; }
        public Long getTeacherId() { return teacherId; }
        public void setTeacherId(Long teacherId) { this.teacherId = teacherId; }
        public String getTeacherName() { return teacherName; }
        public void setTeacherName(String teacherName) { this.teacherName = teacherName; }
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
        public String getRemarks() { return remarks; }
        public void setRemarks(String remarks) { this.remarks = remarks; }
        public LocalDateTime getCreatedAt() { return createdAt; }
        public void setCreatedAt(LocalDateTime createdAt) { this.createdAt = createdAt; }
        public LocalDateTime getUpdatedAt() { return updatedAt; }
        public void setUpdatedAt(LocalDateTime updatedAt) { this.updatedAt = updatedAt; }
    }
}
