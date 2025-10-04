"use client";

import React, { useState } from "react";
import { Plus, FileText, Users } from "lucide-react";
import CreateInterviewModal from "@/components/dashboard/interview/createInterviewModal";
import Modal from "@/components/dashboard/Modal";

function CreateInterviewCard() {
  const [open, setOpen] = useState(false);

  return (
    <>
      <div
        className="group bg-white border-2 border-dashed border-gray-300 hover:border-green-400 cursor-pointer transition-all duration-300 rounded-xl p-8 h-64 flex flex-col items-center justify-center hover:shadow-lg hover:scale-[1.02]"
        onClick={() => {
          setOpen(true);
        }}
      >
        <div className="flex flex-col items-center justify-center text-center">
          <div className="w-16 h-16 bg-gradient-to-br from-green-500 to-green-600 rounded-full flex items-center justify-center mb-4 group-hover:scale-110 transition-transform duration-300">
            <Plus className="w-8 h-8 text-white" />
          </div>
          
          <h3 className="text-lg font-semibold text-gray-900 mb-2">
            Create New Interview
          </h3>
          
          <p className="text-sm text-gray-500 mb-4 max-w-48">
            Upload your resume and start practicing with AI-powered interviews
          </p>
          
          <div className="flex items-center gap-4 text-xs text-gray-400">
            <div className="flex items-center gap-1">
              <FileText className="w-4 h-4" />
              <span>Resume Upload</span>
            </div>
            <div className="flex items-center gap-1">
              <Users className="w-4 h-4" />
              <span>AI Interviewer</span>
            </div>
          </div>
        </div>
      </div>
      
      <Modal
        open={open}
        closeOnOutsideClick={false}
        onClose={() => {
          setOpen(false);
        }}
      >
        <CreateInterviewModal open={open} setOpen={setOpen} />
      </Modal>
    </>
  );
}

export default CreateInterviewCard;
