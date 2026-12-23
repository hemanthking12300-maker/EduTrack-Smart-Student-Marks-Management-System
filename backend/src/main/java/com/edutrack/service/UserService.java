package com.edutrack.service;

import com.edutrack.dto.UserDtos;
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
public class UserService {

    private final UserRepository userRepository;
    private final StudentRepository studentRepository;
    private final TeacherRepository teacherRepository;
    private final ParentRepository parentRepository;
    private final PasswordEncoder passwordEncoder;

    public UserService(UserRepository userRepository,
                       StudentRepository studentRepository,
                       TeacherRepository teacherRepository,
                       ParentRepository parentRepository,
                       PasswordEncoder passwordEncoder) {
        this.userRepository = userRepository;
        this.studentRepository = studentRepository;
        this.teacherRepository = teacherRepository;
        this.parentRepository = parentRepository;
        this.passwordEncoder = passwordEncoder;
    }

    public List<UserDtos.UserResponse> getAllUsers() {
        return userRepository.findAll().stream()
                .map(this::enrichUserResponse)
                .toList();
    }

    public UserDtos.UserResponse getCurrentUserProfile(Long userId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        return enrichUserResponse(user);
    }

    @Transactional
    public UserDtos.UserResponse updateCurrentUserProfile(Long userId, UserDtos.UpdateProfileRequest req) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        String cleanEmail = req.getEmail().trim().toLowerCase();
        userRepository.findByEmailIgnoreCase(cleanEmail)
                .filter(existing -> !existing.getId().equals(userId))
                .ifPresent(existing -> {
                    throw new ConflictException("Email already in use: " + cleanEmail);
                });

        user.setEmail(cleanEmail);
        userRepository.save(user);

        if (user.getRole() == Role.STUDENT) {
            studentRepository.findByUserId(userId).ifPresent(student -> {
                student.setEmail(cleanEmail);
                if (req.getDisplayName() != null && !req.getDisplayName().isBlank()) {
                    student.setStudentName(req.getDisplayName().trim());
                }
                studentRepository.save(student);
            });
        } else if (user.getRole() == Role.TEACHER) {
            teacherRepository.findByUserId(userId).ifPresent(teacher -> {
                teacher.setEmail(cleanEmail);
                if (req.getDisplayName() != null && !req.getDisplayName().isBlank()) {
                    teacher.setTeacherName(req.getDisplayName().trim());
                }
                if (req.getDepartment() != null) {
                    teacher.setDepartment(req.getDepartment().trim());
                }
                teacherRepository.save(teacher);
            });
        } else if (user.getRole() == Role.PARENT) {
            parentRepository.findByUserId(userId).ifPresent(parent -> {
                if (req.getDisplayName() != null && !req.getDisplayName().isBlank()) {
                    parent.setParentName(req.getDisplayName().trim());
                }
                parentRepository.save(parent);
            });
        }

        return enrichUserResponse(user);
    }

    @Transactional
    public UserDtos.UserResponse createAdminUser(UserDtos.CreateUserRequest req) {
        if (req.getRole() != Role.ADMIN) {
            throw new BadRequestException("Use Student, Teacher, or Parent endpoints for non-admin accounts");
        }
        String username = req.getUsername().trim();
        String email = req.getEmail().trim().toLowerCase();
        if (userRepository.existsByUsernameIgnoreCase(username)) {
            throw new ConflictException("Username already exists: " + username);
        }
        if (userRepository.existsByEmailIgnoreCase(email)) {
            throw new ConflictException("Email already exists: " + email);
        }

        User user = new User(username, passwordEncoder.encode(req.getPassword()), Role.ADMIN, email);
        return enrichUserResponse(userRepository.save(user));
    }

    @Transactional
    public UserDtos.UserResponse updateUserStatus(Long targetUserId, Long actingUserId, boolean active) {
        if (targetUserId.equals(actingUserId) && !active) {
            throw new BadRequestException("You cannot deactivate your own admin account");
        }
        User user = userRepository.findById(targetUserId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found: " + targetUserId));
        user.setActive(active);
        return enrichUserResponse(userRepository.save(user));
    }

    @Transactional
    public void deleteUser(Long targetUserId, Long actingUserId) {
        if (targetUserId.equals(actingUserId)) {
            throw new BadRequestException("You cannot delete your own account");
        }
        User user = userRepository.findById(targetUserId)
                .orElseThrow(() -> new ResourceNotFoundException("User not found: " + targetUserId));
        if (user.getRole() != Role.ADMIN) {
            throw new BadRequestException("Delete student, teacher, or parent records from their respective management screens");
        }
        userRepository.delete(user);
    }

    public UserDtos.UserResponse enrichUserResponse(User user) {
        UserDtos.UserResponse res = new UserDtos.UserResponse();
        res.setId(user.getId());
        res.setUsername(user.getUsername());
        res.setEmail(user.getEmail());
        res.setRole(user.getRole());
        res.setActive(user.isActive());
        res.setCreatedAt(user.getCreatedAt());

        switch (user.getRole()) {
            case ADMIN -> res.setDisplayName("Administrator");
            case STUDENT -> studentRepository.findByUserId(user.getId()).ifPresent(s -> {
                res.setDisplayName(s.getStudentName());
                res.setProfileId(s.getId());
                res.setLinkedStudentId(s.getId());
                res.setRegistrationNumber(s.getRegistrationNumber());
                res.setClassName(s.getClassName());
            });
            case TEACHER -> teacherRepository.findByUserId(user.getId()).ifPresent(t -> {
                res.setDisplayName(t.getTeacherName());
                res.setProfileId(t.getId());
                res.setDepartment(t.getDepartment());
            });
            case PARENT -> parentRepository.findByUserId(user.getId()).ifPresent(p -> {
                res.setDisplayName(p.getParentName());
                res.setProfileId(p.getId());
                res.setLinkedStudentId(p.getStudent().getId());
            });
        }
        return res;
    }
}
