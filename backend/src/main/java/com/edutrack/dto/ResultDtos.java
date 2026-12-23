package com.edutrack.dto;

import java.math.BigDecimal;
import java.util.List;

public class ResultDtos {

    public static class StudentResultReportDto {
        private String collegeName;
        private String projectTitle;
        private StudentDtos.StudentResponse student;
        private List<MarksDtos.MarksResponse> marks;
        private int totalSubjects;
        private int passedSubjects;
        private int failedSubjects;
        private BigDecimal averageConvertedMarks;
        private BigDecimal overallPercentage;
        private String overallStatus;

        public String getCollegeName() { return collegeName; }
        public void setCollegeName(String collegeName) { this.collegeName = collegeName; }
        public String getProjectTitle() { return projectTitle; }
        public void setProjectTitle(String projectTitle) { this.projectTitle = projectTitle; }
        public StudentDtos.StudentResponse getStudent() { return student; }
        public void setStudent(StudentDtos.StudentResponse student) { this.student = student; }
        public List<MarksDtos.MarksResponse> getMarks() { return marks; }
        public void setMarks(List<MarksDtos.MarksResponse> marks) { this.marks = marks; }
        public int getTotalSubjects() { return totalSubjects; }
        public void setTotalSubjects(int totalSubjects) { this.totalSubjects = totalSubjects; }
        public int getPassedSubjects() { return passedSubjects; }
        public void setPassedSubjects(int passedSubjects) { this.passedSubjects = passedSubjects; }
        public int getFailedSubjects() { return failedSubjects; }
        public void setFailedSubjects(int failedSubjects) { this.failedSubjects = failedSubjects; }
        public BigDecimal getAverageConvertedMarks() { return averageConvertedMarks; }
        public void setAverageConvertedMarks(BigDecimal averageConvertedMarks) { this.averageConvertedMarks = averageConvertedMarks; }
        public BigDecimal getOverallPercentage() { return overallPercentage; }
        public void setOverallPercentage(BigDecimal overallPercentage) { this.overallPercentage = overallPercentage; }
        public String getOverallStatus() { return overallStatus; }
        public void setOverallStatus(String overallStatus) { this.overallStatus = overallStatus; }
    }

    public static class SubjectPerformanceDto {
        private Long subjectId;
        private String subjectCode;
        private String subjectName;
        private String teacherName;
        private long totalEvaluated;
        private long passCount;
        private long failCount;
        private BigDecimal averageTotal;
        private BigDecimal averageConverted;
        private BigDecimal passRate;

        public Long getSubjectId() { return subjectId; }
        public void setSubjectId(Long subjectId) { this.subjectId = subjectId; }
        public String getSubjectCode() { return subjectCode; }
        public void setSubjectCode(String subjectCode) { this.subjectCode = subjectCode; }
        public String getSubjectName() { return subjectName; }
        public void setSubjectName(String subjectName) { this.subjectName = subjectName; }
        public String getTeacherName() { return teacherName; }
        public void setTeacherName(String teacherName) { this.teacherName = teacherName; }
        public long getTotalEvaluated() { return totalEvaluated; }
        public void setTotalEvaluated(long totalEvaluated) { this.totalEvaluated = totalEvaluated; }
        public long getPassCount() { return passCount; }
        public void setPassCount(long passCount) { this.passCount = passCount; }
        public long getFailCount() { return failCount; }
        public void setFailCount(long failCount) { this.failCount = failCount; }
        public BigDecimal getAverageTotal() { return averageTotal; }
        public void setAverageTotal(BigDecimal averageTotal) { this.averageTotal = averageTotal; }
        public BigDecimal getAverageConverted() { return averageConverted; }
        public void setAverageConverted(BigDecimal averageConverted) { this.averageConverted = averageConverted; }
        public BigDecimal getPassRate() { return passRate; }
        public void setPassRate(BigDecimal passRate) { this.passRate = passRate; }
    }
}
