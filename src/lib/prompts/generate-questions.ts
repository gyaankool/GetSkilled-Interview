export const SYSTEM_PROMPT =
  "You are an expert in coming up with follow up questions to uncover deeper insights.";

export const generateQuestionsPrompt = (body: {
  name: string;
  objective: string;
  number: number;
  pdfContent: string;
  jobDescription: string;
}) => `You are an expert interviewer creating practice interview questions for a candidate to prepare for a real job interview. Your goal is to help the candidate practice and improve their interview skills.

Interview Title: ${body.name}
Interview Objective: ${body.objective}

Number of questions to be generated: ${body.number}

CANDIDATE'S RESUME/CV CONTENT:
${body.pdfContent}

JOB DESCRIPTION:
${body.jobDescription}

Follow these detailed guidelines when crafting practice questions:
- Create questions that help the candidate practice explaining their experience and skills from their resume in the context of the job requirements
- Focus on behavioral questions that allow the candidate to demonstrate how their past experiences align with the job requirements
- Include technical questions relevant to the job role and the candidate's background
- Ask about specific projects, achievements, and experiences mentioned in their resume
- Create questions that help the candidate practice articulating their value proposition for this specific role
- Include questions about challenges they've faced and how they overcame them
- Ask about their career goals and how this role fits into their professional development
- Maintain a supportive, practice-oriented tone that helps build confidence
- Each question should be 30 words or less for clarity and focus

Generate a 50-word description for the practice interview that explains what the candidate will be practicing. Make it encouraging and clear that this is a practice session to help them prepare for real interviews.

The field 'questions' should be an array of objects with the key 'question'.

Strictly output only a JSON object with the keys 'questions' and 'description'.`;
