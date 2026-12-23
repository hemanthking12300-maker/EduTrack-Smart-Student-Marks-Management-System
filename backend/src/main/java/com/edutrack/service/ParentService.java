package com.edutrack.service;

import com.edutrack.dto.ParentDtos;
import com.edutrack.exception.BadRequestException;
import com.edutrack.exception.ConflictException;
import com.edutrack.exception.ResourceNotFoundException;
import com.edutrack.model.Parent;
import com.edutrack.model.Role;
import com.edutrack.model.Student;
import com.edutrack.model.User;
import com.edutrack.repository.ParentRepository;
import com.edutrack.repository.StudentRepository;
import com.edutrack.repository.UserRepository;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class ParentService {

    private final ParentRepository parentRepository;
    private final StudentRepository studentRepository;
    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    public ParentService(ParentRepository parentRepository,
                         StudentRepository studentRepository,
                         UserRepository userRepository,
                         PasswordEncoder passwordEncoder) {
        this.parentRepository = parentRepository;
        this.studentRepository = studentRepository;
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
    }

    public List<ParentDtos.ParentResponse> getAllParents() {
        return parentRepository.findAllWithDetails().stream()
                .map(this::toResponse)
                .toList();
    }

    @Transactional
    public ParentDtos.ParentResponse createParent(ParentDtos.ParentRequest req) {
        Student student = studentRepository.findById(req.getStudentId())
                .orElseThrow(() -> new ResourceNotFoundException("Linked student not found: " + req.getStudentId()));

        String email = req.getEmail().trim().toLowerCase();
        String username = (req.getUsername() != null && !req.getUsername().isBlank())
                ? req.getUsername().trim()
                : "parent_" + student.getRegistrationNumber().toLowerCase();

        if (userRepository.existsByEmailIgnoreCase(email)) {
            throw new ConflictException("Email already exists: " + email);
        }
        if (userRepository.existsByUsernameIgnoreCase(username)) {
            throw new ConflictException("Username already exists: " + username);
        }

        String rawPassword = (req.getPassword() != null && !req.getPassword().isBlank())
                ? req.getPassword()
                : "Parent@123";
        if (rawPassword.length() < 6) {
            throw new BadRequestException("Password must be at least 6 characters");
        }

        User user = new User(username, passwordEncoder.encode(rawPassword), Role.PARENT, email);
        user = userRepository.save(user);

        Parent parent = new Parent(user, req.getParentName().trim(), student);
        return toResponse(parentRepository.save(parent));
    }

    @Transactional
    public ParentDtos.ParentResponse updateParent(Long id, ParentDtos.ParentRequest req) {
        Parent parent = parentRepository.findByIdWithDetails(id)
                .orElseThrow(() -> new ResourceNotFoundException("Parent record not found: " + id));
        Student student = studentRepository.findById(req.getStudentId())
                .orElseThrow(() -> new ResourceNotFoundException("Linked student not found: " + req.getStudentId()));

        String email = req.getEmail().trim().toLowerCase();
        User user = parent.getUser();
        userRepository.findByEmailIgnoreCase(email)
                .filter(existing -> !existing.getId().equals(user.getId()))
                .ifPresent(existing -> {
                    throw new ConflictException("Email already exists: " + email);
                });

        user.setEmail(email);
        if (req.getPassword() != null && !req.getPassword().isBlank()) {
            user.setPassword(passwordEncoder.encode(req.getPassword()));
        }
        userRepository.save(user);

        parent.setParentName(req.getParentName().trim());
        parent.setStudent(student);
        return toResponse(parentRepository.save(parent));
    }

    @Transactional
    public void deleteParent(Long id) {
        Parent parent = parentRepository.findByIdWithDetails(id)
                .orElseThrow(() -> new ResourceNotFoundException("Parent record not found: " + id));
        User linkedUser = parent.getUser();
        parentRepository.delete(parent);
        userRepository.delete(linkedUser);
    }

    private ParentDtos.ParentResponse toResponse(Parent parent) {
        ParentDtos.ParentResponse res = new ParentDtos.ParentResponse();
        res.setId(parent.getId());
        res.setUserId(parent.getUser().getId());
        res.setUsername(parent.getUser().getUsername());
        res.setParentName(parent.getParentName());
        res.setEmail(parent.getUser().getEmail());
        res.setStudentId(parent.getStudent().getId());
        res.setStudentName(parent.getStudent().getStudentName());
        res.setRegistrationNumber(parent.getStudent().getRegistrationNumber());
        res.setClassName(parent.getStudent().getClassName());
        res.setActive(parent.getUser().isActive());
        return res;
    }
}
