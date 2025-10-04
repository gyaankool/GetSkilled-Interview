"use client";

import {
  ArrowUpRightSquareIcon,
  AlarmClockIcon,
  XCircleIcon,
  CheckCircleIcon,
} from "lucide-react";
import React, { useState, useEffect, useRef } from "react";
import { Card, CardHeader, CardTitle } from "../ui/card";
import { Button } from "../ui/button";
import { useResponses } from "@/contexts/responses.context";
import Image from "next/image";
import axios from "axios";
import { RetellWebClient } from "retell-client-js-sdk";
import MiniLoader from "../loaders/mini-loader/miniLoader";
import { toast } from "sonner";
import { isLightColor, testEmail } from "@/lib/utils";
import { ResponseService } from "@/services/responses.service";
import { Interview } from "@/types/interview";
import { FeedbackData } from "@/types/response";
import { FeedbackService } from "@/services/feedback.service";
import { FeedbackForm } from "@/components/call/feedbackForm";
import {
  TabSwitchWarning,
  useTabSwitchPrevention,
} from "./tabSwitchPrevention";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { InterviewerService } from "@/services/interviewers.service";

const webClient = new RetellWebClient();

type InterviewProps = {
  interview: Interview;
};

type registerCallResponseType = {
  data: {
    registerCallResponse: {
      call_id: string;
      access_token: string;
    };
  };
};

type transcriptType = {
  role: string;
  content: string;
};

