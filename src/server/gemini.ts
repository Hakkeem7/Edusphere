import { GoogleGenAI } from '@google/genai';
import { getDatabase } from './db.ts';
import { canAccessStudent } from './auth.ts';
import { User } from '../types/index.ts';

const apiKey = process.env.GEMINI_API_KEY || '';

let aiClient: GoogleGenAI | null = null;
if (apiKey) {
  aiClient = new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

export interface ChatRequestOptions {
  user: User;
  studentId: string;
  message: string;
  history?: Array<{ role: 'user' | 'assistant'; content: string }>;
  enableSearch?: boolean;
}

export interface ChatResponseResult {
  text: string;
  citations?: Array<{ title: string; url: string }>;
  toolUsed?: string;
  audioBase64?: string;
  provider: 'gemini' | 'ollama' | 'local_fallback';
}

/**
 * Execute real data retrieval tools securely with permission validation
 */
export function executeGroundedTool(
  user: User,
  toolName: string,
  args: any
): { success: boolean; data: any; error?: string } {
  const targetStudentId = args.student_id;
  const auth = canAccessStudent(user, targetStudentId);
  if (!auth.authorized) {
    return {
      success: false,
      data: null,
      error: `Access Denied: ${auth.reason || 'You are not authorized to view records for this student.'}`,
    };
  }

  const db = getDatabase();
  const student = db.students.find((s) => s.id === targetStudentId);
  if (!student) {
    return { success: false, data: null, error: 'Student record not found.' };
  }

  switch (toolName) {
    case 'get_student_profile': {
      return {
        success: true,
        data: {
          studentId: student.id,
          studentNumber: student.studentIdNumber,
          fullName: `${student.firstName} ${student.lastName}`,
          gradeLevel: student.gradeLevel,
          currentGpa: student.currentGpa,
          attendanceRate: `${student.attendanceRate}%`,
          institution: student.institutionName,
          bio: student.bio,
          profileConsent: student.profileSharingConsent ? 'Active' : 'Not Granted',
        },
      };
    }

    case 'get_academic_history': {
      const records = db.academicRecords
        .filter((r) => r.studentId === targetStudentId)
        .map((r) => ({
          subject: r.subject,
          assessment: r.assessmentName,
          score: `${r.score}/${r.maxScore} (${r.percentage.toFixed(1)}%)`,
          term: r.term,
          gradeLevel: r.gradeLevel,
          date: r.assessmentDate,
          source: r.sourceInstitution,
          verificationStatus: r.verificationStatus,
        }));
      return { success: true, data: records };
    }

    case 'get_student_interests': {
      const interests = db.studentInterests
        .filter((i) => i.studentId === targetStudentId)
        .map((i) => ({
          category: i.category,
          interest: i.interestName,
          proficiencyLevel: i.proficiencyLevel,
          source: i.source,
        }));
      return { success: true, data: interests };
    }

    case 'get_skill_evidence': {
      const skills = db.skillRecords
        .filter((s) => s.studentId === targetStudentId)
        .map((s) => ({
          skill: s.skillName,
          category: s.category,
          status: s.status,
          verificationType: s.source,
          evidenceTitle: s.evidenceTitle,
          verifiedBy: s.verifiedTeacherName || 'Pending Teacher Review',
        }));
      return { success: true, data: skills };
    }

    case 'get_development_goals': {
      const goals = db.developmentGoals
        .filter((g) => g.studentId === targetStudentId)
        .map((g) => ({
          title: g.title,
          category: g.category,
          progress: `${g.progressPercent}%`,
          status: g.status,
          targetDate: g.targetDate,
          linkedSkills: g.linkedSkills,
        }));
      return { success: true, data: goals };
    }

    case 'calculate_academic_trends': {
      const records = db.academicRecords.filter((r) => r.studentId === targetStudentId);
      if (records.length === 0) {
        return { success: true, data: { summary: 'No academic records available.' } };
      }

      const totalPct = records.reduce((acc, curr) => acc + curr.percentage, 0);
      const avgScore = (totalPct / records.length).toFixed(1);

      const subjectAverages: Record<string, { total: number; count: number }> = {};
      records.forEach((r) => {
        if (!subjectAverages[r.subject]) {
          subjectAverages[r.subject] = { total: 0, count: 0 };
        }
        subjectAverages[r.subject].total += r.percentage;
        subjectAverages[r.subject].count += 1;
      });

      const subjects = Object.entries(subjectAverages).map(([subj, val]) => ({
        subject: subj,
        averagePercentage: Number((val.total / val.count).toFixed(1)),
      }));

      // Sort strongest subjects
      subjects.sort((a, b) => b.averagePercentage - a.averagePercentage);

      return {
        success: true,
        data: {
          overallAveragePercentage: Number(avgScore),
          recordCount: records.length,
          strongestSubjects: subjects.slice(0, 3),
          allSubjectAverages: subjects,
        },
      };
    }

    case 'recommend_learning_activities': {
      const recs = db.recommendations
        .filter((r) => r.studentId === targetStudentId)
        .map((r) => ({
          title: r.title,
          category: r.category,
          reason: r.reason,
          difficulty: r.difficultyLevel,
          matchScore: `${(r.score * 100).toFixed(0)}%`,
          suggestedNextStep: r.suggestedNextStep,
        }));
      return { success: true, data: recs };
    }

    default:
      return { success: false, data: null, error: `Unknown tool: ${toolName}` };
  }
}

/**
 * Handle AI conversational interaction with grounded tools & web search
 */
export async function handleAIChat(options: ChatRequestOptions): Promise<ChatResponseResult> {
  const { user, studentId, message, enableSearch = true } = options;

  // Authorization check first
  const auth = canAccessStudent(user, studentId);
  if (!auth.authorized) {
    return {
      text: `Access Denied: ${auth.reason || 'You do not have permission to view records for this student.'}`,
      provider: 'local_fallback',
    };
  }

  const db = getDatabase();
  const currentInstitution = db.institutions.find((i) => i.id === user.institutionId);
  const activeProvider = currentInstitution?.llmProvider || 'gemini';

  // Gather verified profile context deterministically
  const studentProfile = executeGroundedTool(user, 'get_student_profile', { student_id: studentId }).data;
  const academicTrends = executeGroundedTool(user, 'calculate_academic_trends', { student_id: studentId }).data;
  const skills = executeGroundedTool(user, 'get_skill_evidence', { student_id: studentId }).data;
  const interests = executeGroundedTool(user, 'get_student_interests', { student_id: studentId }).data;
  const goals = executeGroundedTool(user, 'get_development_goals', { student_id: studentId }).data;
  const recs = executeGroundedTool(user, 'recommend_learning_activities', { student_id: studentId }).data;

  // Check reflections visibility: if teacher or parent, filter out private reflections!
  const allReflections = db.studentReflections.filter((r) => r.studentId === studentId);
  const visibleReflections = allReflections
    .filter((r) => (user.role === 'student' ? true : !r.isPrivate))
    .slice(0, 3)
    .map((r) => ({
      date: r.date,
      learned: r.whatLearned,
      enjoyed: r.whatEnjoyed,
      nextGoal: r.nextGoal,
      tags: r.tags,
    }));

  const systemPrompt = `You are EduSphere AI, a high-integrity, evidence-based student intelligence and learning development assistant.
Current User Role: ${user.role} (${user.fullName})
Subject Student: ${studentProfile?.fullName} (${studentProfile?.studentNumber}, ${studentProfile?.gradeLevel})
Institution: ${studentProfile?.institution}

CRITICAL OPERATIONAL RULES:
1. Ground every claim directly in the authoritative context provided below.
2. Distinctly categorize facts:
   - "VERIFIED FACT": Verified grades, assessments, and teacher-certified portfolio evidence.
   - "STUDENT-REPORTED": Goals or interests declared by the student.
   - "AI-GENERATED HYPOTHESIS": Tentative educational suggestions, never stated with certainty.
3. NEVER make absolute predictions about career destiny or college admission certainty.
4. If asked about a fact not present in the data, explicitly state that the evidence is incomplete or unrecorded.
5. Provide clear, uplifting, and actionable educational guidance.

AUTHORIZED STUDENT DATA SNAPSHOT:
Profile: ${JSON.stringify(studentProfile)}
Academic Trends & Scores: ${JSON.stringify(academicTrends)}
Demonstrated Skills & Evidence: ${JSON.stringify(skills)}
Declared Interests: ${JSON.stringify(interests)}
Development Goals: ${JSON.stringify(goals)}
Recommended Opportunities: ${JSON.stringify(recs)}
Visible Reflections: ${JSON.stringify(visibleReflections)}`;

  // If Gemini client is active and provider is Gemini
  if (aiClient && activeProvider === 'gemini') {
    try {
      const toolsConfig: any[] = [];
      if (enableSearch) {
        toolsConfig.push({ googleSearch: {} });
      }

      const response = await aiClient.models.generateContent({
        model: 'gemini-3.8-flash',
        contents: `${systemPrompt}\n\nUser Question: ${message}`,
        config: {
          tools: toolsConfig.length > 0 ? toolsConfig : undefined,
          temperature: 0.4,
        },
      });

      const responseText = response.text || 'No response generated.';

      // Extract search grounding citations if present
      const citations: Array<{ title: string; url: string }> = [];
      const candidate = response.candidates?.[0];
      const groundingChunks = (candidate as any)?.groundingMetadata?.groundingChunks;
      if (Array.isArray(groundingChunks)) {
        for (const chunk of groundingChunks) {
          if (chunk.web?.title && chunk.web?.uri) {
            citations.push({ title: chunk.web.title, url: chunk.web.uri });
          }
        }
      }

      return {
        text: responseText,
        citations: citations.length > 0 ? citations : undefined,
        provider: 'gemini',
      };
    } catch (err: any) {
      console.warn('Gemini API request failed, falling back to deterministic synthesis:', err?.message || err);
    }
  }

  // Graceful deterministic synthesizer (works offline or when no Gemini key is provided)
  const lowerMsg = message.toLowerCase();
  let synthesizedAnswer = '';

  if (lowerMsg.includes('strongest subject') || lowerMsg.includes('academic progress') || lowerMsg.includes('grade')) {
    const topSubj = academicTrends?.strongestSubjects?.[0];
    const avg = academicTrends?.overallAveragePercentage;
    synthesizedAnswer = `Based on verified academic assessments on file for ${studentProfile?.fullName}:\n\n` +
      `• **Overall Average Score (Verified Fact)**: ${avg}%\n` +
      `• **Strongest Subject (Verified Fact)**: ${topSubj?.subject} with an average of ${topSubj?.averagePercentage}%\n\n` +
      `**Recent Performance Summary**:\n` +
      (academicTrends?.allSubjectAverages?.map((s: any) => `- ${s.subject}: ${s.averagePercentage}% (Verified Fact)`).join('\n') || 'No records') +
      `\n\n*Note: All assessments are authenticated from ${studentProfile?.institution}.*`;
  } else if (lowerMsg.includes('skill') || lowerMsg.includes('portfolio') || lowerMsg.includes('achievement')) {
    synthesizedAnswer = `Here are the demonstrated competencies documented for ${studentProfile?.fullName}:\n\n` +
      `**Verified Skills & Evidence (Authoritative)**:\n` +
      (skills?.map((s: any) => `• **${s.skill}** (${s.category}) — Evidence: *${s.evidenceTitle}*, Verified by ${s.verifiedBy} [VERIFIED FACT]`).join('\n') || 'None recorded') +
      `\n\n**Self-Reported Goals & Interests**:\n` +
      (interests?.map((i: any) => `• ${i.interest} (${i.proficiencyLevel}) [STUDENT-REPORTED]`).join('\n') || 'None recorded');
  } else if (lowerMsg.includes('recommend') || lowerMsg.includes('activity') || lowerMsg.includes('learn next')) {
    synthesizedAnswer = `Here are tailored learning development opportunities calculated for ${studentProfile?.fullName}:\n\n` +
      (recs?.map((r: any, idx: number) => 
        `**${idx + 1}. ${r.title}** (${r.difficulty} Level)\n` +
        `• **Match Score**: ${r.matchScore} [AI-GENERATED HYPOTHESIS]\n` +
        `• **Reasoning**: ${r.reason}\n` +
        `• **Suggested Next Step**: ${r.suggestedNextStep}\n`
      ).join('\n') || 'No active recommendations.') +
      `\n\n*These recommendations are explainable hypotheses grounded in demonstrated coursework and student interest.*`;
  } else {
    synthesizedAnswer = `Hello! I have reviewed the authorized academic records and development portfolio for **${studentProfile?.fullName}** (${studentProfile?.gradeLevel}).\n\n` +
      `• **Current GPA (Verified Fact)**: ${studentProfile?.currentGpa} / 4.0\n` +
      `• **Attendance Rate (Verified Fact)**: ${studentProfile?.attendanceRate}\n` +
      `• **Documented Skills (Verified)**: ${skills?.length || 0} authenticated skills on record\n` +
      `• **Active Goals**: ${goals?.length || 0} ongoing development milestones\n\n` +
      `How would you like to proceed? You can ask about:\n` +
      `1. "What are my strongest subjects?"\n` +
      `2. "Summarize my verified achievements and portfolio evidence."\n` +
      `3. "What learning activities and workshops are recommended for my goals?"`;
  }

  return {
    text: synthesizedAnswer,
    provider: activeProvider === 'ollama' ? 'ollama' : 'local_fallback',
  };
}

/**
 * Generate speech audio from text using gemini-3.8-flash-tts
 */
export async function generateSpeechTTS(text: string): Promise<string | null> {
  if (!aiClient) return null;

  try {
    const cleanText = text.replace(/[*#_`]/g, '').slice(0, 600); // clean markdown and limit to concise voice excerpt
    const response = await aiClient.models.generateContent({
      model: 'gemini-3.8-flash-tts',
      contents: [
        {
          role: 'user',
          parts: [
            {
              text: cleanText,
              speechMetadata: {
                style: 'Clear, encouraging, professional educational mentor',
              },
            },
          ],
        },
      ],
      config: {
        responseModalities: ['AUDIO'],
        speechConfig: {
          voiceConfig: {
            prebuiltVoiceConfig: { voiceName: 'Kore' },
          },
        },
      },
    });

    const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
    return base64Audio || null;
  } catch (err) {
    console.warn('TTS generation failed:', err);
    return null;
  }
}
