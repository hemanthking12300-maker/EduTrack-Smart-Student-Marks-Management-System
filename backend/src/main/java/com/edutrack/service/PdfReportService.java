package com.edutrack.service;

import com.edutrack.dto.MarksDtos;
import com.edutrack.dto.ResultDtos;
import com.edutrack.model.ResultStatus;
import com.lowagie.text.*;
import com.lowagie.text.pdf.PdfPCell;
import com.lowagie.text.pdf.PdfPTable;
import com.lowagie.text.pdf.PdfWriter;
import org.springframework.stereotype.Service;

import java.awt.Color;
import java.io.ByteArrayOutputStream;
import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;

@Service
public class PdfReportService {

    private static final Color NAVY = new Color(15, 40, 71);
    private static final Color LIGHT_BLUE = new Color(235, 243, 252);
    private static final Color BORDER_GRAY = new Color(203, 213, 225);
    private static final Color TEXT_DARK = new Color(30, 41, 59);
    private static final Color TEXT_MUTED = new Color(100, 116, 139);
    private static final Color PASS_GREEN = new Color(22, 101, 52);
    private static final Color PASS_BG = new Color(220, 252, 231);
    private static final Color FAIL_RED = new Color(153, 27, 27);
    private static final Color FAIL_BG = new Color(254, 226, 226);

