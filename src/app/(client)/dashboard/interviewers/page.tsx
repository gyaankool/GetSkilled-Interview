"use client";

import { useInterviewers } from "@/contexts/interviewers.context";
import React from "react";
import InterviewerCard from "@/components/dashboard/interviewer/interviewerCard";

function Interviewers() {
  const { interviewers, interviewersLoading } = useInterviewers();


  function InterviewersLoader() {
    return (
      <>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <div className="h-64 animate-pulse rounded-xl bg-gray-200" />
          <div className="h-64 animate-pulse rounded-xl bg-gray-200" />
          <div className="h-64 animate-pulse rounded-xl bg-gray-200" />
        </div>
      </>
    );
  }

  return (
    <main className="p-8">
      <div className="max-w-7xl mx-auto">
        {/* Header Section */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            AI Interviewers
          </h1>
          <p className="text-lg text-gray-600">
            Choose from our professional AI interviewers to practice your skills
          </p>
        </div>

        {/* Interviewers Grid */}
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm">
          <div className="p-6 border-b border-gray-200">
            <h2 className="text-xl font-semibold text-gray-900">Available Interviewers</h2>
            <p className="text-gray-600 mt-1">Click on any interviewer to learn more about their style</p>
          </div>
          
          <div className="p-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {/* Interviewers display commented out */}
              {/* {!interviewersLoading ? (
                <>
                  {interviewers.map((interviewer) => (
                    <InterviewerCard
                      key={interviewer.id}
                      interviewer={interviewer}
                    />
                  ))}
                </>
              ) : (
                <InterviewersLoader />
              )} */}
              <div className="col-span-full text-center py-12">
                <p className="text-gray-500 text-lg">No interviewers available</p>
                <p className="text-gray-400 text-sm mt-2">Create your own custom interviewer to get started</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}

export default Interviewers;
