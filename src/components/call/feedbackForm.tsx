import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { FeedbackData } from "@/types/response";

enum SatisfactionLevel {
  Positive = "Satisfied",
  Moderate = "Neutral",
  Negative = "Dissatisfied",
}

interface FeedbackFormProps {
  onSubmit: (data: Omit<FeedbackData, "interview_id">) => void;
  email: string;
}

export function FeedbackForm({ onSubmit, email }: FeedbackFormProps) {
  const [satisfaction, setSatisfaction] = useState<SatisfactionLevel>(
    SatisfactionLevel.Moderate,
  );
  const [feedback, setFeedback] = useState("");

  const handleSubmit = () => {
    if (satisfaction !== null || feedback.trim() !== "") {
      onSubmit({
        satisfaction: Object.values(SatisfactionLevel).indexOf(satisfaction),
        feedback,
        email,
      });
    }
  };

  return (
    <div className="p-4">
      <h3 className="text-lg font-semibold mb-4">
        Are you satisfied with the platform?
      </h3>
      <div className="flex justify-center space-x-4 mb-4">
        {Object.values(SatisfactionLevel).map((level) => (
          <button
            key={level}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
              satisfaction === level 
                ? "bg-green-600 text-white border-2 border-green-600" 
                : "bg-gray-100 text-gray-700 border-2 border-gray-200 hover:bg-gray-200"
            }`}
            onClick={() => setSatisfaction(level)}
          >
            {level}
          </button>
        ))}
      </div>
      <Textarea
        value={feedback}
        placeholder="Add your feedback here"
        className="mb-4"
        onChange={(e) => setFeedback(e.target.value)}
      />
      <Button
        disabled={satisfaction === null && feedback.trim() === ""}
        className="w-full bg-green-600 text-white hover:bg-green-700"
        onClick={handleSubmit}
      >
        Submit Feedback
      </Button>
    </div>
  );
}
