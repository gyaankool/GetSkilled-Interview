import { logger } from "@/lib/logger";
import { InterviewerService } from "@/services/interviewers.service";
import { NextResponse } from "next/server";
import Retell from "retell-sdk";

const retellClient = new Retell({
  apiKey: process.env.RETELL_API_KEY || "",
});

export async function POST(req: Request, res: Response) {
  try {
    logger.info("register-call request received");

    // Check if Retell API key is configured
    if (!process.env.RETELL_API_KEY) {
      logger.error("RETELL_API_KEY is not configured");

      return NextResponse.json(
        { error: "Retell API key not configured" },
        { status: 500 }
      );
    }

    const body = await req.json();
    logger.info("Request body:", body);

    const interviewerId = body.interviewer_id;
    if (!interviewerId) {
      logger.error("No interviewer_id provided");

      return NextResponse.json(
        { error: "interviewer_id is required" },
        { status: 400 }
      );
    }

    const interviewer = await InterviewerService.getInterviewer(interviewerId);
    logger.info("Interviewer found:", interviewer);

    if (!interviewer) {
      logger.error("Interviewer not found for ID:", interviewerId);

      return NextResponse.json(
        { error: "Interviewer not found" },
        { status: 404 }
      );
    }

    if (!interviewer.agent_id) {
      logger.error("Interviewer missing agent_id:", interviewer);

      return NextResponse.json(
        { error: "Interviewer missing agent_id" },
        { status: 400 }
      );
    }

    // Convert dynamic_data to string format for Retell AI
    const dynamicVariables: Record<string, string> = {};
    if (body.dynamic_data) {
      Object.keys(body.dynamic_data).forEach(key => {
        const value = body.dynamic_data[key];
        if (Array.isArray(value)) {
          dynamicVariables[key] = value.join('\n');
        } else {
          dynamicVariables[key] = String(value);
        }
      });
    }

    // Add explicit interview mode instruction
    dynamicVariables.system_instruction = `CRITICAL: You are conducting a PRACTICE INTERVIEW, NOT customer support. Your role is to ask interview questions based on the candidate's resume and job description. Do NOT act as customer support. Ask the questions provided and conduct a professional interview.`;

    // Log the dynamic variables being sent to Retell AI
    logger.info("Dynamic variables being sent to Retell AI:", {
      interviewer_name: interviewer.name,
      interviewer_type: dynamicVariables.interviewer_type,
      has_resume_content: !!dynamicVariables.resume_content,
      has_job_description: !!dynamicVariables.job_description,
      questions_count: dynamicVariables.questions ? dynamicVariables.questions.split('\n').length : 0,
      interview_context: dynamicVariables.interview_context?.substring(0, 100) + "...",
      system_instruction: dynamicVariables.system_instruction
    });

    // Log actual content for debugging
    logger.info("RESUME CONTENT SENT TO AGENT:", dynamicVariables.resume_content?.substring(0, 200) + "...");
    logger.info("JOB DESCRIPTION SENT TO AGENT:", dynamicVariables.job_description?.substring(0, 200) + "...");
    logger.info("QUESTIONS SENT TO AGENT:", dynamicVariables.questions?.substring(0, 300) + "...");
    logger.info("FULL DYNAMIC VARIABLES:", JSON.stringify(dynamicVariables, null, 2));

    const registerCallResponse = await retellClient.call.createWebCall({
      agent_id: interviewer.agent_id,
      retell_llm_dynamic_variables: dynamicVariables,
    });

    logger.info("Call registered successfully:", registerCallResponse);

    return NextResponse.json(
      {
        registerCallResponse,
      },
      { status: 200 },
    );
  } catch (error) {
    logger.error("Error in register-call:", error instanceof Error ? error.message : String(error));

    return NextResponse.json(
      { error: "Internal server error", details: error instanceof Error ? error.message : "Unknown error" },
      { status: 500 }
    );
  }
}
