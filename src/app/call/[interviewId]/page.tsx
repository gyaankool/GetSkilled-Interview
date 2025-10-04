"use client";

import { useInterviews } from "@/contexts/interviews.context";
import { useEffect, useState } from "react";
import Call from "@/components/call";
import Image from "next/image";
import { ArrowUpRightSquareIcon } from "lucide-react";
import { Interview } from "@/types/interview";
import LoaderWithText from "@/components/loaders/loader-with-text/loaderWithText";

type Props = {
  params: {
    interviewId: string;
  };
};

type PopupProps = {
  title: string;
  description: string;
  image: string;
};

function PopUpMessage({ title, description, image }: PopupProps) {
  return (
    <div className="flex flex-col items-center justify-center h-screen bg-gradient-to-br from-gray-50 to-gray-100">
      <div className="bg-white p-8 rounded-2xl shadow-xl max-w-md text-center border border-gray-200">
        <div className="w-24 h-24 mx-auto mb-6 bg-gray-100 rounded-full flex items-center justify-center">
          <Image
            src={image}
            alt={title}
            width={48}
            height={48}
            className="object-contain"
          />
        </div>
        <h2 className="text-2xl font-bold text-gray-900 mb-4">{title}</h2>
        <p className="text-gray-600 mb-8 leading-relaxed">{description}</p>
        <a
          className="inline-flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-lg hover:from-blue-700 hover:to-indigo-700 transition-all duration-200 font-medium"
          href="https://getskilled-interview-taker.co/"
          target="_blank"
        >
          <span>Powered by GetSkilled Interview Taker</span>
          <ArrowUpRightSquareIcon className="w-4 h-4" />
        </a>
      </div>
    </div>
  );
}

export default function InterviewInterface({ params }: Props) {
  const [interview, setInterview] = useState<Interview | null>(null);
  const [loading, setLoading] = useState(true);
  const { getInterviewById } = useInterviews();
  

  useEffect(() => {
    const fetchInterview = async () => {
      try {
        
        const response = await getInterviewById(params.interviewId);
        setInterview(response);
      } catch (error) {
        console.error("Page.fetchInterview error:", error);
        setInterview(null);
      } finally {
        setLoading(false);
      }
    };

    if (params.interviewId) {
      fetchInterview();
    } else {
      setLoading(false);
    }
  }, [params.interviewId, getInterviewById]);

  if (loading) {
    return <LoaderWithText />;
  }

  if (!interview) {
    return (
      <PopUpMessage
        title="Interview Not Found"
        description="The interview you're looking for doesn't exist or has been removed."
        image="/invalid-url.png"
      />
    );
  }

  return (
    <div className="flex flex-col w-full h-screen bg-white">
      <Call interview={interview} />
    </div>
  );
}
