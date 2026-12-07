import fs from 'fs';
import path from 'path';
import bcrypt from 'bcryptjs';
import {
  User,
  Institution,
  Student,
  AcademicRecord,
  StudentInterest,
  SkillRecord,
  StudentActivity,
  StudentReflection,
  DevelopmentGoal,
  Recommendation,
  ProfileTransferRequest,
  AuditLog,
  AppNotification
} from '../types/index.ts';

interface DatabaseSchema {
  institutions: Institution[];
  users: User[];
  passwordHashes: Record<string, string>; // userId -> bcrypt hash
  students: Student[];
  academicRecords: AcademicRecord[];
  studentInterests: StudentInterest[];
  skillRecords: SkillRecord[];
  studentActivities: StudentActivity[];
  studentReflections: StudentReflection[];
  developmentGoals: DevelopmentGoal[];
  recommendations: Recommendation[];
  transferRequests: ProfileTransferRequest[];
  auditLogs: AuditLog[];
  notifications: AppNotification[];
}

const DATA_DIR = path.resolve(process.cwd(), 'data');
const DB_FILE = path.join(DATA_DIR, 'edusphere_db.json');

// Ensure data directory exists
if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

let db: DatabaseSchema;

export function getDatabase(): DatabaseSchema {
  if (!db) {
    initDatabase();
  }
  return db;
}

export function saveDatabase(): void {
  try {
    fs.writeFileSync(DB_FILE, JSON.stringify(db, null, 2), 'utf-8');
  } catch (err) {
    console.error('Failed to persist database file:', err);
  }
}

