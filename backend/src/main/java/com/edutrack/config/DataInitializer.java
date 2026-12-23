package com.edutrack.config;

import com.edutrack.model.*;
import com.edutrack.repository.*;
import com.edutrack.service.MarksCalculationService;
import com.edutrack.service.SettingsService;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;

@Component
public class DataInitializer implements CommandLineRunner {

    private static final Logger log = LoggerFactory.getLogger(DataInitializer.class);

    @Value("${edutrack.seed-demo-data:false}")
    private boolean seedDemoData;

    private final UserRepository userRepository;
    private final StudentRepository studentRepository;
    private final TeacherRepository teacherRepository;
    private final ParentRepository parentRepository;
    private final SubjectRepository subjectRepository;
    private final TeacherSubjectRepository teacherSubjectRepository;
    private final MarkRepository markRepository;
    private final GradeRuleRepository gradeRuleRepository;
    private final AppSettingRepository appSettingRepository;
    private final PasswordEncoder passwordEncoder;
    private final MarksCalculationService calculationService;

    public DataInitializer(UserRepository userRepository,
                           StudentRepository studentRepository,
                           TeacherRepository teacherRepository,
                           ParentRepository parentRepository,
                           SubjectRepository subjectRepository,
                           TeacherSubjectRepository teacherSubjectRepository,
                           MarkRepository markRepository,
                           GradeRuleRepository gradeRuleRepository,
                           AppSettingRepository appSettingRepository,
                           PasswordEncoder passwordEncoder,
                           MarksCalculationService calculationService) {
        this.userRepository = userRepository;
        this.studentRepository = studentRepository;
        this.teacherRepository = teacherRepository;
        this.parentRepository = parentRepository;
        this.subjectRepository = subjectRepository;
        this.teacherSubjectRepository = teacherSubjectRepository;
        this.markRepository = markRepository;
        this.gradeRuleRepository = gradeRuleRepository;
        this.appSettingRepository = appSettingRepository;
        this.passwordEncoder = passwordEncoder;
        this.calculationService = calculationService;
    }

    @Override
    @Transactional
    public void run(String... args) {
        seedBaselineRulesAndSettings();
        if (seedDemoData && userRepository.count() == 0) {
            seedLocalDevelopmentDemoData();
        }
    }

    private void seedBaselineRulesAndSettings() {
        if (gradeRuleRepository.count() == 0) {
            gradeRuleRepository.saveAll(List.of(
                    new GradeRule(new BigDecimal("36.00"), "O", "Outstanding"),
                    new GradeRule(new BigDecimal("32.00"), "A+", "Excellent"),
                    new GradeRule(new BigDecimal("28.00"), "A", "Very Good"),
                    new GradeRule(new BigDecimal("24.00"), "B+", "Good (Pass)"),
                    new GradeRule(new BigDecimal("0.00"), "F", "Fail / Reappear")
            ));
        }
        if (!appSettingRepository.existsById(SettingsService.KEY_COLLEGE_NAME)) {
            appSettingRepository.save(new AppSetting(
                    SettingsService.KEY_COLLEGE_NAME,
                    SettingsService.DEFAULT_COLLEGE_NAME
            ));
        }
    }

    private void seedLocalDevelopmentDemoData() {
        log.info("Seeding local development demo data for EduTrack...");

        // Admin
        userRepository.save(new User("admin", passwordEncoder.encode("Admin@123"), Role.ADMIN, "admin@edutrack.edu"));

        // Teachers
        User tUser1 = userRepository.save(new User("dr.ananya", passwordEncoder.encode("Teacher@123"), Role.TEACHER, "ananya.rao@edutrack.edu"));
        Teacher t1 = teacherRepository.save(new Teacher(tUser1, "Dr. Ananya Rao", "ananya.rao@edutrack.edu", "Computer Science & Engg."));

        User tUser2 = userRepository.save(new User("prof.karthik", passwordEncoder.encode("Teacher@123"), Role.TEACHER, "karthik.s@edutrack.edu"));
        Teacher t2 = teacherRepository.save(new Teacher(tUser2, "Prof. Karthik Subramanian", "karthik.s@edutrack.edu", "Computer Science & Engg."));

        // Subjects
        Subject s1 = subjectRepository.save(new Subject("CS3451", "Data Structures and Algorithms"));
        Subject s2 = subjectRepository.save(new Subject("CS3492", "Database Management Systems"));
        Subject s3 = subjectRepository.save(new Subject("CS3452", "Theory of Computation"));
        Subject s4 = subjectRepository.save(new Subject("CS3491", "Artificial Intelligence & Machine Learning"));

        teacherSubjectRepository.saveAll(List.of(
                new TeacherSubject(t1, s1),
                new TeacherSubject(t1, s4),
                new TeacherSubject(t2, s2),
                new TeacherSubject(t2, s3)
        ));

        // Students
        User stUser1 = userRepository.save(new User("hemanth", passwordEncoder.encode("Student@123"), Role.STUDENT, "hemanth.m@edutrack.edu"));
        Student st1 = studentRepository.save(new Student(stUser1, "Hemanth Kumar M", "1SV23CS042", "CSE - 4th Sem", "hemanth.m@edutrack.edu"));

        User stUser2 = userRepository.save(new User("priya", passwordEncoder.encode("Student@123"), Role.STUDENT, "priya.sharma@edutrack.edu"));
        Student st2 = studentRepository.save(new Student(stUser2, "Priya Sharma", "1SV23CS068", "CSE - 4th Sem", "priya.sharma@edutrack.edu"));

        User stUser3 = userRepository.save(new User("arjun", passwordEncoder.encode("Student@123"), Role.STUDENT, "arjun.reddy@edutrack.edu"));
        Student st3 = studentRepository.save(new Student(stUser3, "Arjun Reddy", "1SV23CS015", "CSE - 4th Sem", "arjun.reddy@edutrack.edu"));

        // Parent (linked to Hemanth Kumar M)
        User pUser1 = userRepository.save(new User("parent.hemanth", passwordEncoder.encode("Parent@123"), Role.PARENT, "murthy.parent@edutrack.edu"));
        parentRepository.save(new Parent(pUser1, "Murthy K", st1));

        // Sample Marks
        saveCalculatedMark(st1, s1, t1, new BigDecimal("40"), new BigDecimal("35"));
        saveCalculatedMark(st1, s2, t2, new BigDecimal("44"), new BigDecimal("42"));
        saveCalculatedMark(st1, s3, t2, new BigDecimal("30"), new BigDecimal("30"));
        saveCalculatedMark(st2, s1, t1, new BigDecimal("46"), new BigDecimal("48"));
        saveCalculatedMark(st2, s2, t2, new BigDecimal("25"), new BigDecimal("40"));
        saveCalculatedMark(st3, s1, t1, new BigDecimal("20"), new BigDecimal("25"));
    }

    private void saveCalculatedMark(Student student, Subject subject, Teacher teacher, BigDecimal it1, BigDecimal it2) {
        var calc = calculationService.calculate(it1, it2);
        Mark m = new Mark();
        m.setStudent(student);
        m.setSubject(subject);
        m.setTeacher(teacher);
        m.setInternalTest1(calc.internalTest1());
        m.setInternalTest2(calc.internalTest2());
        m.setTotalMarks(calc.totalMarks());
        m.setConvertedMarks(calc.convertedMarks());
        m.setGrade(calc.grade());
        m.setResult(calc.result());
        markRepository.save(m);
    }
}
