package com.edutrack.dto;

import java.util.List;

public class DashboardDtos {

    public static class AdminDashboardDto {
        private long totalStudents;
        private long totalTeachers;
        private long totalSubjects;
        private long totalMarksRecords;
        private long passCount;
        private long failCount;
        private List<MarksDtos.MarksResponse> recentMarks;
        private List<ResultDtos.SubjectPerformanceDto> subjectOverview;

        public long getTotalStudents() { return totalStudents; }
        public void setTotalStudents(long totalStudents) { this.totalStudents = totalStudents; }
        public long getTotalTeachers() { return totalTeachers; }
        public void setTotalTeachers(long totalTeachers) { this.totalTeachers = totalTeachers; }
        public long getTotalSubjects() { return totalSubjects; }
        public void setTotalSubjects(long totalSubjects) { this.totalSubjects = totalSubjects; }
        public long getTotalMarksRecords() { return totalMarksRecords; }
        public void setTotalMarksRecords(long totalMarksRecords) { this.totalMarksRecords = totalMarksRecords; }
        public long getPassCount() { return passCount; }
        public void setPassCount(long passCount) { this.passCount = passCount; }
        public long getFailCount() { return failCount; }
        public void setFailCount(long failCount) { this.failCount = failCount; }
        public List<MarksDtos.MarksResponse> getRecentMarks() { return recentMarks; }
        public void setRecentMarks(List<MarksDtos.MarksResponse> recentMarks) { this.recentMarks = recentMarks; }
        public List<ResultDtos.SubjectPerformanceDto> getSubjectOverview() { return subjectOverview; }
        public void setSubjectOverview(List<ResultDtos.SubjectPerformanceDto> subjectOverview) { this.subjectOverview = subjectOverview; }
    }

    public static class TeacherDashboardDto {
        private TeacherDtos.TeacherResponse teacher;
        private int assignedSubjectsCount;
        private long totalStudents;
        private long marksEntered;
        private long pendingMarksEntries;
        private List<SubjectDtos.SubjectResponse> assignedSubjects;
        private List<MarksDtos.MarksResponse> recentResults;

        public TeacherDtos.TeacherResponse getTeacher() { return teacher; }
        public void setTeacher(TeacherDtos.TeacherResponse teacher) { this.teacher = teacher; }
        public int getAssignedSubjectsCount() { return assignedSubjectsCount; }
        public void setAssignedSubjectsCount(int assignedSubjectsCount) { this.assignedSubjectsCount = assignedSubjectsCount; }
        public long getTotalStudents() { return totalStudents; }
        public void setTotalStudents(long totalStudents) { this.totalStudents = totalStudents; }
        public long getMarksEntered() { return marksEntered; }
        public void setMarksEntered(long marksEntered) { this.marksEntered = marksEntered; }
        public long getPendingMarksEntries() { return pendingMarksEntries; }
        public void setPendingMarksEntries(long pendingMarksEntries) { this.pendingMarksEntries = pendingMarksEntries; }
        public List<SubjectDtos.SubjectResponse> getAssignedSubjects() { return assignedSubjects; }
        public void setAssignedSubjects(List<SubjectDtos.SubjectResponse> assignedSubjects) { this.assignedSubjects = assignedSubjects; }
        public List<MarksDtos.MarksResponse> getRecentResults() { return recentResults; }
        public void setRecentResults(List<MarksDtos.MarksResponse> recentResults) { this.recentResults = recentResults; }
    }
}
