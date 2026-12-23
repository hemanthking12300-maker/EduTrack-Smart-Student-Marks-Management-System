package com.edutrack.controller;

import com.edutrack.dto.MarksDtos;
import com.edutrack.dto.ResultDtos;
import com.edutrack.security.CustomUserDetails;
import com.edutrack.service.PdfReportService;
import com.edutrack.service.ResultService;
import org.springframework.http.ContentDisposition;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/results")
public class ResultController {

    private final ResultService resultService;
    private final PdfReportService pdfReportService;

    public ResultController(ResultService resultService, PdfReportService pdfReportService) {
        this.resultService = resultService;
        this.pdfReportService = pdfReportService;
    }

    @GetMapping("/student/{studentId}")
    public ResponseEntity<ResultDtos.StudentResultReportDto> getStudentResults(
            @PathVariable Long studentId,
            @AuthenticationPrincipal CustomUserDetails principal) {
        return ResponseEntity.ok(resultService.getStudentResultReport(studentId, principal));
    }

    @GetMapping("/subject/{subjectId}")
    @PreAuthorize("hasAnyRole('ADMIN', 'TEACHER')")
    public ResponseEntity<List<MarksDtos.MarksResponse>> getSubjectResults(
            @PathVariable Long subjectId,
            @AuthenticationPrincipal CustomUserDetails principal) {
        return ResponseEntity.ok(resultService.getSubjectResults(subjectId, principal));
    }

    @GetMapping("/performance")
    @PreAuthorize("hasAnyRole('ADMIN', 'TEACHER')")
    public ResponseEntity<List<ResultDtos.SubjectPerformanceDto>> getSubjectPerformance(
            @AuthenticationPrincipal CustomUserDetails principal) {
        return ResponseEntity.ok(resultService.getSubjectPerformanceOverview(principal));
    }

    @GetMapping("/report/{studentId}")
    public ResponseEntity<byte[]> downloadStudentReportPdf(
            @PathVariable Long studentId,
            @AuthenticationPrincipal CustomUserDetails principal) {
        ResultDtos.StudentResultReportDto report = resultService.getStudentResultReport(studentId, principal);
        byte[] pdfBytes = pdfReportService.generateStudentResultPdf(report);

        String regNo = report.getStudent().getRegistrationNumber().replaceAll("[^A-Za-z0-9_-]", "_");
        HttpHeaders headers = new HttpHeaders();
        headers.setContentType(MediaType.APPLICATION_PDF);
        headers.setContentDisposition(ContentDisposition.attachment()
                .filename("EduTrack_Result_" + regNo + ".pdf")
                .build());
        return ResponseEntity.ok().headers(headers).body(pdfBytes);
    }
}
