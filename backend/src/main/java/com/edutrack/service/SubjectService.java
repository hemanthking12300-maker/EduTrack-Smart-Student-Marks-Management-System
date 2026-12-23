package com.edutrack.service;

import com.edutrack.dto.SubjectDtos;
import com.edutrack.exception.ConflictException;
import com.edutrack.exception.ResourceNotFoundException;
import com.edutrack.model.Role;
import com.edutrack.model.Subject;
import com.edutrack.model.Teacher;
import com.edutrack.model.TeacherSubject;
import com.edutrack.repository.MarkRepository;
import com.edutrack.repository.SubjectRepository;
import com.edutrack.repository.TeacherRepository;
import com.edutrack.repository.TeacherSubjectRepository;
import com.edutrack.security.CustomUserDetails;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
public class SubjectService {

    private final SubjectRepository subjectRepository;
    private final TeacherSubjectRepository teacherSubjectRepository;
    private final TeacherRepository teacherRepository;
    private final MarkRepository markRepository;

    public SubjectService(SubjectRepository subjectRepository,
                          TeacherSubjectRepository teacherSubjectRepository,
                          TeacherRepository teacherRepository,
                          MarkRepository markRepository) {
        this.subjectRepository = subjectRepository;
        this.teacherSubjectRepository = teacherSubjectRepository;
        this.teacherRepository = teacherRepository;
        this.markRepository = markRepository;
    }

    public List<SubjectDtos.SubjectResponse> getAllSubjects(CustomUserDetails principal, boolean assignedOnly) {
        List<TeacherSubject> allAssignments = teacherSubjectRepository.findAllWithDetails();
        Map<Long, TeacherSubject> assignmentBySubject = allAssignments.stream()
                .collect(Collectors.toMap(ts -> ts.getSubject().getId(), ts -> ts, (a, b) -> a));

        if (assignedOnly && principal.getRole() == Role.TEACHER) {
            Teacher teacher = teacherRepository.findByUserId(principal.getId())
                    .orElseThrow(() -> new ResourceNotFoundException("Teacher profile not found"));
            return teacherSubjectRepository.findByTeacherId(teacher.getId()).stream()
                    .map(ts -> toResponse(ts.getSubject(), ts))
                    .toList();
        }

        return subjectRepository.findAll().stream()
                .map(s -> toResponse(s, assignmentBySubject.get(s.getId())))
                .toList();
    }

    public SubjectDtos.SubjectResponse getSubjectById(Long id) {
        Subject subject = subjectRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Subject not found: " + id));
        TeacherSubject ts = teacherSubjectRepository.findBySubjectId(id).stream().findFirst().orElse(null);
        return toResponse(subject, ts);
    }

    @Transactional
    public SubjectDtos.SubjectResponse createSubject(SubjectDtos.SubjectRequest req) {
        String code = req.getSubjectCode().trim().toUpperCase();
        String name = req.getSubjectName().trim();

        if (subjectRepository.existsBySubjectCodeIgnoreCase(code)) {
            throw new ConflictException("Subject code already exists: " + code);
        }

        Subject saved = subjectRepository.save(new Subject(code, name));
        return toResponse(saved, null);
    }

    @Transactional
    public SubjectDtos.SubjectResponse updateSubject(Long id, SubjectDtos.SubjectRequest req) {
        Subject subject = subjectRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Subject not found: " + id));

        String code = req.getSubjectCode().trim().toUpperCase();
        subjectRepository.findBySubjectCodeIgnoreCase(code)
                .filter(existing -> !existing.getId().equals(id))
                .ifPresent(existing -> {
                    throw new ConflictException("Subject code already exists: " + code);
                });

        subject.setSubjectCode(code);
        subject.setSubjectName(req.getSubjectName().trim());
        Subject saved = subjectRepository.save(subject);
        TeacherSubject ts = teacherSubjectRepository.findBySubjectId(id).stream().findFirst().orElse(null);
        return toResponse(saved, ts);
    }

    @Transactional
    public void deleteSubject(Long id) {
        Subject subject = subjectRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Subject not found: " + id));
        markRepository.deleteBySubjectId(id);
        teacherSubjectRepository.deleteBySubjectId(id);
        subjectRepository.delete(subject);
    }

    private SubjectDtos.SubjectResponse toResponse(Subject subject, TeacherSubject ts) {
        SubjectDtos.SubjectResponse res = new SubjectDtos.SubjectResponse(
                subject.getId(), subject.getSubjectCode(), subject.getSubjectName());
        if (ts != null) {
            res.setAssignedTeacherId(ts.getTeacher().getId());
            res.setAssignedTeacherName(ts.getTeacher().getTeacherName());
        }
        return res;
    }
}
