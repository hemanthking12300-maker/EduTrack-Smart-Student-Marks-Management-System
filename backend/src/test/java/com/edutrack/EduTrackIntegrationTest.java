package com.edutrack;

import com.edutrack.repository.MarkRepository;
import com.edutrack.repository.StudentRepository;
import com.edutrack.repository.SubjectRepository;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

import static org.hamcrest.Matchers.*;
import static org.junit.jupiter.api.Assertions.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class EduTrackIntegrationTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Autowired
    private StudentRepository studentRepository;

    @Autowired
    private SubjectRepository subjectRepository;

    @Autowired
    private MarkRepository markRepository;

    private String loginAndGetToken(String username, String password) throws Exception {
        String body = objectMapper.writeValueAsString(new LoginPayload(username, password));
        MvcResult result = mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(body))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.token", not(emptyString())))
                .andReturn();
        JsonNode node = objectMapper.readTree(result.getResponse().getContentAsString());
        return node.get("token").asText();
    }

    @Test
    void testRoleLogins_AdminTeacherStudentParent() throws Exception {
        String adminToken = loginAndGetToken("admin", "Admin@123");
        String teacherToken = loginAndGetToken("dr.ananya", "Teacher@123");
        String studentToken = loginAndGetToken("hemanth", "Student@123");
        String parentToken = loginAndGetToken("parent.hemanth", "Parent@123");

        assertNotNull(adminToken);
        assertNotNull(teacherToken);
        assertNotNull(studentToken);
        assertNotNull(parentToken);

        // Wrong password fails with 401
        mockMvc.perform(post("/api/auth/login")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"username\":\"admin\",\"password\":\"wrongpass\"}"))
                .andExpect(status().isUnauthorized());
    }

    @Test
    void testMarksEntryUpdateValidationAndDuplicatePrevention() throws Exception {
        String teacherToken = loginAndGetToken("dr.ananya", "Teacher@123");
        var arjun = studentRepository.findByRegistrationNumberIgnoreCase("1SV23CS015").orElseThrow();
        var aiml = subjectRepository.findBySubjectCodeIgnoreCase("CS3491").orElseThrow(); // assigned to dr.ananya

        // Clean if exists
        markRepository.findByStudentIdAndSubjectId(arjun.getId(), aiml.getId())
                .ifPresent(m -> markRepository.delete(m));

        // 1. Invalid marks > 50 rejected
        String invalidPayload = """
                {"studentId": %d, "subjectId": %d, "internalTest1": 55, "internalTest2": 35}
                """.formatted(arjun.getId(), aiml.getId());
        mockMvc.perform(post("/api/marks")
                        .header("Authorization", "Bearer " + teacherToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(invalidPayload))
                .andExpect(status().isBadRequest());

        // 2. Valid marks entry: IT1=40, IT2=35 -> 75/100 -> 30.00/40 -> PASS
        String validPayload = """
                {"studentId": %d, "subjectId": %d, "internalTest1": 40, "internalTest2": 35}
                """.formatted(arjun.getId(), aiml.getId());
        MvcResult created = mockMvc.perform(post("/api/marks")
                        .header("Authorization", "Bearer " + teacherToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(validPayload))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.totalMarks").value(75.0))
                .andExpect(jsonPath("$.convertedMarks").value(30.0))
                .andExpect(jsonPath("$.result").value("PASS"))
                .andReturn();

        long markId = objectMapper.readTree(created.getResponse().getContentAsString()).get("id").asLong();

        // 3. Duplicate prevention (same student & subject) -> 409 Conflict
        mockMvc.perform(post("/api/marks")
                        .header("Authorization", "Bearer " + teacherToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(validPayload))
                .andExpect(status().isConflict());

        // 4. Update marks: IT1=25, IT2=40 -> 65/100 -> 26.00/40 -> FAIL
        String updatePayload = """
                {"studentId": %d, "subjectId": %d, "internalTest1": 25, "internalTest2": 40}
                """.formatted(arjun.getId(), aiml.getId());
        mockMvc.perform(put("/api/marks/" + markId)
                        .header("Authorization", "Bearer " + teacherToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(updatePayload))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totalMarks").value(65.0))
                .andExpect(jsonPath("$.convertedMarks").value(26.0))
                .andExpect(jsonPath("$.grade").value("F"))
                .andExpect(jsonPath("$.result").value("FAIL"));

        // 5. Unassigned subject blocked for teacher (dr.ananya does not teach CS3492)
        var dbms = subjectRepository.findBySubjectCodeIgnoreCase("CS3492").orElseThrow();
        String unassignedPayload = """
                {"studentId": %d, "subjectId": %d, "internalTest1": 40, "internalTest2": 40}
                """.formatted(arjun.getId(), dbms.getId());
        mockMvc.perform(post("/api/marks")
                        .header("Authorization", "Bearer " + teacherToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(unassignedPayload))
                .andExpect(status().isForbidden());
    }

    @Test
    void testStudentAndParentAccessIsolationAndPdfDownload() throws Exception {
        String studentToken = loginAndGetToken("hemanth", "Student@123");
        String parentToken = loginAndGetToken("parent.hemanth", "Parent@123");

        var hemanth = studentRepository.findByRegistrationNumberIgnoreCase("1SV23CS042").orElseThrow();
        var priya = studentRepository.findByRegistrationNumberIgnoreCase("1SV23CS068").orElseThrow();

        // Hemanth can view own results
        mockMvc.perform(get("/api/results/student/" + hemanth.getId())
                        .header("Authorization", "Bearer " + studentToken))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.student.registrationNumber").value("1SV23CS042"))
                .andExpect(jsonPath("$.marks", hasSize(greaterThanOrEqualTo(1))));

        // Hemanth CANNOT view Priya's results
        mockMvc.perform(get("/api/results/student/" + priya.getId())
                        .header("Authorization", "Bearer " + studentToken))
                .andExpect(status().isForbidden());

        // Parent of Hemanth can view Hemanth's results, NOT Priya's
        mockMvc.perform(get("/api/results/student/" + hemanth.getId())
                        .header("Authorization", "Bearer " + parentToken))
                .andExpect(status().isOk());

        mockMvc.perform(get("/api/results/student/" + priya.getId())
                        .header("Authorization", "Bearer " + parentToken))
                .andExpect(status().isForbidden());

        // Student cannot create/modify marks
        mockMvc.perform(post("/api/marks")
                        .header("Authorization", "Bearer " + studentToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"studentId\":1,\"subjectId\":1,\"internalTest1\":45,\"internalTest2\":45}"))
                .andExpect(status().isForbidden());

        // PDF report download returns valid PDF bytes
        MvcResult pdfResult = mockMvc.perform(get("/api/results/report/" + hemanth.getId())
                        .header("Authorization", "Bearer " + studentToken))
                .andExpect(status().isOk())
                .andExpect(content().contentType(MediaType.APPLICATION_PDF))
                .andReturn();

        byte[] pdfBytes = pdfResult.getResponse().getContentAsByteArray();
        assertTrue(pdfBytes.length > 500, "PDF byte length should be substantial");
        assertEquals("%PDF-", new String(pdfBytes, 0, 5));
    }

    @Test
    void testAllFourPromptCasesAndAdminCrudAndConfig() throws Exception {
        String adminToken = loginAndGetToken("admin", "Admin@123");

        // Admin creates a student & subject
        MvcResult stRes = mockMvc.perform(post("/api/students")
                        .header("Authorization", "Bearer " + adminToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {
                                  "studentName": "Kavya Nair",
                                  "registrationNumber": "1SV23CS099",
                                  "className": "CSE - 4th Sem",
                                  "email": "kavya.nair@edutrack.edu"
                                }
                                """))
                .andExpect(status().isCreated())
                .andReturn();
        long studentId = objectMapper.readTree(stRes.getResponse().getContentAsString()).get("id").asLong();

        MvcResult subRes = mockMvc.perform(post("/api/subjects")
                        .header("Authorization", "Bearer " + adminToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"subjectCode\":\"CS3499\",\"subjectName\":\"Cloud Computing\"}"))
                .andExpect(status().isCreated())
                .andReturn();
        long subjectId = objectMapper.readTree(subRes.getResponse().getContentAsString()).get("id").asLong();

        // Case 1: IT1=40, IT2=35 -> 75/100 -> 30.00/40 -> PASS
        MvcResult mRes = mockMvc.perform(post("/api/marks")
                        .header("Authorization", "Bearer " + adminToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"studentId":%d,"subjectId":%d,"internalTest1":40,"internalTest2":35}
                                """.formatted(studentId, subjectId)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.totalMarks").value(75.0))
                .andExpect(jsonPath("$.convertedMarks").value(30.0))
                .andExpect(jsonPath("$.grade").value("A"))
                .andExpect(jsonPath("$.result").value("PASS"))
                .andReturn();
        long markId = objectMapper.readTree(mRes.getResponse().getContentAsString()).get("id").asLong();

        // Case 2: IT1=25, IT2=40 -> 65/100 -> 26.00/40 -> FAIL (IT1 < 30)
        mockMvc.perform(put("/api/marks/" + markId)
                        .header("Authorization", "Bearer " + adminToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"studentId":%d,"subjectId":%d,"internalTest1":25,"internalTest2":40}
                                """.formatted(studentId, subjectId)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totalMarks").value(65.0))
                .andExpect(jsonPath("$.convertedMarks").value(26.0))
                .andExpect(jsonPath("$.result").value("FAIL"));

        // Case 3: IT1=30, IT2=30 -> 60/100 -> 24.00/40 -> PASS
        mockMvc.perform(put("/api/marks/" + markId)
                        .header("Authorization", "Bearer " + adminToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"studentId":%d,"subjectId":%d,"internalTest1":30,"internalTest2":30}
                                """.formatted(studentId, subjectId)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totalMarks").value(60.0))
                .andExpect(jsonPath("$.convertedMarks").value(24.0))
                .andExpect(jsonPath("$.grade").value("B+"))
                .andExpect(jsonPath("$.result").value("PASS"));

        // Case 4: IT1=20, IT2=25 -> 45/100 -> 18.00/40 -> FAIL
        mockMvc.perform(put("/api/marks/" + markId)
                        .header("Authorization", "Bearer " + adminToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"studentId":%d,"subjectId":%d,"internalTest1":20,"internalTest2":25}
                                """.formatted(studentId, subjectId)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.totalMarks").value(45.0))
                .andExpect(jsonPath("$.convertedMarks").value(18.0))
                .andExpect(jsonPath("$.result").value("FAIL"));

        // Admin updates college name setting
        mockMvc.perform(put("/api/settings")
                        .header("Authorization", "Bearer " + adminToken)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"collegeName\":\"EduTrack Demo College of Engineering\"}"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.collegeName").value("EduTrack Demo College of Engineering"));
    }

    private record LoginPayload(String username, String password) {}
}
