package com.edutrack.service;

import com.edutrack.dto.MarksDtos;
import com.edutrack.dto.ResultDtos;
import com.edutrack.exception.ForbiddenException;
import com.edutrack.exception.ResourceNotFoundException;
import com.edutrack.model.Mark;
import com.edutrack.model.ResultStatus;
import com.edutrack.model.Role;
import com.edutrack.model.Subject;
import com.edutrack.model.Teacher;
import com.edutrack.model.TeacherSubject;
import com.edutrack.repository.*;
import com.edutrack.security.CustomUserDetails;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
public class ResultService {

    private final MarkRepository markRepository;
    private final SubjectRepository subjectRepository;
    private final TeacherRepository teacherRepository;
    private final TeacherSubjectRepository teacherSubjectRepository;
    private final StudentService studentService;
    private final MarksService marksService;
    private final SettingsService settingsService;

    public ResultService(MarkRepository markRepository,
                         SubjectRepository subjectRepository,
                         TeacherRepository teacherRepository,
                         TeacherSubjectRepository teacherSubjectRepository,
                         StudentService studentService,
                         MarksService marksService,
                         SettingsService settingsService) {
        this.markRepository = markRepository;
        this.subjectRepository = subjectRepository;
        this.teacherRepository = teacherRepository;
        this.teacherSubjectRepository = teacherSubjectRepository;
        this.studentService = studentService;
        this.marksService = marksService;
        this.settingsService = settingsService;
    }

    public ResultDtos.StudentResultReportDto getStudentResultReport(Long studentId, CustomUserDetails principal) {
        var studentDto = studentService.getStudentById(studentId, principal);
        List<MarksDtos.MarksResponse> marks = markRepository.findByStudentIdWithDetails(studentId)
                .stream()
                .map(marksService::toResponse)
                .toList();

        int totalSubjects = marks.size();
        int passedSubjects = (int) marks.stream().filter(m -> m.getResult() == ResultStatus.PASS).count();
        int failedSubjects = totalSubjects - passedSubjects;

        BigDecimal avgConverted = BigDecimal.ZERO.setScale(2, RoundingMode.HALF_UP);
        BigDecimal overallPct = BigDecimal.ZERO.setScale(2, RoundingMode.HALF_UP);

        if (totalSubjects > 0) {
            BigDecimal sumConverted = marks.stream()
                    .map(MarksDtos.MarksResponse::getConvertedMarks)
                    .reduce(BigDecimal.ZERO, BigDecimal::add);
            avgConverted = sumConverted.divide(BigDecimal.valueOf(totalSubjects), 2, RoundingMode.HALF_UP);

            BigDecimal sumTotal = marks.stream()
                    .map(MarksDtos.MarksResponse::getTotalMarks)
                    .reduce(BigDecimal.ZERO, BigDecimal::add);
            overallPct = sumTotal.divide(BigDecimal.valueOf(totalSubjects), 2, RoundingMode.HALF_UP);
        }

        String overallStatus = totalSubjects == 0 ? "PENDING" : (failedSubjects == 0 ? "PASS" : "FAIL");
        var settings = settingsService.getSettings();

        ResultDtos.StudentResultReportDto report = new ResultDtos.StudentResultReportDto();
        report.setCollegeName(settings.getCollegeName());
        report.setProjectTitle(settings.getProjectTitle());
        report.setStudent(studentDto);
        report.setMarks(marks);
        report.setTotalSubjects(totalSubjects);
        report.setPassedSubjects(passedSubjects);
        report.setFailedSubjects(failedSubjects);
        report.setAverageConvertedMarks(avgConverted);
        report.setOverallPercentage(overallPct);
        report.setOverallStatus(overallStatus);
        return report;
    }

    public List<MarksDtos.MarksResponse> getSubjectResults(Long subjectId, CustomUserDetails principal) {
        if (!subjectRepository.existsById(subjectId)) {
            throw new ResourceNotFoundException("Subject not found: " + subjectId);
        }
        if (principal.getRole() == Role.STUDENT || principal.getRole() == Role.PARENT) {
            throw new ForbiddenException("Students and parents cannot view class-wide subject results");
        }
        if (principal.getRole() == Role.TEACHER) {
            Teacher teacher = teacherRepository.findByUserId(principal.getId())
                    .orElseThrow(() -> new ForbiddenException("Teacher profile not found"));
            if (!teacherSubjectRepository.existsByTeacherIdAndSubjectId(teacher.getId(), subjectId)) {
                throw new ForbiddenException("You are not assigned to teach this subject");
            }
        }
        return markRepository.findBySubjectIdWithDetails(subjectId).stream()
                .map(marksService::toResponse)
                .toList();
    }

    public List<ResultDtos.SubjectPerformanceDto> getSubjectPerformanceOverview(CustomUserDetails principal) {
        List<Subject> subjects;
        if (principal.getRole() == Role.TEACHER) {
            Teacher teacher = teacherRepository.findByUserId(principal.getId())
                    .orElseThrow(() -> new ResourceNotFoundException("Teacher profile not found"));
            subjects = teacherSubjectRepository.findByTeacherId(teacher.getId()).stream()
                    .map(TeacherSubject::getSubject)
                    .toList();
        } else if (principal.getRole() == Role.ADMIN) {
            subjects = subjectRepository.findAll();
        } else {
            throw new ForbiddenException("Access denied");
        }

        Map<Long, String> teacherBySubject = teacherSubjectRepository.findAllWithDetails().stream()
                .collect(Collectors.toMap(
                        ts -> ts.getSubject().getId(),
                        ts -> ts.getTeacher().getTeacherName(),
                        (a, b) -> a
                ));

        return subjects.stream().map(subject -> {
            List<Mark> marks = markRepository.findBySubjectIdWithDetails(subject.getId());
            long total = marks.size();
            long pass = marks.stream().filter(m -> m.getResult() == ResultStatus.PASS).count();
            long fail = total - pass;

            BigDecimal avgTotal = BigDecimal.ZERO.setScale(2, RoundingMode.HALF_UP);
            BigDecimal avgConverted = BigDecimal.ZERO.setScale(2, RoundingMode.HALF_UP);
            BigDecimal passRate = BigDecimal.ZERO.setScale(2, RoundingMode.HALF_UP);

            if (total > 0) {
                avgTotal = marks.stream().map(Mark::getTotalMarks)
                        .reduce(BigDecimal.ZERO, BigDecimal::add)
                        .divide(BigDecimal.valueOf(total), 2, RoundingMode.HALF_UP);
                avgConverted = marks.stream().map(Mark::getConvertedMarks)
                        .reduce(BigDecimal.ZERO, BigDecimal::add)
                        .divide(BigDecimal.valueOf(total), 2, RoundingMode.HALF_UP);
                passRate = BigDecimal.valueOf(pass * 100.0 / total).setScale(2, RoundingMode.HALF_UP);
            }

            ResultDtos.SubjectPerformanceDto dto = new ResultDtos.SubjectPerformanceDto();
            dto.setSubjectId(subject.getId());
            dto.setSubjectCode(subject.getSubjectCode());
            dto.setSubjectName(subject.getSubjectName());
            dto.setTeacherName(teacherBySubject.getOrDefault(subject.getId(), "Unassigned"));
            dto.setTotalEvaluated(total);
            dto.setPassCount(pass);
            dto.setFailCount(fail);
            dto.setAverageTotal(avgTotal);
            dto.setAverageConverted(avgConverted);
            dto.setPassRate(passRate);
            return dto;
        }).toList();
    }
}
