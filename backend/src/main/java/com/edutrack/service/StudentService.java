package com.edutrack.service;

import com.edutrack.dto.StudentDtos;
import com.edutrack.exception.BadRequestException;
import com.edutrack.exception.ConflictException;
import com.edutrack.exception.ForbiddenException;
import com.edutrack.exception.ResourceNotFoundException;
import com.edutrack.model.Parent;
import com.edutrack.model.Role;
import com.edutrack.model.Student;
import com.edutrack.model.User;
import com.edutrack.repository.MarkRepository;
import com.edutrack.repository.ParentRepository;
import com.edutrack.repository.StudentRepository;
import com.edutrack.repository.UserRepository;
import com.edutrack.security.CustomUserDetails;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class StudentService {

    private final StudentRepository studentRepository;
    private final UserRepository userRepository;
    private final ParentRepository parentRepository;
    private final MarkRepository markRepository;
    private final PasswordEncoder passwordEncoder;

    public StudentService(StudentRepository studentRepository,
                          UserRepository userRepository,
                          ParentRepository parentRepository,
                          MarkRepository markRepository,
                          PasswordEncoder passwordEncoder) {
        this.studentRepository = studentRepository;
        this.userRepository = userRepository;
        this.parentRepository = parentRepository;
        this.markRepository = markRepository;
        this.passwordEncoder = passwordEncoder;
    }

    public List<StudentDtos.StudentResponse> getAllStudents(String query) {
        List<Student> students = (query != null && !query.isBlank())
                ? studentRepository.searchByNameOrRegistration(query.trim())
                : studentRepository.findAllWithUser();
        return students.stream().map(this::toResponse).toList();
    }

    public StudentDtos.StudentResponse getStudentById(Long id, CustomUserDetails principal) {
        Student student = studentRepository.findByIdWithUser(id)
                .orElseThrow(() -> new ResourceNotFoundException("Student not found: " + id));
        verifyStudentReadAccess(id, principal);
        return toResponse(student);
    }

    public StudentDtos.StudentResponse getMyStudentProfile(CustomUserDetails principal) {
        if (principal.getRole() == Role.STUDENT) {
            Student s = studentRepository.findByUserId(principal.getId())
                    .orElseThrow(() -> new ResourceNotFoundException("Student profile not found"));
            return toResponse(s);
        }
        if (principal.getRole() == Role.PARENT) {
            Parent p = parentRepository.findByUserId(principal.getId())
                    .orElseThrow(() -> new ResourceNotFoundException("Parent profile not found"));
            Student s = studentRepository.findByIdWithUser(p.getStudent().getId())
                    .orElseThrow(() -> new ResourceNotFoundException("Linked student not found"));
            return toResponse(s);
        }
        throw new ForbiddenException("Only students and parents have a student profile");
    }

    public void verifyStudentReadAccess(Long targetStudentId, CustomUserDetails principal) {
        if (principal.getRole() == Role.ADMIN || principal.getRole() == Role.TEACHER) {
            return;
        }
        if (principal.getRole() == Role.STUDENT) {
            Student own = studentRepository.findByUserId(principal.getId())
                    .orElseThrow(() -> new ForbiddenException("Student profile not found"));
            if (!own.getId().equals(targetStudentId)) {
                throw new ForbiddenException("Students can only access their own records");
            }
            return;
        }
        if (principal.getRole() == Role.PARENT) {
            Parent parent = parentRepository.findByUserId(principal.getId())
                    .orElseThrow(() -> new ForbiddenException("Parent profile not found"));
            if (!parent.getStudent().getId().equals(targetStudentId)) {
                throw new ForbiddenException("Parents can only access their linked student's records");
            }
            return;
        }
        throw new ForbiddenException("Access denied");
    }

    @Transactional
    public StudentDtos.StudentResponse createStudent(StudentDtos.StudentRequest req) {
        String regNo = req.getRegistrationNumber().trim().toUpperCase();
        String email = req.getEmail().trim().toLowerCase();
        String username = (req.getUsername() != null && !req.getUsername().isBlank())
                ? req.getUsername().trim()
                : regNo.toLowerCase();

        if (studentRepository.existsByRegistrationNumberIgnoreCase(regNo)) {
            throw new ConflictException("Registration number already exists: " + regNo);
        }
        if (studentRepository.existsByEmailIgnoreCase(email) || userRepository.existsByEmailIgnoreCase(email)) {
            throw new ConflictException("Email already exists: " + email);
        }
        if (userRepository.existsByUsernameIgnoreCase(username)) {
            throw new ConflictException("Username already exists: " + username);
        }

        String rawPassword = (req.getPassword() != null && !req.getPassword().isBlank())
                ? req.getPassword()
                : regNo; // Default initial password = registration number when created by admin without explicit password
        if (rawPassword.length() < 6) {
            throw new BadRequestException("Password must be at least 6 characters");
        }

        User user = new User(username, passwordEncoder.encode(rawPassword), Role.STUDENT, email);
        user = userRepository.save(user);

        Student student = new Student(user, req.getStudentName().trim(), regNo, req.getClassName().trim(), email);
        return toResponse(studentRepository.save(student));
    }

    @Transactional
    public StudentDtos.StudentResponse updateStudent(Long id, StudentDtos.StudentRequest req) {
        Student student = studentRepository.findByIdWithUser(id)
                .orElseThrow(() -> new ResourceNotFoundException("Student not found: " + id));

        String regNo = req.getRegistrationNumber().trim().toUpperCase();
        String email = req.getEmail().trim().toLowerCase();

        studentRepository.findByRegistrationNumberIgnoreCase(regNo)
                .filter(existing -> !existing.getId().equals(id))
                .ifPresent(existing -> {
                    throw new ConflictException("Registration number already exists: " + regNo);
                });

        userRepository.findByEmailIgnoreCase(email)
                .filter(existing -> !existing.getId().equals(student.getUser().getId()))
                .ifPresent(existing -> {
                    throw new ConflictException("Email already exists: " + email);
                });

        User user = student.getUser();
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

        student.setStudentName(req.getStudentName().trim());
        student.setRegistrationNumber(regNo);
        student.setClassName(req.getClassName().trim());
        student.setEmail(email);

        return toResponse(studentRepository.save(student));
    }

    @Transactional
    public void deleteStudent(Long id) {
        Student student = studentRepository.findByIdWithUser(id)
                .orElseThrow(() -> new ResourceNotFoundException("Student not found: " + id));
        markRepository.deleteByStudentId(id);
        User linkedUser = student.getUser();
        studentRepository.delete(student);
        userRepository.delete(linkedUser);
    }

    public StudentDtos.StudentResponse toResponse(Student student) {
        StudentDtos.StudentResponse res = new StudentDtos.StudentResponse();
        res.setId(student.getId());
        res.setUserId(student.getUser().getId());
        res.setUsername(student.getUser().getUsername());
        res.setStudentName(student.getStudentName());
        res.setRegistrationNumber(student.getRegistrationNumber());
        res.setClassName(student.getClassName());
        res.setEmail(student.getEmail());
        res.setActive(student.getUser().isActive());
        return res;
    }
}
