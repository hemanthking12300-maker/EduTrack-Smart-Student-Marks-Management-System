package com.edutrack.service;

import com.edutrack.dto.AuthDtos;
import com.edutrack.exception.BadRequestException;
import com.edutrack.exception.ConflictException;
import com.edutrack.exception.ForbiddenException;
import com.edutrack.model.*;
import com.edutrack.repository.ParentRepository;
import com.edutrack.repository.StudentRepository;
import com.edutrack.repository.TeacherRepository;
import com.edutrack.repository.UserRepository;
import com.edutrack.security.CustomUserDetails;
import com.edutrack.security.JwtService;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class AuthService {

    private final AuthenticationManager authenticationManager;
    private final UserRepository userRepository;
    private final StudentRepository studentRepository;
    private final TeacherRepository teacherRepository;
    private final ParentRepository parentRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;

    public AuthService(AuthenticationManager authenticationManager,
                       UserRepository userRepository,
                       StudentRepository studentRepository,
                       TeacherRepository teacherRepository,
                       ParentRepository parentRepository,
                       PasswordEncoder passwordEncoder,
                       JwtService jwtService) {
        this.authenticationManager = authenticationManager;
        this.userRepository = userRepository;
        this.studentRepository = studentRepository;
        this.teacherRepository = teacherRepository;
        this.parentRepository = parentRepository;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
    }

    public AuthDtos.AuthResponse login(AuthDtos.LoginRequest request) {
        Authentication authentication = authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(request.getUsername().trim(), request.getPassword())
        );
        CustomUserDetails principal = (CustomUserDetails) authentication.getPrincipal();

        if (request.getExpectedRole() != null && principal.getRole() != request.getExpectedRole()) {
            throw new ForbiddenException("Account belongs to role " + principal.getRole()
                    + ", not " + request.getExpectedRole() + ". Please select the matching login portal.");
        }

        String token = jwtService.generateToken(principal);
        return buildAuthResponse(token, principal);
    }

    @Transactional
    public AuthDtos.AuthResponse registerStudent(AuthDtos.RegisterRequest request) {
        String username = request.getUsername().trim();
        String email = request.getEmail().trim().toLowerCase();
        String regNo = request.getRegistrationNumber().trim().toUpperCase();

        if (userRepository.existsByUsernameIgnoreCase(username)) {
            throw new ConflictException("Username already exists: " + username);
        }
        if (userRepository.existsByEmailIgnoreCase(email) || studentRepository.existsByEmailIgnoreCase(email)) {
            throw new ConflictException("Email already registered: " + email);
        }
        if (studentRepository.existsByRegistrationNumberIgnoreCase(regNo)) {
            throw new ConflictException("Registration number already exists: " + regNo);
        }

        User user = new User(username, passwordEncoder.encode(request.getPassword()), Role.STUDENT, email);
        user = userRepository.save(user);

        Student student = new Student(user, request.getFullName().trim(), regNo, request.getClassName().trim(), email);
        student = studentRepository.save(student);

        CustomUserDetails principal = new CustomUserDetails(user);
        String token = jwtService.generateToken(principal);
        return new AuthDtos.AuthResponse(
                token, user.getId(), user.getUsername(), user.getEmail(),
                Role.STUDENT, student.getStudentName(), student.getId(), student.getId()
        );
    }

    @Transactional
    public void changePassword(Long userId, AuthDtos.ChangePasswordRequest request) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new BadRequestException("User account not found"));

        if (!passwordEncoder.matches(request.getCurrentPassword(), user.getPassword())) {
            throw new BadRequestException("Current password is incorrect");
        }
        if (request.getCurrentPassword().equals(request.getNewPassword())) {
            throw new BadRequestException("New password must be different from current password");
        }

        user.setPassword(passwordEncoder.encode(request.getNewPassword()));
        userRepository.save(user);
    }

    private AuthDtos.AuthResponse buildAuthResponse(String token, CustomUserDetails principal) {
        String displayName = principal.getUsername();
        Long profileId = null;
        Long linkedStudentId = null;

        switch (principal.getRole()) {
            case STUDENT -> {
                Student s = studentRepository.findByUserId(principal.getId()).orElse(null);
                if (s != null) {
                    displayName = s.getStudentName();
                    profileId = s.getId();
                    linkedStudentId = s.getId();
                }
            }
            case TEACHER -> {
                Teacher t = teacherRepository.findByUserId(principal.getId()).orElse(null);
                if (t != null) {
                    displayName = t.getTeacherName();
                    profileId = t.getId();
                }
            }
            case PARENT -> {
                Parent p = parentRepository.findByUserId(principal.getId()).orElse(null);
                if (p != null) {
                    displayName = p.getParentName();
                    profileId = p.getId();
                    linkedStudentId = p.getStudent().getId();
                }
            }
            case ADMIN -> displayName = "Administrator";
        }

        return new AuthDtos.AuthResponse(
                token, principal.getId(), principal.getUsername(), principal.getEmail(),
                principal.getRole(), displayName, profileId, linkedStudentId
        );
    }
}
