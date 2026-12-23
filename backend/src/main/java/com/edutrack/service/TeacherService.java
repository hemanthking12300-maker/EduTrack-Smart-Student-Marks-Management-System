package com.edutrack.service;

import com.edutrack.dto.SubjectDtos;
import com.edutrack.dto.TeacherDtos;
import com.edutrack.exception.BadRequestException;
import com.edutrack.exception.ConflictException;
import com.edutrack.exception.ResourceNotFoundException;
import com.edutrack.model.*;
import com.edutrack.repository.*;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class TeacherService {

    private final TeacherRepository teacherRepository;
    private final UserRepository userRepository;
    private final SubjectRepository subjectRepository;
    private final TeacherSubjectRepository teacherSubjectRepository;
    private final PasswordEncoder passwordEncoder;

    public TeacherService(TeacherRepository teacherRepository,
                          UserRepository userRepository,
                          SubjectRepository subjectRepository,
                          TeacherSubjectRepository teacherSubjectRepository,
                          PasswordEncoder passwordEncoder) {
        this.teacherRepository = teacherRepository;
        this.userRepository = userRepository;
        this.subjectRepository = subjectRepository;
        this.teacherSubjectRepository = teacherSubjectRepository;
        this.passwordEncoder = passwordEncoder;
    }

    public List<TeacherDtos.TeacherResponse> getAllTeachers() {
        return teacherRepository.findAllWithUser().stream()
                .map(this::toResponse)
                .toList();
    }

    public TeacherDtos.TeacherResponse getTeacherById(Long id) {
        Teacher teacher = teacherRepository.findByIdWithUser(id)
                .orElseThrow(() -> new ResourceNotFoundException("Teacher not found: " + id));
        return toResponse(teacher);
    }

    public TeacherDtos.TeacherResponse getTeacherByUserId(Long userId) {
        Teacher teacher = teacherRepository.findByUserId(userId)
                .orElseThrow(() -> new ResourceNotFoundException("Teacher profile not found"));
        return toResponse(teacher);
    }

    @Transactional
    public TeacherDtos.TeacherResponse createTeacher(TeacherDtos.TeacherRequest req) {
        String email = req.getEmail().trim().toLowerCase();
        String username = (req.getUsername() != null && !req.getUsername().isBlank())
                ? req.getUsername().trim()
                : email.split("@")[0];

        if (teacherRepository.existsByEmailIgnoreCase(email) || userRepository.existsByEmailIgnoreCase(email)) {
            throw new ConflictException("Email already exists: " + email);
        }
        if (userRepository.existsByUsernameIgnoreCase(username)) {
            throw new ConflictException("Username already exists: " + username);
        }

        String rawPassword = (req.getPassword() != null && !req.getPassword().isBlank())
                ? req.getPassword()
                : "Teacher@123";
        if (rawPassword.length() < 6) {
            throw new BadRequestException("Password must be at least 6 characters");
        }

        User user = new User(username, passwordEncoder.encode(rawPassword), Role.TEACHER, email);
        user = userRepository.save(user);

        Teacher teacher = new Teacher(user, req.getTeacherName().trim(), email,
                req.getDepartment() != null ? req.getDepartment().trim() : null);
        teacher = teacherRepository.save(teacher);

        if (req.getSubjectIds() != null && !req.getSubjectIds().isEmpty()) {
            syncAssignedSubjects(teacher, req.getSubjectIds());
        }

        return toResponse(teacher);
    }

    @Transactional
    public TeacherDtos.TeacherResponse updateTeacher(Long id, TeacherDtos.TeacherRequest req) {
        Teacher teacher = teacherRepository.findByIdWithUser(id)
                .orElseThrow(() -> new ResourceNotFoundException("Teacher not found: " + id));

        final Long currentUserId = teacher.getUser().getId();
        String email = req.getEmail().trim().toLowerCase();
        userRepository.findByEmailIgnoreCase(email)
                .filter(existing -> !existing.getId().equals(currentUserId))
                .ifPresent(existing -> {
                    throw new ConflictException("Email already exists: " + email);
                });

        User user = teacher.getUser();
        if (req.getUsername() != null && !req.getUsername().isBlank()) {
            String newUsername = req.getUsername().trim();
            userRepository.findByUsernameIgnoreCase(newUsername)
                    .filter(existing -> !existing.getId().equals(user.getId()))
                    .ifPresent(existing -> {
                        throw new ConflictException("Username already exists: " + newUsername);
                    });
            user.setUsername(newUsername);
        }
        if (req.getPassword() != null && !req.getPassword().isBlank()) {
            user.setPassword(passwordEncoder.encode(req.getPassword()));
        }
        user.setEmail(email);
        userRepository.save(user);

        teacher.setTeacherName(req.getTeacherName().trim());
        teacher.setEmail(email);
        teacher.setDepartment(req.getDepartment() != null ? req.getDepartment().trim() : null);
        teacher = teacherRepository.save(teacher);

        if (req.getSubjectIds() != null) {
            syncAssignedSubjects(teacher, req.getSubjectIds());
        }

        return toResponse(teacher);
    }

    @Transactional
    public TeacherDtos.TeacherResponse assignSubjects(Long teacherId, List<Long> subjectIds) {
        Teacher teacher = teacherRepository.findByIdWithUser(teacherId)
                .orElseThrow(() -> new ResourceNotFoundException("Teacher not found: " + teacherId));
        syncAssignedSubjects(teacher, subjectIds != null ? subjectIds : List.of());
        return toResponse(teacher);
    }

    @Transactional
    public void deleteTeacher(Long id) {
        Teacher teacher = teacherRepository.findByIdWithUser(id)
                .orElseThrow(() -> new ResourceNotFoundException("Teacher not found: " + id));
        teacherSubjectRepository.deleteByTeacherId(id);
        User linkedUser = teacher.getUser();
        try {
            teacherRepository.delete(teacher);
            teacherRepository.flush();
            userRepository.delete(linkedUser);
        } catch (Exception ex) {
            throw new ConflictException("Cannot delete teacher because marks records reference this teacher. Reassign or remove marks first.");
        }
    }

    private void syncAssignedSubjects(Teacher teacher, List<Long> subjectIds) {
        teacherSubjectRepository.deleteByTeacherId(teacher.getId());
        teacherSubjectRepository.flush();
        for (Long subjectId : subjectIds.stream().distinct().toList()) {
            Subject subject = subjectRepository.findById(subjectId)
                    .orElseThrow(() -> new ResourceNotFoundException("Subject not found: " + subjectId));
            teacherSubjectRepository.save(new TeacherSubject(teacher, subject));
        }
    }

    public TeacherDtos.TeacherResponse toResponse(Teacher teacher) {
        TeacherDtos.TeacherResponse res = new TeacherDtos.TeacherResponse();
        res.setId(teacher.getId());
        res.setUserId(teacher.getUser().getId());
        res.setUsername(teacher.getUser().getUsername());
        res.setTeacherName(teacher.getTeacherName());
        res.setEmail(teacher.getEmail());
        res.setDepartment(teacher.getDepartment());
        res.setActive(teacher.getUser().isActive());

        List<SubjectDtos.SubjectResponse> subjects = teacherSubjectRepository.findByTeacherId(teacher.getId())
                .stream()
                .map(ts -> new SubjectDtos.SubjectResponse(
                        ts.getSubject().getId(),
                        ts.getSubject().getSubjectCode(),
                        ts.getSubject().getSubjectName()))
                .toList();
        res.setAssignedSubjects(subjects);
        return res;
    }
}