    public byte[] generateStudentResultPdf(ResultDtos.StudentResultReportDto report) {
        try (ByteArrayOutputStream out = new ByteArrayOutputStream()) {
            Document document = new Document(PageSize.A4, 36, 36, 36, 36);
            PdfWriter.getInstance(document, out);
            document.open();

            Font collegeFont = FontFactory.getFont(FontFactory.HELVETICA_BOLD, 16, Color.WHITE);
            Font projectFont = FontFactory.getFont(FontFactory.HELVETICA, 10, new Color(191, 219, 254));
            Font subtitleFont = FontFactory.getFont(FontFactory.HELVETICA_BOLD, 12, NAVY);
            Font labelFont = FontFactory.getFont(FontFactory.HELVETICA_BOLD, 9, TEXT_MUTED);
            Font valueFont = FontFactory.getFont(FontFactory.HELVETICA_BOLD, 10, TEXT_DARK);
            Font thFont = FontFactory.getFont(FontFactory.HELVETICA_BOLD, 9, Color.WHITE);
            Font tdFont = FontFactory.getFont(FontFactory.HELVETICA, 9, TEXT_DARK);
            Font tdBoldFont = FontFactory.getFont(FontFactory.HELVETICA_BOLD, 9, TEXT_DARK);

            // Header Banner
            PdfPTable banner = new PdfPTable(1);
            banner.setWidthPercentage(100);
            PdfPCell bannerCell = new PdfPCell();
            bannerCell.setBackgroundColor(NAVY);
            bannerCell.setPadding(14);
            bannerCell.setBorder(Rectangle.NO_BORDER);

            Paragraph collegePara = new Paragraph(report.getCollegeName().toUpperCase(), collegeFont);
            collegePara.setAlignment(Element.ALIGN_CENTER);
            bannerCell.addElement(collegePara);

            Paragraph projectPara = new Paragraph(report.getProjectTitle(), projectFont);
            projectPara.setAlignment(Element.ALIGN_CENTER);
            projectPara.setSpacingBefore(4);
            bannerCell.addElement(projectPara);

            banner.addCell(bannerCell);
            document.add(banner);

            Paragraph docTitle = new Paragraph("INTERNAL ASSESSMENT RESULT STATEMENT", subtitleFont);
            docTitle.setAlignment(Element.ALIGN_CENTER);
            docTitle.setSpacingBefore(14);
            docTitle.setSpacingAfter(12);
            document.add(docTitle);

            // Student Info Grid
            PdfPTable infoTable = new PdfPTable(4);
            infoTable.setWidthPercentage(100);
            infoTable.setWidths(new float[]{1.2f, 2.3f, 1.3f, 2.2f});
            infoTable.setSpacingAfter(14);

            addInfoPair(infoTable, "Student Name", report.getStudent().getStudentName(), labelFont, valueFont);
            addInfoPair(infoTable, "Reg. Number", report.getStudent().getRegistrationNumber(), labelFont, valueFont);
            addInfoPair(infoTable, "Class / Section", report.getStudent().getClassName(), labelFont, valueFont);
            addInfoPair(infoTable, "Generated On",
                    LocalDateTime.now().format(DateTimeFormatter.ofPattern("dd MMM yyyy, HH:mm")), labelFont, valueFont);

            document.add(infoTable);

            // Marks Table
            PdfPTable table = new PdfPTable(8);
            table.setWidthPercentage(100);
            table.setWidths(new float[]{1.2f, 2.8f, 0.9f, 0.9f, 1.0f, 1.1f, 0.8f, 0.9f});
            table.setSpacingAfter(14);

            String[] headers = {"Code", "Subject Name", "IT1 /50", "IT2 /50", "Total /100", "Conv /40", "Grade", "Result"};
            for (String h : headers) {
                PdfPCell cell = new PdfPCell(new Phrase(h, thFont));
                cell.setBackgroundColor(NAVY);
                cell.setPadding(7);
                cell.setHorizontalAlignment(h.equals("Subject Name") || h.equals("Code") ? Element.ALIGN_LEFT : Element.ALIGN_CENTER);
                cell.setBorderColor(NAVY);
                table.addCell(cell);
            }

            if (report.getMarks().isEmpty()) {
                PdfPCell empty = new PdfPCell(new Phrase("No internal examination marks recorded yet.", tdFont));
                empty.setColspan(8);
                empty.setPadding(14);
                empty.setHorizontalAlignment(Element.ALIGN_CENTER);
                empty.setBorderColor(BORDER_GRAY);
                table.addCell(empty);
            } else {
                boolean alt = false;
                for (MarksDtos.MarksResponse m : report.getMarks()) {
                    Color rowBg = alt ? new Color(248, 250, 252) : Color.WHITE;
                    alt = !alt;

                    table.addCell(createCell(m.getSubjectCode(), tdBoldFont, Element.ALIGN_LEFT, rowBg));
                    table.addCell(createCell(m.getSubjectName(), tdFont, Element.ALIGN_LEFT, rowBg));
                    table.addCell(createCell(m.getInternalTest1().toPlainString(), tdFont, Element.ALIGN_CENTER, rowBg));
                    table.addCell(createCell(m.getInternalTest2().toPlainString(), tdFont, Element.ALIGN_CENTER, rowBg));
                    table.addCell(createCell(m.getTotalMarks().toPlainString(), tdBoldFont, Element.ALIGN_CENTER, rowBg));
                    table.addCell(createCell(m.getConvertedMarks().toPlainString(), tdBoldFont, Element.ALIGN_CENTER, rowBg));
                    table.addCell(createCell(m.getGrade(), tdBoldFont, Element.ALIGN_CENTER, rowBg));

                    boolean isPass = m.getResult() == ResultStatus.PASS;
                    Font statusFont = FontFactory.getFont(FontFactory.HELVETICA_BOLD, 9, isPass ? PASS_GREEN : FAIL_RED);
                    PdfPCell statusCell = createCell(m.getResult().name(), statusFont, Element.ALIGN_CENTER, isPass ? PASS_BG : FAIL_BG);
                    table.addCell(statusCell);
                }
            }
            document.add(table);

            // Summary Box
            PdfPTable summary = new PdfPTable(4);
            summary.setWidthPercentage(100);
            summary.setSpacingAfter(16);
            addSummaryCell(summary, "Total Subjects", String.valueOf(report.getTotalSubjects()), labelFont, valueFont);
            addSummaryCell(summary, "Passed / Failed", report.getPassedSubjects() + " / " + report.getFailedSubjects(), labelFont, valueFont);
            addSummaryCell(summary, "Avg. Converted (/40)", report.getAverageConvertedMarks().toPlainString(), labelFont, valueFont);
            addSummaryCell(summary, "Overall Status", report.getOverallStatus(), labelFont,
                    FontFactory.getFont(FontFactory.HELVETICA_BOLD, 10,
                            "PASS".equals(report.getOverallStatus()) ? PASS_GREEN : ("FAIL".equals(report.getOverallStatus()) ? FAIL_RED : TEXT_DARK)));
            document.add(summary);

            // Pass Criteria & Footer Note
            Font noteFont = FontFactory.getFont(FontFactory.HELVETICA, 8, TEXT_MUTED);
            Paragraph criteria = new Paragraph(
                    "Pass Criteria: Minimum 30.00/50 in both Internal Test 1 and Internal Test 2, AND minimum 60.00/100 combined total (24.00/40 converted).",
                    noteFont
            );
            criteria.setSpacingAfter(24);
            document.add(criteria);

            PdfPTable signatures = new PdfPTable(2);
            signatures.setWidthPercentage(100);
            PdfPCell leftSig = new PdfPCell(new Phrase("Class Coordinator", tdBoldFont));
            leftSig.setBorder(Rectangle.TOP);
            leftSig.setBorderColor(BORDER_GRAY);
            leftSig.setPaddingTop(6);
            leftSig.setHorizontalAlignment(Element.ALIGN_LEFT);

            PdfPCell rightSig = new PdfPCell(new Phrase("Controller of Examinations", tdBoldFont));
            rightSig.setBorder(Rectangle.TOP);
            rightSig.setBorderColor(BORDER_GRAY);
            rightSig.setPaddingTop(6);
            rightSig.setHorizontalAlignment(Element.ALIGN_RIGHT);

            signatures.addCell(leftSig);
            signatures.addCell(rightSig);
            document.add(signatures);

            document.close();
            return out.toByteArray();
        } catch (Exception ex) {
            throw new IllegalStateException("Failed to generate PDF report", ex);
        }
    }

