package com.edutrack;

import com.edutrack.exception.BadRequestException;
import com.edutrack.model.GradeRule;
import com.edutrack.model.ResultStatus;
import com.edutrack.repository.GradeRuleRepository;
import com.edutrack.service.MarksCalculationService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.math.BigDecimal;
import java.util.List;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class MarksCalculationServiceTest {

    @Mock
    private GradeRuleRepository gradeRuleRepository;

    private MarksCalculationService service;

    @BeforeEach
    void setUp() {
        service = new MarksCalculationService(gradeRuleRepository);
        when(gradeRuleRepository.findAllByOrderByMinimumMarkDesc()).thenReturn(List.of(
                new GradeRule(new BigDecimal("36.00"), "O", "Outstanding"),
                new GradeRule(new BigDecimal("32.00"), "A+", "Excellent"),
                new GradeRule(new BigDecimal("28.00"), "A", "Very Good"),
                new GradeRule(new BigDecimal("24.00"), "B+", "Good"),
                new GradeRule(new BigDecimal("0.00"), "F", "Fail")
        ));
    }

    @Test
    void testPromptCase1_40And35_Pass() {
        var res = service.calculate(new BigDecimal("40"), new BigDecimal("35"));
        assertEquals(new BigDecimal("75.00"), res.totalMarks());
        assertEquals(new BigDecimal("30.00"), res.convertedMarks());
        assertEquals("A", res.grade());
        assertEquals(ResultStatus.PASS, res.result());
    }

    @Test
    void testPromptCase2_25And40_FailDueToIndividualMark() {
        var res = service.calculate(new BigDecimal("25"), new BigDecimal("40"));
        assertEquals(new BigDecimal("65.00"), res.totalMarks());
        assertEquals(new BigDecimal("26.00"), res.convertedMarks());
        assertEquals("F", res.grade());
        assertEquals(ResultStatus.FAIL, res.result());
    }

    @Test
    void testPromptCase3_30And30_BoundaryPass() {
        var res = service.calculate(new BigDecimal("30"), new BigDecimal("30"));
        assertEquals(new BigDecimal("60.00"), res.totalMarks());
        assertEquals(new BigDecimal("24.00"), res.convertedMarks());
        assertEquals("B+", res.grade());
        assertEquals(ResultStatus.PASS, res.result());
    }

    @Test
    void testPromptCase4_20And25_Fail() {
        var res = service.calculate(new BigDecimal("20"), new BigDecimal("25"));
        assertEquals(new BigDecimal("45.00"), res.totalMarks());
        assertEquals(new BigDecimal("18.00"), res.convertedMarks());
        assertEquals("F", res.grade());
        assertEquals(ResultStatus.FAIL, res.result());
    }

    @Test
    void testDecimalPrecisionConversion() {
        var res = service.calculate(new BigDecimal("33.50"), new BigDecimal("41.25"));
        assertEquals(new BigDecimal("74.75"), res.totalMarks());
        assertEquals(new BigDecimal("29.90"), res.convertedMarks());
        assertEquals("A", res.grade());
        assertEquals(ResultStatus.PASS, res.result());
    }

    @Test
    void testInvalidMarksOutOfRangeThrowBadRequest() {
        assertThrows(BadRequestException.class,
                () -> service.calculate(new BigDecimal("-1"), new BigDecimal("35")));
        assertThrows(BadRequestException.class,
                () -> service.calculate(new BigDecimal("51"), new BigDecimal("35")));
        assertThrows(BadRequestException.class,
                () -> service.calculate(new BigDecimal("35"), new BigDecimal("50.01")));
    }
}
