package com.edutrack.service;

import com.edutrack.dto.GradeRuleDto;
import com.edutrack.exception.ConflictException;
import com.edutrack.exception.ResourceNotFoundException;
import com.edutrack.model.GradeRule;
import com.edutrack.model.Mark;
import com.edutrack.repository.GradeRuleRepository;
import com.edutrack.repository.MarkRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.RoundingMode;
import java.util.List;

@Service
public class GradeRuleService {

    private final GradeRuleRepository gradeRuleRepository;
    private final MarkRepository markRepository;
    private final MarksCalculationService calculationService;

    public GradeRuleService(GradeRuleRepository gradeRuleRepository,
                            MarkRepository markRepository,
                            MarksCalculationService calculationService) {
        this.gradeRuleRepository = gradeRuleRepository;
        this.markRepository = markRepository;
        this.calculationService = calculationService;
    }

    public List<GradeRuleDto> getAllRules() {
        return gradeRuleRepository.findAllByOrderByMinimumMarkDesc().stream()
                .map(this::toDto)
                .toList();
    }

    @Transactional
    public GradeRuleDto createRule(GradeRuleDto dto) {
        String grade = dto.getGrade().trim().toUpperCase();
        var minMark = dto.getMinimumMark().setScale(2, RoundingMode.HALF_UP);

        if (gradeRuleRepository.existsByGradeIgnoreCase(grade)) {
            throw new ConflictException("Grade '" + grade + "' already exists");
        }
        if (gradeRuleRepository.existsByMinimumMark(minMark)) {
            throw new ConflictException("A grade rule with minimum mark " + minMark + " already exists");
        }

        GradeRule saved = gradeRuleRepository.save(new GradeRule(minMark, grade, dto.getDescription().trim()));
        recalculateExistingMarks();
        return toDto(saved);
    }

    @Transactional
    public GradeRuleDto updateRule(Long id, GradeRuleDto dto) {
        GradeRule rule = gradeRuleRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Grade rule not found: " + id));

        String grade = dto.getGrade().trim().toUpperCase();
        var minMark = dto.getMinimumMark().setScale(2, RoundingMode.HALF_UP);

        gradeRuleRepository.findByGradeIgnoreCase(grade)
                .filter(existing -> !existing.getId().equals(id))
                .ifPresent(existing -> {
                    throw new ConflictException("Grade '" + grade + "' already exists");
                });

        if (rule.getMinimumMark().compareTo(minMark) != 0 && gradeRuleRepository.existsByMinimumMark(minMark)) {
            throw new ConflictException("A grade rule with minimum mark " + minMark + " already exists");
        }

        rule.setGrade(grade);
        rule.setMinimumMark(minMark);
        rule.setDescription(dto.getDescription().trim());

        GradeRule saved = gradeRuleRepository.save(rule);
        recalculateExistingMarks();
        return toDto(saved);
    }

    @Transactional
    public void deleteRule(Long id) {
        GradeRule rule = gradeRuleRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Grade rule not found: " + id));
        gradeRuleRepository.delete(rule);
        recalculateExistingMarks();
    }

    private void recalculateExistingMarks() {
        List<GradeRule> rules = gradeRuleRepository.findAllByOrderByMinimumMarkDesc();
        List<Mark> allMarks = markRepository.findAll();
        for (Mark mark : allMarks) {
            var calc = calculationService.calculateWithRules(mark.getInternalTest1(), mark.getInternalTest2(), rules);
            mark.setTotalMarks(calc.totalMarks());
            mark.setConvertedMarks(calc.convertedMarks());
            mark.setGrade(calc.grade());
            mark.setResult(calc.result());
        }
        markRepository.saveAll(allMarks);
    }

    private GradeRuleDto toDto(GradeRule rule) {
        GradeRuleDto dto = new GradeRuleDto();
        dto.setId(rule.getId());
        dto.setMinimumMark(rule.getMinimumMark());
        dto.setGrade(rule.getGrade());
        dto.setDescription(rule.getDescription());
        return dto;
    }
}