function Call({ interview }: InterviewProps) {
  const { createResponse } = useResponses();
  const [lastInterviewerResponse, setLastInterviewerResponse] =
    useState<string>("");
  const [lastUserResponse, setLastUserResponse] = useState<string>("");
  const [activeTurn, setActiveTurn] = useState<string>("");
  const [Loading, setLoading] = useState(false);
  const [isStarted, setIsStarted] = useState(false);
  const [isEnded, setIsEnded] = useState(false);
  const [isCalling, setIsCalling] = useState(false);
  const [email, setEmail] = useState<string>("");
  const [name, setName] = useState<string>("");
  const [isValidEmail, setIsValidEmail] = useState<boolean>(false);
  const [isOldUser, setIsOldUser] = useState<boolean>(false);
  const [callId, setCallId] = useState<string>("");
  const { tabSwitchCount } = useTabSwitchPrevention();
  const [isFeedbackSubmitted, setIsFeedbackSubmitted] = useState(false);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [interviewerImg, setInterviewerImg] = useState("");
  const [interviewTimeDuration, setInterviewTimeDuration] =
    useState<string>("1");
  const [time, setTime] = useState(0);
  const [currentTimeDuration, setCurrentTimeDuration] = useState<string>("0");

  const lastUserResponseRef = useRef<HTMLDivElement | null>(null);

  const handleFeedbackSubmit = async (
    formData: Omit<FeedbackData, "interview_id">,
  ) => {
    try {
      const result = await FeedbackService.submitFeedback({
        ...formData,
        interview_id: interview.id,
      });

      if (result) {
        toast.success("Thank you for your feedback!");
        setIsFeedbackSubmitted(true);
        setIsDialogOpen(false);
      } else {
        toast.error("Failed to submit feedback. Please try again.");
      }
    } catch (error) {
      console.error("Error submitting feedback:", error);
      toast.error("An error occurred. Please try again later.");
    }
  };

  useEffect(() => {
    if (lastUserResponseRef.current) {
      const { current } = lastUserResponseRef;
      current.scrollTop = current.scrollHeight;
    }
  }, [lastUserResponse]);

  useEffect(() => {
    let intervalId: any;
    if (isCalling) {
      // setting time from 0 to 1 every 10 milisecond using javascript setInterval method
      intervalId = setInterval(() => setTime(time + 1), 10);
    }
    setCurrentTimeDuration(String(Math.floor(time / 100)));
    if (Number(currentTimeDuration) == Number(interviewTimeDuration) * 60) {
      webClient.stopCall();
      setIsEnded(true);
    }

    return () => clearInterval(intervalId);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isCalling, time, currentTimeDuration]);

  useEffect(() => {
    if (testEmail(email)) {
      setIsValidEmail(true);
    }
  }, [email]);

  useEffect(() => {
    webClient.on("call_started", () => {
      console.log("Call started");
      setIsCalling(true);
    });

    webClient.on("call_ended", () => {
      console.log("Call ended");
      setIsCalling(false);
      setIsEnded(true);
    });

    webClient.on("agent_start_talking", () => {
      setActiveTurn("agent");
    });

    webClient.on("agent_stop_talking", () => {
      // Optional: Add any logic when agent stops talking
      setActiveTurn("user");
    });

    webClient.on("error", (error) => {
      console.error("An error occurred:", error);
      webClient.stopCall();
      setIsEnded(true);
      setIsCalling(false);
    });

    webClient.on("update", (update) => {
      if (update.transcript) {
        const transcripts: transcriptType[] = update.transcript;
        const roleContents: { [key: string]: string } = {};

        transcripts.forEach((transcript) => {
          roleContents[transcript?.role] = transcript?.content;
        });

        setLastInterviewerResponse(roleContents["agent"]);
        setLastUserResponse(roleContents["user"]);
      }
      //TODO: highlight the newly uttered word in the UI
    });

    return () => {
      // Clean up event listeners
      webClient.removeAllListeners();
    };
  }, []);

  const onEndCallClick = async () => {
    if (isStarted) {
      setLoading(true);
      webClient.stopCall();
      setIsEnded(true);
      setLoading(false);
    } else {
      setIsEnded(true);
    }
  };

  const startConversation = async () => {
    const data = {
      // Interview basics
      mins: interview?.time_duration,
      objective: interview?.objective,
      interview_name: interview?.name,
      
      // Candidate information
      candidate_name: name || "not provided",
      
      // Resume content for personalized questions
      resume_content: interview?.pdf_content || "No resume provided",
      
      // Job description for context
      job_description: interview?.job_description || "No job description provided",
      
      // Generated questions for the AI to ask
      questions: interview?.questions.map((q) => q.question).join("\n"),
      
      // Interviewer personality context
      interviewer_type: Number(interview?.interviewer_id) === 3 ? "technical" : "behavioral",
      interviewer_focus: Number(interview?.interviewer_id) === 3 
        ? "Focus on technical skills, problem-solving, and software engineering concepts" 
        : "Focus on behavioral questions, soft skills, and cultural fit",
      
      // Interview context
      interview_context: `This is a practice interview for the position: ${interview?.job_description || "Software Engineer"}. The candidate's resume shows: ${interview?.pdf_content || "No resume content available"}. Use this information to ask relevant follow-up questions and provide personalized feedback.`,
      
      // CRITICAL: Override customer support behavior
      role_override: "You are conducting a PRACTICE INTERVIEW, NOT customer support. Ask interview questions based on the resume and job description provided.",
      interview_mode: "PRACTICE_INTERVIEW",
      not_customer_support: "This is NOT customer support. You are an interviewer asking questions about the candidate's resume and experience."
    };
    setLoading(true);

    const oldUserEmails: string[] = (
      await ResponseService.getAllEmails(interview.id)
    ).map((item) => item.email);
    const OldUser =
      oldUserEmails.includes(email) ||
      (interview?.respondents && !interview?.respondents.includes(email));

    if (OldUser) {
      setIsOldUser(true);
    } else {
      const registerCallResponse: registerCallResponseType = await axios.post(
        "/api/register-call",
        { dynamic_data: data, interviewer_id: interview?.interviewer_id },
      );
      if (registerCallResponse.data.registerCallResponse.access_token) {
        await webClient
          .startCall({
            accessToken:
              registerCallResponse.data.registerCallResponse.access_token,
          })
          .catch(console.error);
        setIsCalling(true);
        setIsStarted(true);

        setCallId(registerCallResponse?.data?.registerCallResponse?.call_id);

        const response = await createResponse({
          interview_id: interview.id,
          call_id: registerCallResponse.data.registerCallResponse.call_id,
          email: email,
          name: name,
        });
      } else {
        console.log("Failed to register call");
      }
    }

    setLoading(false);
  };

  useEffect(() => {
    if (interview?.time_duration) {
      setInterviewTimeDuration(interview?.time_duration);
    }
  }, [interview]);

  useEffect(() => {
    const fetchInterviewer = async () => {
      const interviewer = await InterviewerService.getInterviewer(
        interview.interviewer_id,
      );
      setInterviewerImg(interviewer.image);
    };
    fetchInterviewer();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [interview.interviewer_id]);

  useEffect(() => {
    if (isEnded) {
      const updateInterview = async () => {
        await ResponseService.saveResponse(
          { is_ended: true, tab_switch_count: tabSwitchCount },
          callId,
        );
      };

      updateInterview();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isEnded]);

  return (
    <div className="flex justify-center items-center min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">
      {isStarted && <TabSwitchWarning />}
      <div className="bg-white rounded-2xl md:w-[90%] w-[95%] shadow-xl border border-gray-200">
        <Card className="h-[90vh] rounded-2xl border-0 shadow-none">
          <div className="h-full flex flex-col">
            {/* Progress Bar */}
            <div className="p-6 pb-4">
              <div className="w-full h-2 bg-gray-200 rounded-full overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-blue-600 to-indigo-600 rounded-full transition-all duration-300"
                  style={{
                    width: isEnded
                      ? "100%"
                      : `${
                          (Number(currentTimeDuration) /
                            (Number(interviewTimeDuration) * 60)) *
                          100
                        }%`,
                  }}
                />
              </div>
            </div>
            {/* Header */}
            <div className="px-6 pb-4 text-center">
              {!isEnded && (
                <h1 className="text-2xl font-bold text-gray-900 mb-2">
                  {interview?.name}
                </h1>
              )}
              {!isEnded && (
                <div className="flex items-center justify-center gap-2 text-gray-600">
                  <AlarmClockIcon className="w-4 h-4" />
                  <span className="text-sm">
                    Expected duration: <span className="font-semibold text-blue-600">{interviewTimeDuration} mins</span> or less
                  </span>
                </div>
              )}
            </div>
            {/* Pre-Interview Form */}
            {!isStarted && !isEnded && !isOldUser && (
              <div className="flex-1 flex items-center justify-center p-6">
                <div className="bg-white border border-gray-200 rounded-2xl p-8 max-w-md w-full shadow-sm">
                  {interview?.logo_url && (
                    <div className="flex justify-center mb-6">
                      <Image
                        src={interview?.logo_url}
                        alt="Logo"
                        className="h-12 w-auto"
                        width={120}
                        height={120}
                      />
                    </div>
                  )}
                  
                  <div className="text-center mb-6">
                    <h2 className="text-xl font-semibold text-gray-900 mb-3">
                      Ready to Start?
                    </h2>
                    <div className="text-sm text-gray-600 space-y-2">
                      <p>{interview?.description}</p>
                      <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 mt-4">
                        <p className="text-sm font-medium text-blue-800">
                          Ensure your volume is up and grant microphone access when prompted
                        </p>
                        <p className="text-sm text-blue-700 mt-1">
                          Please make sure you are in a quiet environment
                        </p>
                        <p className="text-sm text-blue-700">
                          Note: Tab switching will be recorded
                        </p>
                      </div>
                    </div>
                  </div>
                  
                  {!interview?.is_anonymous && (
                    <div className="space-y-4 mb-6">
                      <div>
                        <input
                          value={email}
                          className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
                          placeholder="Enter your email address"
                          onChange={(e) => setEmail(e.target.value)}
                        />
                      </div>
                      <div>
                        <input
                          value={name}
                          className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent text-sm"
                          placeholder="Enter your first name"
                          onChange={(e) => setName(e.target.value)}
                        />
                      </div>
                    </div>
                  )}
                  
                  <div className="flex gap-3">
                    <Button
                      className="flex-1 h-12 bg-gradient-to-r from-green-600 to-green-700 hover:from-green-700 hover:to-green-800 text-white font-medium rounded-lg"
                      disabled={
                        Loading ||
                        (!interview?.is_anonymous && (!isValidEmail || !name))
                      }
                      onClick={startConversation}
                    >
                      {!Loading ? "Start Interview" : <MiniLoader />}
                    </Button>
                    
                    <AlertDialog>
                      <AlertDialogTrigger
                        className="px-6 h-12 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 font-medium"
                        disabled={Loading}
                      >
                        Exit
                      </AlertDialogTrigger>
                      <AlertDialogContent>
                        <AlertDialogHeader>
                          <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                          <AlertDialogDescription>
                            You will exit the interview without starting.
                          </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                          <AlertDialogCancel>Cancel</AlertDialogCancel>
                          <AlertDialogAction
                            className="bg-red-600 hover:bg-red-700"
                            onClick={async () => {
                              await onEndCallClick();
                            }}
                          >
                            Exit Interview
                          </AlertDialogAction>
                        </AlertDialogFooter>
                      </AlertDialogContent>
                    </AlertDialog>
                  </div>
                </div>
              </div>
            )}
            {/* Active Interview */}
            {isStarted && !isEnded && !isOldUser && (
              <div className="flex-1 flex p-6">
                <div className="flex-1 grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Interviewer Side */}
                  <div className="flex flex-col">
                    <div className="flex-1 bg-gray-50 rounded-xl p-6 mb-4">
                      <div className="h-full flex flex-col justify-center">
                        <div className="text-lg text-gray-800 leading-relaxed mb-6">
                          {lastInterviewerResponse || "The interviewer is ready to begin..."}
                        </div>
                      </div>
                    </div>
                    <div className="flex flex-col items-center">
                      <div className={`w-20 h-20 rounded-full overflow-hidden border-4 transition-all duration-300 ${
                        activeTurn === "agent" 
                          ? "border-blue-500 shadow-lg shadow-blue-200" 
                          : "border-gray-200"
                      }`}>
                        <Image
                          src={interviewerImg}
                          alt="Interviewer"
                          width={80}
                          height={80}
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <div className="mt-3 text-sm font-medium text-gray-700">AI Interviewer</div>
                      {activeTurn === "agent" && (
                        <div className="mt-1 text-xs text-blue-600 font-medium">Speaking...</div>
                      )}
                    </div>
                  </div>

                  {/* User Side */}
                  <div className="flex flex-col">
                    <div className="flex-1 bg-blue-50 rounded-xl p-6 mb-4">
                      <div 
                        ref={lastUserResponseRef}
                        className="h-full flex flex-col justify-center overflow-y-auto"
                      >
                        <div className="text-lg text-gray-800 leading-relaxed">
                          {lastUserResponse || "Your responses will appear here..."}
                        </div>
                      </div>
                    </div>
                    <div className="flex flex-col items-center">
                      <div className={`w-20 h-20 rounded-full overflow-hidden border-4 transition-all duration-300 ${
                        activeTurn === "user" 
                          ? "border-green-500 shadow-lg shadow-green-200" 
                          : "border-gray-200"
                      }`}>
                        <Image
                          src="/user-icon.png"
                          alt="You"
                          width={80}
                          height={80}
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <div className="mt-3 text-sm font-medium text-gray-700">You</div>
                      {activeTurn === "user" && (
                        <div className="mt-1 text-xs text-green-600 font-medium">Your turn to speak</div>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            )}
            {/* End Interview Button */}
            {isStarted && !isEnded && !isOldUser && (
              <div className="px-6 pb-6">
                <AlertDialog>
                  <AlertDialogTrigger 
                    className="w-full bg-red-50 border border-red-200 text-red-700 h-12 rounded-lg hover:bg-red-100 transition-colors font-medium flex items-center justify-center gap-2"
                    disabled={Loading}
                  >
                    <XCircleIcon className="w-5 h-5" />
                    End Interview
                  </AlertDialogTrigger>
                  <AlertDialogContent>
                    <AlertDialogHeader>
                      <AlertDialogTitle>End Interview?</AlertDialogTitle>
                      <AlertDialogDescription>
                        This action cannot be undone. The interview will be ended and your progress will be saved.
                      </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel>Continue Interview</AlertDialogCancel>
                      <AlertDialogAction
                        className="bg-red-600 hover:bg-red-700"
                        onClick={async () => {
                          await onEndCallClick();
                        }}
                      >
                        End Interview
                      </AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
              </div>
            )}

            {/* Interview Completed */}
            {isEnded && !isOldUser && (
              <div className="flex-1 flex items-center justify-center p-6">
                <div className="bg-white border border-gray-200 rounded-2xl p-8 max-w-md w-full shadow-sm text-center">
                  <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
                    <CheckCircleIcon className="w-8 h-8 text-green-600" />
                  </div>
                  
                  <h2 className="text-2xl font-bold text-gray-900 mb-4">
                    Interview Complete!
                  </h2>
                  
                  <p className="text-gray-600 mb-6">
                    {isStarted
                      ? "Thank you for taking the time to participate in this interview. Your responses have been recorded and will be analyzed."
                      : "Thank you very much for considering this opportunity."}
                  </p>
                  
                  <p className="text-sm text-gray-500 mb-6">
                    You can close this tab now.
                  </p>

                  {!isFeedbackSubmitted && (
                    <AlertDialog
                      open={isDialogOpen}
                      onOpenChange={setIsDialogOpen}
                    >
                      <AlertDialogTrigger 
                        className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white h-12 rounded-lg font-medium transition-all"
                        onClick={() => setIsDialogOpen(true)}
                      >
                        Provide Feedback
                      </AlertDialogTrigger>
                      <AlertDialogContent>
                        <FeedbackForm
                          email={email}
                          onSubmit={handleFeedbackSubmit}
                        />
                      </AlertDialogContent>
                    </AlertDialog>
                  )}
                </div>
              </div>
            )}
            {/* Already Responded */}
            {isOldUser && (
              <div className="flex-1 flex items-center justify-center p-6">
                <div className="bg-white border border-gray-200 rounded-2xl p-8 max-w-md w-full shadow-sm text-center">
                  <div className="w-16 h-16 bg-yellow-100 rounded-full flex items-center justify-center mx-auto mb-6">
                    <CheckCircleIcon className="w-8 h-8 text-yellow-600" />
                  </div>
                  
                  <h2 className="text-2xl font-bold text-gray-900 mb-4">
                    Already Participated
                  </h2>
                  
                  <p className="text-gray-600 mb-6">
                    You have already responded in this interview or you are not eligible to respond. Thank you for your interest!
                  </p>
                  
                  <p className="text-sm text-gray-500">
                    You can close this tab now.
                  </p>
                </div>
              </div>
            )}
          </div>
        </Card>
      </div>
    </div>
  );
}

export default Call;
