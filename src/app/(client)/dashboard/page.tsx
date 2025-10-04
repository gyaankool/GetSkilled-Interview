"use client";

import React, { useState, useEffect } from "react";
import { useUser } from "@/contexts/user.context";
import CreateInterviewCard from "@/components/dashboard/interview/createInterviewCard";
import { UserService } from "@/services/users.service";
import { InterviewService } from "@/services/interviews.service";
import Modal from "@/components/dashboard/Modal";
import { Gem, Plus, PlayCircle } from "lucide-react";

function Dashboard() {
  const { user } = useUser();
  const [loading, setLoading] = useState<boolean>(false);
  const [currentPlan, setCurrentPlan] = useState<string>("");
  const [allowedResponsesCount, setAllowedResponsesCount] =
    useState<number>(10);
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);


  useEffect(() => {
    const fetchUserData = async () => {
      try {
        if (user?.id) {
          const data = await UserService.getUserById(user.id);
          if (data?.plan) {
            setCurrentPlan(data.plan);
            if (data.plan === "free_trial_over") {
              setIsModalOpen(true);
            }
          }
          if (data?.allowed_responses_count) {
            setAllowedResponsesCount(data.allowed_responses_count);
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
  }, [user, currentPlan, allowedResponsesCount]);

  return (
    <main className="p-8">
      <div className="max-w-7xl mx-auto">
        {/* Header Section */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            Dashboard
          </h1>
          <p className="text-lg text-gray-600">
            Get started by creating your first practice interview session
          </p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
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
          
          <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Get Started</p>
                <p className="text-2xl font-bold text-gray-900">Create Interview</p>
              </div>
              <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                <PlayCircle className="w-6 h-6 text-green-600" />
              </div>
            </div>
          </div>
        </div>

        {/* Create Interview Section */}
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm">
          <div className="p-6 border-b border-gray-200">
            <h2 className="text-xl font-semibold text-gray-900">Get Started</h2>
            <p className="text-gray-600 mt-1">Create your first practice interview session</p>
          </div>
          
          <div className="p-6">
            <div className="flex justify-center">
              {currentPlan == "free_trial_over" ? (
                <div className="bg-gray-50 border-2 border-dashed border-gray-300 rounded-xl p-8 text-center max-w-md">
                  <div className="flex flex-col items-center justify-center h-full">
                    <div className="w-16 h-16 bg-gray-200 rounded-full flex items-center justify-center mb-4">
                      <Plus className="w-8 h-8 text-gray-500" />
                    </div>
                    <h3 className="text-lg font-semibold text-gray-700 mb-2">
                      Upgrade Required
                    </h3>
                    <p className="text-gray-500 text-sm">
                      You cannot create any more interviews unless you upgrade
                    </p>
                  </div>
                </div>
              ) : (
                <CreateInterviewCard />
              )}
            </div>
            
            {isModalOpen && (
              <Modal open={isModalOpen} onClose={() => setIsModalOpen(false)}>
                <div className="flex flex-col space-y-6">
                  <div className="flex justify-center">
                    <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center">
                      <Gem className="w-8 h-8 text-white" />
                    </div>
                  </div>
                  <div className="text-center">
                    <h3 className="text-2xl font-bold text-gray-900 mb-2">
                      Upgrade to Pro
                    </h3>
                    <p className="text-gray-600">
                      You have reached your limit for the free trial. Please
                      upgrade to pro to continue using our features.
                    </p>
                  </div>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="bg-gray-50 rounded-lg p-6">
                      <h4 className="text-lg font-semibold text-gray-900 mb-3">Free Plan</h4>
                      <ul className="space-y-2 text-sm text-gray-600">
                        <li className="flex items-center gap-2">
                          <div className="w-1.5 h-1.5 bg-gray-400 rounded-full" />
                          10 Responses
                        </li>
                        <li className="flex items-center gap-2">
                          <div className="w-1.5 h-1.5 bg-gray-400 rounded-full" />
                          Basic Support
                        </li>
                        <li className="flex items-center gap-2">
                          <div className="w-1.5 h-1.5 bg-gray-400 rounded-full" />
                          Limited Features
                        </li>
                      </ul>
                    </div>
                    
                    <div className="bg-gradient-to-br from-blue-50 to-purple-50 border border-blue-200 rounded-lg p-6">
                      <h4 className="text-lg font-semibold text-gray-900 mb-3">Pro Plan</h4>
                      <ul className="space-y-2 text-sm text-gray-600">
                        <li className="flex items-center gap-2">
                          <div className="w-1.5 h-1.5 bg-blue-500 rounded-full" />
                          Flexible Pay-Per-Response
                        </li>
                        <li className="flex items-center gap-2">
                          <div className="w-1.5 h-1.5 bg-blue-500 rounded-full" />
                          Priority Support
                        </li>
                        <li className="flex items-center gap-2">
                          <div className="w-1.5 h-1.5 bg-blue-500 rounded-full" />
                          All Features
                        </li>
                      </ul>
                    </div>
                  </div>
                  
                  <div className="text-center p-4 bg-gray-50 rounded-lg">
                    <p className="text-gray-600">
                      Contact{" "}
                      <span className="font-semibold text-blue-600">founders@folo-up.co</span>{" "}
                      to upgrade your plan.
                    </p>
                  </div>
                </div>
              </Modal>
            )}
          </div>
        </div>
      </div>
    </main>
  );
}

export default Dashboard;