export function initDatabase(forceReset = false): void {
  if (!forceReset && fs.existsSync(DB_FILE)) {
    try {
      const content = fs.readFileSync(DB_FILE, 'utf-8');
      db = JSON.parse(content);
      console.log('Loaded EduSphere database from disk.');
      return;
    } catch (e) {
      console.warn('Could not read existing database file, reseeding...', e);
    }
  }

  console.log('Seeding fresh EduSphere database...');
  const salt = bcrypt.genSaltSync(10);

  const institutions: Institution[] = [
    {
      id: 'inst-1',
      name: 'Apex Horizon Academy of Science & Tech',
      code: 'APEX-01',
      address: '742 Innovation Parkway, Cambridge, MA',
      contactEmail: 'admissions@apexhorizon.edu',
      llmProvider: 'gemini',
      ollamaBaseUrl: 'http://localhost:11434',
      ollamaModel: 'llama3:8b',
      dataRetentionDays: 365,
    },
    {
      id: 'inst-2',
      name: 'Riverdale Preparatory Institute',
      code: 'RIVER-02',
      address: '108 Riverview Crescent, Boston, MA',
      contactEmail: 'records@riverdaleprep.edu',
      llmProvider: 'gemini',
      ollamaBaseUrl: 'http://localhost:11434',
      ollamaModel: 'llama3:8b',
      dataRetentionDays: 365,
    }
  ];

  const users: User[] = [
    {
      id: 'usr-student-1',
      email: 'alex.chen@edusphere.edu',
      fullName: 'Alex Chen',
      role: 'student',
      institutionId: 'inst-1',
      studentId: 'stu-1',
      avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
      createdAt: '2024-08-15T08:00:00Z',
    },
    {
      id: 'usr-teacher-1',
      email: 'sarah.jenkins@edusphere.edu',
      fullName: 'Sarah Jenkins, M.Ed.',
      role: 'teacher',
      institutionId: 'inst-1',
      avatarUrl: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150&auto=format&fit=crop&q=80',
      createdAt: '2023-08-01T08:00:00Z',
    },
    {
      id: 'usr-parent-1',
      email: 'david.chen@edusphere.edu',
      fullName: 'David Chen',
      role: 'parent',
      institutionId: 'inst-1',
      studentId: 'stu-1',
      avatarUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80',
      createdAt: '2024-08-15T08:30:00Z',
    },
    {
      id: 'usr-admin-1',
      email: 'dr.morrison@edusphere.edu',
      fullName: 'Dr. Evelyn Morrison',
      role: 'admin',
      institutionId: 'inst-1',
      avatarUrl: 'https://images.unsplash.com/photo-1580894732444-8ecded7900cd?w=150&auto=format&fit=crop&q=80',
      createdAt: '2023-01-10T08:00:00Z',
    },
    {
      id: 'usr-student-2',
      email: 'maya.patel@edusphere.edu',
      fullName: 'Maya Patel',
      role: 'student',
      institutionId: 'inst-1',
      studentId: 'stu-2',
      avatarUrl: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=150&auto=format&fit=crop&q=80',
      createdAt: '2024-08-16T09:00:00Z',
    }
  ];

  const passwordHashes: Record<string, string> = {
    'usr-student-1': bcrypt.hashSync('student123', salt),
    'usr-teacher-1': bcrypt.hashSync('teacher123', salt),
    'usr-parent-1': bcrypt.hashSync('parent123', salt),
    'usr-admin-1': bcrypt.hashSync('admin123', salt),
    'usr-student-2': bcrypt.hashSync('student123', salt),
  };

  const students: Student[] = [
    {
      id: 'stu-1',
      userId: 'usr-student-1',
      studentIdNumber: 'STU-2024-089',
      firstName: 'Alex',
      lastName: 'Chen',
      gradeLevel: 'Grade 11 (Junior)',
      dateOfBirth: '2008-04-12',
      enrollmentDate: '2023-09-01',
      institutionId: 'inst-1',
      institutionName: 'Apex Horizon Academy of Science & Tech',
      currentGpa: 3.84,
      attendanceRate: 97.4,
      guardianName: 'David Chen',
      guardianEmail: 'david.chen@edusphere.edu',
      profileSharingConsent: true,
      bio: 'Junior scholar focusing on robotics, scientific computing, and aerospace mechanics with high analytical rigor.',
    },
    {
      id: 'stu-2',
      userId: 'usr-student-2',
      studentIdNumber: 'STU-2024-092',
      firstName: 'Maya',
      lastName: 'Patel',
      gradeLevel: 'Grade 11 (Junior)',
      dateOfBirth: '2008-09-21',
      enrollmentDate: '2023-09-01',
      institutionId: 'inst-1',
      institutionName: 'Apex Horizon Academy of Science & Tech',
      currentGpa: 3.92,
      attendanceRate: 98.8,
      guardianName: 'Anil Patel',
      guardianEmail: 'anil.patel@sample.com',
      profileSharingConsent: true,
      bio: 'Student leader passionate about bioinformatics, scientific writing, and speech and debate.',
    }
  ];

  const academicRecords: AcademicRecord[] = [
    {
      id: 'acad-1',
      studentId: 'stu-1',
      subject: 'AP Computer Science A',
      assessmentName: 'Object-Oriented Architecture & Data Structures',
      score: 96,
      maxScore: 100,
      percentage: 96.0,
      term: 'Fall 2024',
      gradeLevel: 'Grade 11',
      assessmentDate: '2024-11-18',
      sourceInstitution: 'Apex Horizon Academy of Science & Tech',
      verificationStatus: 'VERIFIED FACT',
      notes: 'Demonstrated superior mastery of recursive algorithms and polymorphic data designs.'
    },
    {
      id: 'acad-2',
      studentId: 'stu-1',
      subject: 'AP Calculus BC',
      assessmentName: 'Taylor Series & Infinite Sequences Examination',
      score: 91,
      maxScore: 100,
      percentage: 91.0,
      term: 'Fall 2024',
      gradeLevel: 'Grade 11',
      assessmentDate: '2024-10-24',
      sourceInstitution: 'Apex Horizon Academy of Science & Tech',
      verificationStatus: 'VERIFIED FACT',
      notes: 'Strong problem-solving on convergence tests and parametric curve integrations.'
    },
    {
      id: 'acad-3',
      studentId: 'stu-1',
      subject: 'AP Physics C: Mechanics',
      assessmentName: 'Rotational Dynamics & Orbital Mechanics Practicum',
      score: 88,
      maxScore: 100,
      percentage: 88.0,
      term: 'Fall 2024',
      gradeLevel: 'Grade 11',
      assessmentDate: '2024-11-05',
      sourceInstitution: 'Apex Horizon Academy of Science & Tech',
      verificationStatus: 'VERIFIED FACT',
      notes: 'Sound experimental derivation, minor calculus arithmetic slip on torque equilibrium.'
    },
    {
      id: 'acad-4',
      studentId: 'stu-1',
      subject: 'Honors World Literature',
      assessmentName: 'Comparative Analysis: Allegory and Cultural Identity',
      score: 85,
      maxScore: 100,
      percentage: 85.0,
      term: 'Fall 2024',
      gradeLevel: 'Grade 11',
      assessmentDate: '2024-10-12',
      sourceInstitution: 'Apex Horizon Academy of Science & Tech',
      verificationStatus: 'VERIFIED FACT',
      notes: 'Clear argumentative thesis with well-curated textual citations.'
    },
    {
      id: 'acad-5',
      studentId: 'stu-1',
      subject: 'Robotics Engineering Practicum',
      assessmentName: 'Autonomous Navigation & PID Controller Challenge',
      score: 98,
      maxScore: 100,
      percentage: 98.0,
      term: 'Spring 2024',
      gradeLevel: 'Grade 10',
      assessmentDate: '2024-05-14',
      sourceInstitution: 'Apex Horizon Academy of Science & Tech',
      verificationStatus: 'VERIFIED FACT',
      notes: 'Built closed-loop ultrasonic feedback sensor array with zero path deviations.'
    },
    {
      id: 'acad-6',
      studentId: 'stu-1',
      subject: 'AP Computer Science Principles',
      assessmentName: 'Create Task Portfolio & Cryptography Examination',
      score: 97,
      maxScore: 100,
      percentage: 97.0,
      term: 'Spring 2024',
      gradeLevel: 'Grade 10',
      assessmentDate: '2024-04-22',
      sourceInstitution: 'Riverdale Preparatory Institute',
      verificationStatus: 'VERIFIED FACT',
      notes: 'Transferred official record from Riverdale Preparatory.'
    },
    {
      id: 'acad-7',
      studentId: 'stu-1',
      subject: 'Chemistry Honors',
      assessmentName: 'Stoichiometry & Thermodynamics Lab',
      score: 89,
      maxScore: 100,
      percentage: 89.0,
      term: 'Spring 2024',
      gradeLevel: 'Grade 10',
      assessmentDate: '2024-03-10',
      sourceInstitution: 'Riverdale Preparatory Institute',
      verificationStatus: 'VERIFIED FACT',
      notes: 'Excellent laboratory journal precision.'
    }
  ];

  const studentInterests: StudentInterest[] = [
    {
      id: 'int-1',
      studentId: 'stu-1',
      category: 'Computer Science',
      interestName: 'Embedded Systems & ROS (Robot Operating System)',
      proficiencyLevel: 'Passionate',
      source: 'STUDENT-REPORTED',
      addedDate: '2024-09-04'
    },
    {
      id: 'int-2',
      studentId: 'stu-1',
      category: 'Mathematics',
      interestName: 'Discrete Mathematics & Graph Algorithms',
      proficiencyLevel: 'Intermediate',
      source: 'STUDENT-REPORTED',
      addedDate: '2024-09-10'
    },
    {
      id: 'int-3',
      studentId: 'stu-1',
      category: 'Engineering',
      interestName: 'CAD Solid Modeling & 3D Prototyping',
      proficiencyLevel: 'Advanced',
      source: 'TEACHER-OBSERVED',
      addedDate: '2024-10-02'
    },
    {
      id: 'int-4',
      studentId: 'stu-1',
      category: 'Creative & Communication',
      interestName: 'Technical Scientific Documentation',
      proficiencyLevel: 'Exploring',
      source: 'STUDENT-REPORTED',
      addedDate: '2024-10-15'
    }
  ];

  const skillRecords: SkillRecord[] = [
    {
      id: 'skl-1',
      studentId: 'stu-1',
      skillName: 'Python for Scientific Computing & NumPy',
      category: 'Programming',
      source: 'VERIFIED FACT',
      evidenceTitle: 'State Science Fair Autonomous Drone Trajectory Script',
      evidenceUrl: 'https://github.com/apex-stem/drone-trajectory-sim',
      verifiedByTeacherId: 'usr-teacher-1',
      verifiedTeacherName: 'Sarah Jenkins, M.Ed.',
      verifiedAt: '2024-11-02T14:30:00Z',
      status: 'verified'
    },
    {
      id: 'skl-2',
      studentId: 'stu-1',
      skillName: 'Microcontroller C++ (ESP32 / Arduino)',
      category: 'Hardware & Systems',
      source: 'VERIFIED FACT',
      evidenceTitle: 'Regional VEX Robotics Autonomous Firmware Build',
      evidenceUrl: 'https://robotics.apex.edu/archive/vex-alex-chen-firmware.hex',
      verifiedByTeacherId: 'usr-teacher-1',
      verifiedTeacherName: 'Sarah Jenkins, M.Ed.',
      verifiedAt: '2024-10-18T16:00:00Z',
      status: 'verified'
    },
    {
      id: 'skl-3',
      studentId: 'stu-1',
      skillName: 'Differential Calculus & Vector Mechanics',
      category: 'Mathematics',
      source: 'VERIFIED FACT',
      evidenceTitle: 'Top 5% score in New England Math League (Round 2)',
      evidenceUrl: 'https://neml.org/certificates/2024/alex-chen-distinction.pdf',
      verifiedByTeacherId: 'usr-teacher-1',
      verifiedTeacherName: 'Sarah Jenkins, M.Ed.',
      verifiedAt: '2024-11-12T11:20:00Z',
      status: 'verified'
    },
    {
      id: 'skl-4',
      studentId: 'stu-1',
      skillName: 'CAD Parametric Modeling (Autodesk Fusion 360)',
      category: 'Design & Engineering',
      source: 'STUDENT-REPORTED',
      evidenceTitle: 'Custom 2-stage planetary gearbox model for school rover',
      evidenceUrl: 'https://grabcad.com/library/apex-planetary-gearbox-v2',
      status: 'pending'
    }
  ];

  const studentActivities: StudentActivity[] = [
    {
      id: 'act-1',
      studentId: 'stu-1',
      title: 'FIRST Tech Challenge Robotics Lead Programmer',
      category: 'STEM Extracurricular',
      roleOrAchievement: 'Software Subteam Captain',
      startDate: '2023-09-15',
      description: 'Architected autonomous field localization using AprilTags and OpenCV on an Android robot controller.',
      verificationStatus: 'VERIFIED FACT'
    },
    {
      id: 'act-2',
      studentId: 'stu-1',
      title: 'Peer Mathematics & CS Tutoring Circle',
      category: 'Leadership & Service',
      roleOrAchievement: 'Lead Volunteer Tutor (40+ hours)',
      startDate: '2024-02-01',
      description: 'Organized weekly review workshops for freshmen taking introductory algebra and Python programming.',
      verificationStatus: 'TEACHER-OBSERVED'
    },
    {
      id: 'act-3',
      studentId: 'stu-1',
      title: 'MIT Beaver Works Summer Institute Qualifying Challenge',
      category: 'Competitions & Camps',
      roleOrAchievement: 'Selected Participant (Autonomous RACECAR)',
      startDate: '2024-06-20',
      endDate: '2024-07-28',
      description: 'Completed 4-week intensive on computer vision, LIDAR slam, and autonomous miniature vehicles.',
      verificationStatus: 'VERIFIED FACT'
    }
  ];

  const studentReflections: StudentReflection[] = [
    {
      id: 'ref-1',
      studentId: 'stu-1',
      date: '2024-11-15',
      whatLearned: 'Explored depth-first search (DFS) with recursive backtracking and how it resolves maze graphs.',
      whatDifficult: 'Handling call-stack overflow edge cases when cyclical graphs lack a visited set.',
      whatEnjoyed: 'Seeing the graphical pathfinding visualizer color each node as it traversed.',
      whatCompleted: 'Implemented the 2D matrix maze solver with clean unit tests.',
      skillToImprove: 'Memory profiling and iterative implementations using explicit stacks.',
      nextGoal: 'Integrate the pathfinding algorithm into our robotics simulator.',
      tags: ['programming', 'mathematics', 'teamwork'],
      isPrivate: false,
      aiObservation: 'Demonstrates systematic algorithmic thinking and awareness of runtime stack constraints.'
    },
    {
      id: 'ref-2',
      studentId: 'stu-1',
      date: '2024-11-08',
      whatLearned: 'Derived rotational kinetic energy and moment of inertia for composite cylinders in physics.',
      whatDifficult: 'Setting up definite integrals across non-uniform density distributions.',
      whatEnjoyed: 'The physical experiment with hollow and solid spheres rolling down inclined planes.',
      whatCompleted: 'Completed Problem Set 7 with 100% derivation accuracy.',
      skillToImprove: 'Speed under timed exam conditions without skipping sign checks.',
      nextGoal: 'Review torque cross-product geometry before next Tuesday test.',
      tags: ['science', 'mathematics'],
      isPrivate: false,
      aiObservation: 'Shows strong connection between abstract calculus formulations and concrete experimental observations.'
    },
    {
      id: 'ref-3',
      studentId: 'stu-1',
      date: '2024-11-01',
      whatLearned: 'Reflected on team dynamics after our robotics intake mechanism jammed during test practice.',
      whatDifficult: 'Remaining calm and systematically debugging rather than rushing to replace parts.',
      whatEnjoyed: 'Our collaborative post-mortem where the mechanical and software teams aligned on motor current limits.',
      whatCompleted: 'Configured software current limits so the motor shuts off before breaking nylon gears.',
      skillToImprove: 'Clearer vocal communication during pit turnaround times.',
      nextGoal: 'Write safety checklist cards for our pit crew.',
      tags: ['teamwork', 'communication', 'creativity'],
      isPrivate: true, // Private journal entry
      aiObservation: 'Displays emotional maturity, root-cause troubleshooting, and interdisciplinary collaboration.'
    }
  ];

  const developmentGoals: DevelopmentGoal[] = [
    {
      id: 'goal-1',
      studentId: 'stu-1',
      title: 'Achieve Score 5 on AP Computer Science A & Calculus BC Exams',
      category: 'Academic Milestone',
      targetDate: '2025-05-15',
      status: 'in_progress',
      progressPercent: 78,
      linkedSkills: ['Python for Scientific Computing & NumPy', 'Differential Calculus & Vector Mechanics']
    },
    {
      id: 'goal-2',
      studentId: 'stu-1',
      title: 'Deploy Full ROS2 Navigation Stack on School Rover Prototype',
      category: 'Applied Engineering',
      targetDate: '2025-02-28',
      status: 'in_progress',
      progressPercent: 65,
      linkedSkills: ['Microcontroller C++ (ESP32 / Arduino)', 'CAD Parametric Modeling (Autodesk Fusion 360)']
    },
    {
      id: 'goal-3',
      studentId: 'stu-1',
      title: 'Publish Peer-Reviewed Paper in High School Science Journal',
      category: 'Research & Communication',
      targetDate: '2025-04-30',
      status: 'in_progress',
      progressPercent: 40,
      linkedSkills: ['Technical Scientific Documentation']
    }
  ];

  const recommendations: Recommendation[] = [
    {
      id: 'rec-1',
      studentId: 'stu-1',
      title: 'State University High-Performance Computing & Parallel Algorithms Workshop',
      category: 'Programming & STEM',
      reason: 'Aligns directly with your high achievement in AP Computer Science (96%) and stated interest in algorithmic complexity and graph traversal.',
      supportingEvidence: [
        'AP CS A Score: 96% (Verified Fact)',
        'Reflection dated 2024-11-15 on Graph Traversal',
        'Demonstrated skill in Python & NumPy'
      ],
      difficultyLevel: 'Intermediate',
      expectedOutcome: 'Gain practical experience with multithreaded OpenMP paradigms and distributed vector processing.',
      suggestedNextStep: 'Review the registration prerequisites and discuss the application with Ms. Jenkins.',
      score: 0.92,
      scoreBreakdown: {
        goalAlignment: 0.95,
        interestAlignment: 0.90,
        skillAlignment: 0.92,
        devGoalAlignment: 0.88
      },
      feedbackStatus: 'useful'
    },
    {
      id: 'rec-2',
      studentId: 'stu-1',
      title: 'American Physical Society Youth STEM Research Symposium',
      category: 'Scientific Research',
      reason: 'Connects your rotational mechanics physics background with your robotics rover sensor telemetry for a poster presentation.',
      supportingEvidence: [
        'Physics C Practicum Score: 88% (Verified Fact)',
        'VEX Robotics Autonomous Firmware verified by Ms. Jenkins',
        'Goal: Publish Research Paper (40% completed)'
      ],
      difficultyLevel: 'Advanced',
      expectedOutcome: 'Develop peer-level scientific defense and formal abstract drafting skills.',
      suggestedNextStep: 'Submit a 300-word draft abstract based on your drone trajectory simulation by mid-December.',
      score: 0.87,
      scoreBreakdown: {
        goalAlignment: 0.88,
        interestAlignment: 0.85,
        skillAlignment: 0.90,
        devGoalAlignment: 0.85
      },
      feedbackStatus: 'pending'
    },
    {
      id: 'rec-3',
      studentId: 'stu-1',
      title: 'Technical Writing & Grant Proposal Masterclass',
      category: 'Communication',
      reason: 'Strengthens your self-declared interest in technical documentation, bridging quantitative STEM excellence with persuasive argumentation.',
      supportingEvidence: [
        'Honors World Literature Score: 85%',
        'Student-reported interest in Technical Documentation',
        'Goal 3: High School Research Journal'
      ],
      difficultyLevel: 'Beginner',
      expectedOutcome: 'Master standard IEEE structure, figure captioning, and non-specialist readability.',
      suggestedNextStep: 'Review the open courseware modules on IEEE formatting in the school library portal.',
      score: 0.79,
      scoreBreakdown: {
        goalAlignment: 0.75,
        interestAlignment: 0.82,
        skillAlignment: 0.70,
        devGoalAlignment: 0.90
      },
      feedbackStatus: 'pending'
    }
  ];

  const transferRequests: ProfileTransferRequest[] = [
    {
      id: 'trans-1',
      studentId: 'stu-1',
      studentName: 'Alex Chen',
      sourceInstitutionId: 'inst-2',
      sourceInstitutionName: 'Riverdale Preparatory Institute',
      receivingInstitutionId: 'inst-1',
      receivingInstitutionName: 'Apex Horizon Academy of Science & Tech',
      requestedByUserId: 'usr-student-1',
      status: 'approved',
      requestDate: '2024-08-20T10:00:00Z',
      approvedDate: '2024-08-24T14:15:00Z',
      transferToken: 'TRF-SECURE-99281-CONFIRMED',
      notes: 'Transfer of Grade 9-10 official transcript and Robotics certificate approved by Registrar.'
    }
  ];

  const auditLogs: AuditLog[] = [
    {
      id: 'aud-1',
      institutionId: 'inst-1',
      userId: 'usr-teacher-1',
      userEmail: 'sarah.jenkins@edusphere.edu',
      action: 'RECORD_VERIFIED',
      resourceType: 'SkillRecord',
      resourceId: 'skl-1',
      details: 'Verified skill "Python for Scientific Computing" based on State Science Fair code repository review.',
      timestamp: '2024-11-02T14:30:00Z'
    },
    {
      id: 'aud-2',
      institutionId: 'inst-1',
      userId: 'usr-admin-1',
      userEmail: 'dr.morrison@edusphere.edu',
      action: 'TRANSFER_APPROVED',
      resourceType: 'ProfileTransferRequest',
      resourceId: 'trans-1',
      details: 'Approved official incoming development portfolio transfer for student Alex Chen from Riverdale Preparatory.',
      timestamp: '2024-08-24T14:15:00Z'
    },
    {
      id: 'aud-3',
      institutionId: 'inst-1',
      userId: 'usr-teacher-1',
      userEmail: 'sarah.jenkins@edusphere.edu',
      action: 'ACADEMIC_RECORD_ADDED',
      resourceType: 'AcademicRecord',
      resourceId: 'acad-1',
      details: 'Entered Fall 2024 assessment grade for AP Computer Science A (Score: 96/100).',
      timestamp: '2024-11-18T16:45:00Z'
    }
  ];

  const notifications: AppNotification[] = [
    {
      id: 'notif-1',
      userId: 'usr-student-1',
      title: 'Skill Verified by Ms. Jenkins',
      message: 'Your evidence for "Python for Scientific Computing & NumPy" was reviewed and marked as a Verified Fact.',
      type: 'success',
      read: false,
      timestamp: '2024-11-02T14:30:00Z'
    },
    {
      id: 'notif-2',
      userId: 'usr-student-1',
      title: 'New Personalized Learning Opportunity',
      message: 'Based on your recent graph traversal reflection, a High-Performance Computing workshop recommendation was generated.',
      type: 'info',
      read: false,
      timestamp: '2024-11-16T09:00:00Z'
    },
    {
      id: 'notif-3',
      userId: 'usr-teacher-1',
      title: 'Pending Portfolio Evidence Review',
      message: 'Alex Chen submitted a CAD parametric model for review and verification.',
      type: 'info',
      read: false,
      timestamp: '2024-11-18T10:00:00Z'
    },
    {
      id: 'notif-4',
      userId: 'usr-parent-1',
      title: 'Quarterly Progress Report Ready',
      message: 'Alex\'s Fall 2024 academic milestones and verified competencies are available for review.',
      type: 'info',
      read: false,
      timestamp: '2024-11-19T08:00:00Z'
    }
  ];

  db = {
    institutions,
    users,
    passwordHashes,
    students,
    academicRecords,
    studentInterests,
    skillRecords,
    studentActivities,
    studentReflections,
    developmentGoals,
    recommendations,
    transferRequests,
    auditLogs,
    notifications
  };

  saveDatabase();
}