    private void addInfoPair(PdfPTable table, String label, String value, Font labelFont, Font valueFont) {
        PdfPCell lCell = new PdfPCell(new Phrase(label, labelFont));
        lCell.setBackgroundColor(LIGHT_BLUE);
        lCell.setPadding(7);
        lCell.setBorderColor(BORDER_GRAY);
        table.addCell(lCell);

        PdfPCell vCell = new PdfPCell(new Phrase(value != null ? value : "-", valueFont));
        vCell.setBackgroundColor(Color.WHITE);
        vCell.setPadding(7);
        vCell.setBorderColor(BORDER_GRAY);
        table.addCell(vCell);
    }

    private void addSummaryCell(PdfPTable table, String label, String value, Font labelFont, Font valueFont) {
        PdfPCell cell = new PdfPCell();
        cell.setBackgroundColor(LIGHT_BLUE);
        cell.setBorderColor(BORDER_GRAY);
        cell.setPadding(8);
        Paragraph l = new Paragraph(label, labelFont);
        l.setAlignment(Element.ALIGN_CENTER);
        Paragraph v = new Paragraph(value, valueFont);
        v.setAlignment(Element.ALIGN_CENTER);
        v.setSpacingBefore(3);
        cell.addElement(l);
        cell.addElement(v);
        table.addCell(cell);
    }

    private PdfPCell createCell(String text, Font font, int align, Color bg) {
        PdfPCell cell = new PdfPCell(new Phrase(text != null ? text : "-", font));
        cell.setBackgroundColor(bg);
        cell.setPadding(6);
        cell.setHorizontalAlignment(align);
        cell.setVerticalAlignment(Element.ALIGN_MIDDLE);
        cell.setBorderColor(BORDER_GRAY);
        return cell;
    }
}
