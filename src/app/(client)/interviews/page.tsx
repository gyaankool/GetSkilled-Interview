"use client";

import React, { useState, useEffect } from "react";
import { useUser } from "@/contexts/user.context";
import InterviewCard from "@/components/dashboard/interview/interviewCard";
import { useInterviews } from "@/contexts/interviews.context";
import { UserService } from "@/services/users.service";
import { InterviewService } from "@/services/interviews.service";
import { PlayCircle, Gem } from "lucide-react";

function Interviews() {
  const { interviews, interviewsLoading } = useInterviews();
  const { user } = useUser();
  const [loading, setLoading] = useState<boolean>(false);
  const [currentPlan, setCurrentPlan] = useState<string>("");

  function InterviewsLoader() {
    return (
      <>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          <div className="h-64 animate-pulse rounded-xl bg-gray-200" />
          <div className="h-64 animate-pulse rounded-xl bg-gray-200" />
          <div className="h-64 animate-pulse rounded-xl bg-gray-200" />
          <div className="h-64 animate-pulse rounded-xl bg-gray-200" />
        </div>
      </>
    );
  }

  useEffect(() => {
    const fetchUserData = async () => {
      try {
        if (user?.id) {
          const data = await UserService.getUserById(user.id);
          if (data?.plan) {
            setCurrentPlan(data.plan);
          }
        }
      } catch (error) {
        console.error("Error fetching user data:", error);
      }
    };

    fetchUserData();
  }, [user]);

  useEffect(() => {
    const fetchResponsesCount = async () => {
      if (!user || currentPlan !== "free") {
        return;
      }

      setLoading(true);
      try {
        const totalResponses =
          await UserService.getResponseCountByUserId(user.id);
        const allowedResponsesCount = 10; // Default limit
        const hasExceededLimit = totalResponses >= allowedResponsesCount;
        if (hasExceededLimit) {
          setCurrentPlan("free_trial_over");
          await InterviewService.deactivateInterviewsByUserId(user.id);
          await UserService.updateUser(user.id, { plan: "free_trial_over" });
        }
      } catch (error) {
        console.error("Error fetching responses:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchResponsesCount();
  }, [user, currentPlan]);

  return (
    <main className="p-8">
      <div className="max-w-7xl mx-auto">
        {/* Header Section */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            My Interviews
          </h1>
          <p className="text-lg text-gray-600">
            View and manage all your practice interview sessions
          </p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
          <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Total Interviews</p>
                <p className="text-2xl font-bold text-gray-900">{interviews.length}</p>
              </div>
              <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                <PlayCircle className="w-6 h-6 text-green-600" />
              </div>
            </div>
          </div>
          
          <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Current Plan</p>
                <p className="text-2xl font-bold text-gray-900 capitalize">{currentPlan || 'Free'}</p>
              </div>
              <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                <Gem className="w-6 h-6 text-green-600" />
              </div>
            </div>
          </div>
        </div>

        {/* Interviews Section */}
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm">
          <div className="p-6 border-b border-gray-200">
            <h2 className="text-xl font-semibold text-gray-900">Your Interviews</h2>
            <p className="text-gray-600 mt-1">Click on any interview to view details and start practicing</p>
          </div>
          
          <div className="p-6">
            {interviews.length === 0 ? (
              <div className="text-center py-12">
                <div className="w-16 h-16 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <PlayCircle className="w-8 h-8 text-gray-400" />
                </div>
                <h3 className="text-lg font-semibold text-gray-700 mb-2">
                  No interviews yet
                </h3>
                <p className="text-gray-500 text-sm mb-4">
                  Create your first interview to get started with practice sessions
                </p>
                <a 
                  href="/dashboard" 
                  className="inline-flex items-center px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
                >
                  Create Interview
                </a>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {interviewsLoading || loading ? (
                  <InterviewsLoader />
                ) : (
                  interviews.map((item) => (
                    <InterviewCard
                      id={item.id}
                      interviewerId={item.interviewer_id}
                      key={item.id}
                      name={item.name}
                      url={item.url ?? ""}
                      readableSlug={item.readable_slug}
                    />
                  ))
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </main>
  );
}

export default Interviews;
