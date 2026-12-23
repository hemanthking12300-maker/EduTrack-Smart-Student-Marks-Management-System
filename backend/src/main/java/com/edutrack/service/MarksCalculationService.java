package com.edutrack.service;

import com.edutrack.exception.BadRequestException;
import com.edutrack.model.GradeRule;
import com.edutrack.model.ResultStatus;
import com.edutrack.repository.GradeRuleRepository;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.util.List;

@Service
public class MarksCalculationService {

    public static final BigDecimal ZERO = new BigDecimal("0.00");
    public static final BigDecimal MAX_INTERNAL = new BigDecimal("50.00");
    public static final BigDecimal MIN_INDIVIDUAL_PASS = new BigDecimal("30.00");
    public static final BigDecimal MIN_COMBINED_PASS = new BigDecimal("60.00");
    public static final BigDecimal HUNDRED = new BigDecimal("100.00");
    public static final BigDecimal FORTY = new BigDecimal("40.00");

    private final GradeRuleRepository gradeRuleRepository;

    public MarksCalculationService(GradeRuleRepository gradeRuleRepository) {
        this.gradeRuleRepository = gradeRuleRepository;
    }

    public record CalculationResult(
            BigDecimal internalTest1,
            BigDecimal internalTest2,
            BigDecimal totalMarks,
            BigDecimal convertedMarks,
            String grade,
            ResultStatus result,
            String remarks
    ) {}

    public CalculationResult calculate(BigDecimal rawIt1, BigDecimal rawIt2) {
        List<GradeRule> rules = gradeRuleRepository.findAllByOrderByMinimumMarkDesc();
        return calculateWithRules(rawIt1, rawIt2, rules);
    }

    public CalculationResult calculateWithRules(BigDecimal rawIt1, BigDecimal rawIt2, List<GradeRule> rules) {
        if (rawIt1 == null || rawIt2 == null) {
            throw new BadRequestException("Both Internal Test 1 and Internal Test 2 marks are required");
        }

        BigDecimal it1 = rawIt1.setScale(2, RoundingMode.HALF_UP);
        BigDecimal it2 = rawIt2.setScale(2, RoundingMode.HALF_UP);

        validateMarkRange(it1, "Internal Test 1");
        validateMarkRange(it2, "Internal Test 2");

        BigDecimal total = it1.add(it2).setScale(2, RoundingMode.HALF_UP);
        BigDecimal converted = total
                .divide(HUNDRED, 6, RoundingMode.HALF_UP)
                .multiply(FORTY)
                .setScale(2, RoundingMode.HALF_UP);

        boolean it1Pass = it1.compareTo(MIN_INDIVIDUAL_PASS) >= 0;
        boolean it2Pass = it2.compareTo(MIN_INDIVIDUAL_PASS) >= 0;
        boolean combinedPass = total.compareTo(MIN_COMBINED_PASS) >= 0;

        ResultStatus status = (it1Pass && it2Pass && combinedPass) ? ResultStatus.PASS : ResultStatus.FAIL;
        String remarks = buildRemarks(it1Pass, it2Pass, combinedPass);
        String grade = resolveGrade(converted, status, rules);

        return new CalculationResult(it1, it2, total, converted, grade, status, remarks);
    }

    public String buildRemarks(BigDecimal it1, BigDecimal it2, BigDecimal total) {
        return buildRemarks(
                it1.compareTo(MIN_INDIVIDUAL_PASS) >= 0,
                it2.compareTo(MIN_INDIVIDUAL_PASS) >= 0,
                total.compareTo(MIN_COMBINED_PASS) >= 0
        );
    }

    private String buildRemarks(boolean it1Pass, boolean it2Pass, boolean combinedPass) {
        if (it1Pass && it2Pass && combinedPass) {
            return "Passed all criteria";
        }
        if (!it1Pass && !it2Pass) {
            return "IT1 and IT2 below individual passing mark (30/50)";
        }
        if (!it1Pass) {
            return "IT1 below individual passing mark (30/50)";
        }
        if (!it2Pass) {
            return "IT2 below individual passing mark (30/50)";
        }
        return "Combined total below passing mark (60/100)";
    }

    private String resolveGrade(BigDecimal converted, ResultStatus status, List<GradeRule> rules) {
        if (status == ResultStatus.FAIL) {
            return "F";
        }
        if (rules != null) {
            for (GradeRule rule : rules) {
                if (converted.compareTo(rule.getMinimumMark()) >= 0) {
                    return rule.getGrade();
                }
            }
        }
        // Fallback default grading if no rules exist
        if (converted.compareTo(new BigDecimal("36.00")) >= 0) return "O";
        if (converted.compareTo(new BigDecimal("32.00")) >= 0) return "A+";
        if (converted.compareTo(new BigDecimal("28.00")) >= 0) return "A";
        if (converted.compareTo(new BigDecimal("24.00")) >= 0) return "B+";
        return "F";
    }

    private void validateMarkRange(BigDecimal mark, String label) {
        if (mark.compareTo(ZERO) < 0 || mark.compareTo(MAX_INTERNAL) > 0) {
            throw new BadRequestException(label + " marks must be between 0 and 50");
        }
    }
}
