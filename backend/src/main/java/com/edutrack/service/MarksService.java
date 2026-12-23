package com.edutrack.service;

import com.edutrack.dto.MarksDtos;
import com.edutrack.exception.BadRequestException;
import com.edutrack.exception.ConflictException;
import com.edutrack.exception.ForbiddenException;
import com.edutrack.exception.ResourceNotFoundException;
import com.edutrack.model.*;
import com.edutrack.repository.*;
import com.edutrack.security.CustomUserDetails;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class MarksService {

    private final MarkRepository markRepository;
    private final StudentRepository studentRepository;
    private final SubjectRepository subjectRepository;
    private final TeacherRepository teacherRepository;
    private final TeacherSubjectRepository teacherSubjectRepository;
    private final ParentRepository parentRepository;
    private final MarksCalculationService calculationService;

    public MarksService(MarkRepository markRepository,
                        StudentRepository studentRepository,
                        SubjectRepository subjectRepository,
                        TeacherRepository teacherRepository,
                        TeacherSubjectRepository teacherSubjectRepository,
                        ParentRepository parentRepository,
                        MarksCalculationService calculationService) {
        this.markRepository = markRepository;
        this.studentRepository = studentRepository;
        this.subjectRepository = subjectRepository;
        this.teacherRepository = teacherRepository;
        this.teacherSubjectRepository = teacherSubjectRepository;
        this.parentRepository = parentRepository;
        this.calculationService = calculationService;
    }

    public List<MarksDtos.MarksResponse> getMarks(CustomUserDetails principal, Long studentId, Long subjectId) {
        List<Mark> marks = switch (principal.getRole()) {
            case ADMIN -> {
                if (studentId != null) yield markRepository.findByStudentIdWithDetails(studentId);
                if (subjectId != null) yield markRepository.findBySubjectIdWithDetails(subjectId);
                yield markRepository.findAllWithDetails();
            }
            case TEACHER -> {
                Teacher teacher = teacherRepository.findByUserId(principal.getId())
                        .orElseThrow(() -> new ResourceNotFoundException("Teacher profile not found"));
                List<Long> assignedIds = teacherSubjectRepository.findByTeacherId(teacher.getId())
                        .stream().map(ts -> ts.getSubject().getId()).toList();
                if (assignedIds.isEmpty()) {
                    yield List.of();
                }
                if (subjectId != null) {
                    if (!assignedIds.contains(subjectId)) {
                        throw new ForbiddenException("You are not assigned to this subject");
                    }
                    yield markRepository.findBySubjectIdWithDetails(subjectId);
                }
                yield markRepository.findBySubjectIdInWithDetails(assignedIds);
            }
            case STUDENT -> {
                Student student = studentRepository.findByUserId(principal.getId())
                        .orElseThrow(() -> new ResourceNotFoundException("Student profile not found"));
                if (studentId != null && !studentId.equals(student.getId())) {
                    throw new ForbiddenException("Students can only view their own marks");
                }
                yield markRepository.findByStudentIdWithDetails(student.getId());
            }
            case PARENT -> {
                Parent parent = parentRepository.findByUserId(principal.getId())
                        .orElseThrow(() -> new ResourceNotFoundException("Parent profile not found"));
                Long linkedId = parent.getStudent().getId();
                if (studentId != null && !studentId.equals(linkedId)) {
                    throw new ForbiddenException("Parents can only view their linked student's marks");
                }
                yield markRepository.findByStudentIdWithDetails(linkedId);
            }
        };

        return marks.stream()
                .filter(m -> studentId == null || m.getStudent().getId().equals(studentId))
                .filter(m -> subjectId == null || m.getSubject().getId().equals(subjectId))
                .map(this::toResponse)
                .toList();
    }

    public MarksDtos.MarksResponse getMarkById(Long id, CustomUserDetails principal) {
        Mark mark = markRepository.findByIdWithDetails(id)
                .orElseThrow(() -> new ResourceNotFoundException("Marks record not found: " + id));
        verifyMarkReadAccess(mark, principal);
        return toResponse(mark);
    }

    @Transactional
    public MarksDtos.MarksResponse createMark(MarksDtos.MarksRequest req, CustomUserDetails principal) {
        if (markRepository.existsByStudentIdAndSubjectId(req.getStudentId(), req.getSubjectId())) {
            throw new ConflictException("Marks already exist for this student and subject. Use Update Marks instead.");
        }

        Student student = studentRepository.findById(req.getStudentId())
                .orElseThrow(() -> new ResourceNotFoundException("Student not found: " + req.getStudentId()));
        Subject subject = subjectRepository.findById(req.getSubjectId())
                .orElseThrow(() -> new ResourceNotFoundException("Subject not found: " + req.getSubjectId()));

        Teacher teacher = resolveAuthorizedTeacher(principal, subject.getId(), req.getTeacherId());
        var calc = calculationService.calculate(req.getInternalTest1(), req.getInternalTest2());

        Mark mark = new Mark();
        mark.setStudent(student);
        mark.setSubject(subject);
        mark.setTeacher(teacher);
        applyCalculation(mark, calc);

        Mark saved = markRepository.save(mark);
        return toResponse(markRepository.findByIdWithDetails(saved.getId()).orElse(saved));
    }

    @Transactional
    public MarksDtos.MarksResponse updateMark(Long id, MarksDtos.MarksRequest req, CustomUserDetails principal) {
        Mark mark = markRepository.findByIdWithDetails(id)
                .orElseThrow(() -> new ResourceNotFoundException("Marks record not found: " + id));

        if (!mark.getStudent().getId().equals(req.getStudentId()) || !mark.getSubject().getId().equals(req.getSubjectId())) {
            markRepository.findByStudentIdAndSubjectId(req.getStudentId(), req.getSubjectId())
                    .filter(existing -> !existing.getId().equals(id))
                    .ifPresent(existing -> {
                        throw new ConflictException("Marks record already exists for the selected student and subject");
                    });
            Student student = studentRepository.findById(req.getStudentId())
                    .orElseThrow(() -> new ResourceNotFoundException("Student not found: " + req.getStudentId()));
            Subject subject = subjectRepository.findById(req.getSubjectId())
                    .orElseThrow(() -> new ResourceNotFoundException("Subject not found: " + req.getSubjectId()));
            mark.setStudent(student);
            mark.setSubject(subject);
        }

        Teacher teacher = resolveAuthorizedTeacher(principal, mark.getSubject().getId(), req.getTeacherId());
        mark.setTeacher(teacher);

        var calc = calculationService.calculate(req.getInternalTest1(), req.getInternalTest2());
        applyCalculation(mark, calc);

        Mark saved = markRepository.save(mark);
        return toResponse(markRepository.findByIdWithDetails(saved.getId()).orElse(saved));
    }

    @Transactional
    public void deleteMark(Long id, CustomUserDetails principal) {
        Mark mark = markRepository.findByIdWithDetails(id)
                .orElseThrow(() -> new ResourceNotFoundException("Marks record not found: " + id));

        if (principal.getRole() == Role.TEACHER) {
            Teacher teacher = teacherRepository.findByUserId(principal.getId())
                    .orElseThrow(() -> new ResourceNotFoundException("Teacher profile not found"));
            if (!teacherSubjectRepository.existsByTeacherIdAndSubjectId(teacher.getId(), mark.getSubject().getId())) {
                throw new ForbiddenException("You are not assigned to teach this subject");
            }
        } else if (principal.getRole() != Role.ADMIN) {
            throw new ForbiddenException("Access denied");
        }

        markRepository.delete(mark);
    }

    private Teacher resolveAuthorizedTeacher(CustomUserDetails principal, Long subjectId, Long requestedTeacherId) {
        if (principal.getRole() == Role.TEACHER) {
            Teacher teacher = teacherRepository.findByUserId(principal.getId())
                    .orElseThrow(() -> new ResourceNotFoundException("Teacher profile not found"));
            if (!teacherSubjectRepository.existsByTeacherIdAndSubjectId(teacher.getId(), subjectId)) {
                throw new ForbiddenException("You are not assigned to teach this subject");
            }
            return teacher;
        }

        if (principal.getRole() == Role.ADMIN) {
            if (requestedTeacherId != null) {
                return teacherRepository.findById(requestedTeacherId)
                        .orElseThrow(() -> new ResourceNotFoundException("Teacher not found: " + requestedTeacherId));
            }
            return teacherSubjectRepository.findBySubjectId(subjectId).stream()
                    .findFirst()
                    .map(TeacherSubject::getTeacher)
                    .orElseGet(() -> teacherRepository.findAll().stream().findFirst()
                            .orElseThrow(() -> new BadRequestException("No teacher found in system. Add a teacher and assign this subject first.")));
        }

        throw new ForbiddenException("Only teachers or admins can manage marks");
    }

    private void verifyMarkReadAccess(Mark mark, CustomUserDetails principal) {
        switch (principal.getRole()) {
            case ADMIN -> { }
            case TEACHER -> {
                Teacher teacher = teacherRepository.findByUserId(principal.getId())
                        .orElseThrow(() -> new ForbiddenException("Teacher profile not found"));
                if (!teacherSubjectRepository.existsByTeacherIdAndSubjectId(teacher.getId(), mark.getSubject().getId())) {
                    throw new ForbiddenException("You are not assigned to this subject");
                }
            }
            case STUDENT -> {
                Student student = studentRepository.findByUserId(principal.getId())
                        .orElseThrow(() -> new ForbiddenException("Student profile not found"));
                if (!mark.getStudent().getId().equals(student.getId())) {
                    throw new ForbiddenException("Students can only view their own marks");
                }
            }
            case PARENT -> {
                Parent parent = parentRepository.findByUserId(principal.getId())
                        .orElseThrow(() -> new ForbiddenException("Parent profile not found"));
                if (!mark.getStudent().getId().equals(parent.getStudent().getId())) {
                    throw new ForbiddenException("Parents can only view their linked student's marks");
                }
            }
        }
    }

    private void applyCalculation(Mark mark, MarksCalculationService.CalculationResult calc) {
        mark.setInternalTest1(calc.internalTest1());
        mark.setInternalTest2(calc.internalTest2());
        mark.setTotalMarks(calc.totalMarks());
        mark.setConvertedMarks(calc.convertedMarks());
        mark.setGrade(calc.grade());
        mark.setResult(calc.result());
    }

    public MarksDtos.MarksResponse toResponse(Mark mark) {
        MarksDtos.MarksResponse res = new MarksDtos.MarksResponse();
        res.setId(mark.getId());
        res.setStudentId(mark.getStudent().getId());
        res.setStudentName(mark.getStudent().getStudentName());
        res.setRegistrationNumber(mark.getStudent().getRegistrationNumber());
        res.setClassName(mark.getStudent().getClassName());
        res.setSubjectId(mark.getSubject().getId());
        res.setSubjectCode(mark.getSubject().getSubjectCode());
        res.setSubjectName(mark.getSubject().getSubjectName());
        res.setTeacherId(mark.getTeacher().getId());
        res.setTeacherName(mark.getTeacher().getTeacherName());
        res.setInternalTest1(mark.getInternalTest1());
        res.setInternalTest2(mark.getInternalTest2());
        res.setTotalMarks(mark.getTotalMarks());
        res.setConvertedMarks(mark.getConvertedMarks());
        res.setGrade(mark.getGrade());
        res.setResult(mark.getResult());
        res.setRemarks(calculationService.buildRemarks(
                mark.getInternalTest1(), mark.getInternalTest2(), mark.getTotalMarks()));
        res.setCreatedAt(mark.getCreatedAt());
        res.setUpdatedAt(mark.getUpdatedAt());
        return res;
    }
}
