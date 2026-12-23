package com.edutrack.service;

import com.edutrack.dto.DashboardDtos;
import com.edutrack.dto.MarksDtos;
import com.edutrack.model.Mark;
import com.edutrack.model.ResultStatus;
import com.edutrack.repository.*;
import com.edutrack.security.CustomUserDetails;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class DashboardService {

    private final StudentRepository studentRepository;
    private final TeacherRepository teacherRepository;
    private final SubjectRepository subjectRepository;
    private final MarkRepository markRepository;
    private final MarksService marksService;
    private final TeacherService teacherService;
    private final ResultService resultService;

    public DashboardService(StudentRepository studentRepository,
                            TeacherRepository teacherRepository,
                            SubjectRepository subjectRepository,
                            MarkRepository markRepository,
                            MarksService marksService,
                            TeacherService teacherService,
                            ResultService resultService) {
        this.studentRepository = studentRepository;
        this.teacherRepository = teacherRepository;
        this.subjectRepository = subjectRepository;
        this.markRepository = markRepository;
        this.marksService = marksService;
        this.teacherService = teacherService;
        this.resultService = resultService;
    }

    public DashboardDtos.AdminDashboardDto getAdminDashboard(CustomUserDetails principal) {
        List<Mark> allMarks = markRepository.findAllWithDetails();
        long passCount = allMarks.stream().filter(m -> m.getResult() == ResultStatus.PASS).count();
        long failCount = allMarks.size() - passCount;

        List<MarksDtos.MarksResponse> recent = allMarks.stream()
                .limit(8)
                .map(marksService::toResponse)
                .toList();

        DashboardDtos.AdminDashboardDto dto = new DashboardDtos.AdminDashboardDto();
        dto.setTotalStudents(studentRepository.count());
        dto.setTotalTeachers(teacherRepository.count());
        dto.setTotalSubjects(subjectRepository.count());
        dto.setTotalMarksRecords(allMarks.size());
        dto.setPassCount(passCount);
        dto.setFailCount(failCount);
        dto.setRecentMarks(recent);
        dto.setSubjectOverview(resultService.getSubjectPerformanceOverview(principal));
        return dto;
    }

    public DashboardDtos.TeacherDashboardDto getTeacherDashboard(CustomUserDetails principal) {
        var teacherDto = teacherService.getTeacherByUserId(principal.getId());
        long totalStudents = studentRepository.count();
        int assignedCount = teacherDto.getAssignedSubjects() != null ? teacherDto.getAssignedSubjects().size() : 0;

        List<Long> subjectIds = teacherDto.getAssignedSubjects().stream()
                .map(s -> s.getId())
                .toList();

        List<Mark> teacherMarks = subjectIds.isEmpty()
                ? List.of()
                : markRepository.findBySubjectIdInWithDetails(subjectIds);

        long expectedEntries = totalStudents * assignedCount;
        long entered = teacherMarks.size();
        long pending = Math.max(0L, expectedEntries - entered);

        List<MarksDtos.MarksResponse> recentResults = teacherMarks.stream()
                .limit(8)
                .map(marksService::toResponse)
                .toList();

        DashboardDtos.TeacherDashboardDto dto = new DashboardDtos.TeacherDashboardDto();
        dto.setTeacher(teacherDto);
        dto.setAssignedSubjectsCount(assignedCount);
        dto.setTotalStudents(totalStudents);
        dto.setMarksEntered(entered);
        dto.setPendingMarksEntries(pending);
        dto.setAssignedSubjects(teacherDto.getAssignedSubjects());
        dto.setRecentResults(recentResults);
        return dto;
    }
}
