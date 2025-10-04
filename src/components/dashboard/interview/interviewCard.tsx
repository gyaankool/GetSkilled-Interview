import { useEffect, useState } from "react";
import Image from "next/image";
import { Card, CardContent, CardTitle } from "@/components/ui/card";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Copy, ArrowUpRight } from "lucide-react";
import { CopyCheck } from "lucide-react";
import { ResponseService } from "@/services/responses.service";
import axios from "axios";
import MiniLoader from "@/components/loaders/mini-loader/miniLoader";
import { InterviewerService } from "@/services/interviewers.service";
import { useQuery } from "@tanstack/react-query";

interface Props {
  name: string | null;
  interviewerId: bigint;
  id: string;
  url: string;
  readableSlug: string;
}

const base_url = process.env.NEXT_PUBLIC_LIVE_URL;

function InterviewCard({ name, interviewerId, id, url, readableSlug }: Props) {
  const [copied, setCopied] = useState(false);
  const [isFetching, setIsFetching] = useState(false);

  // Cache interviewer data
  const { data: interviewer, isLoading: interviewerLoading } = useQuery({
    queryKey: ['interviewer', interviewerId.toString()],
    queryFn: () => InterviewerService.getInterviewer(interviewerId),
    staleTime: 10 * 60 * 1000, // Cache for 10 minutes
    enabled: !!interviewerId,
  });

  // Cache response count
  const { data: responseCount, isLoading: responsesLoading } = useQuery({
    queryKey: ['responses-count', id],
    queryFn: async () => {
      const responses = await ResponseService.getAllResponses(id);

      return responses.length;
    },
    staleTime: 2 * 60 * 1000, // Cache for 2 minutes
    enabled: !!id,
  });

  // Only process unanalyzed responses in background (non-blocking)
  useEffect(() => {
    const processUnanalyzedResponses = async () => {
      if (!responseCount || responseCount === 0) {
        return;
      }
      
      try {
        const responses = await ResponseService.getAllResponses(id);
        const unanalyzedResponses = responses.filter(r => !r.is_analysed);
        
        if (unanalyzedResponses.length > 0) {
          setIsFetching(true);
          // Process in background without blocking UI
          Promise.all(
            unanalyzedResponses.map(async (response) => {
              try {
                await axios.post("/api/get-call", { id: response.call_id });
              } catch (error) {
                console.error(`Failed to analyze response ${response.call_id}:`, error);
              }
            })
          ).finally(() => {
            setIsFetching(false);
          });
        }
      } catch (error) {
        console.error("Error processing responses:", error);
        setIsFetching(false);
      }
    };

    processUnanalyzedResponses();
  }, [id, responseCount]);

  const copyToClipboard = () => {
    navigator.clipboard
      .writeText(
        readableSlug ? `${base_url}/call/${readableSlug}` : (url as string),
      )
      .then(
        () => {
          setCopied(true);
          toast.success(
            "The link to your interview has been copied to your clipboard.",
            {
              position: "bottom-right",
              duration: 3000,
            },
          );
          setTimeout(() => {
            setCopied(false);
          }, 2000);
        },
        (err) => {
          console.log("failed to copy", err.mesage);
        },
      );
  };

  const handleJumpToInterview = (event: React.MouseEvent) => {
    event.stopPropagation();
    event.preventDefault();
    const interviewUrl = readableSlug
      ? `/call/${readableSlug}`
      : `/call/${url}`;
    window.open(interviewUrl, "_blank");
  };

  return (
    <a
      href={`/interviews/${id}`}
      style={{
        pointerEvents: isFetching ? "none" : "auto",
        cursor: isFetching ? "default" : "pointer",
      }}
      className="block"
    >
      <div className={`bg-white border border-gray-200 rounded-xl overflow-hidden shadow-sm hover:shadow-md transition-all duration-300 hover:scale-[1.02] ${isFetching ? "opacity-60" : ""}`}>
        {/* Header */}
        <div className="bg-gradient-to-r from-green-600 to-green-700 p-4 text-white relative">
          <h3 className="font-semibold text-lg truncate">
            {name}
          </h3>
          {isFetching && (
            <div className="absolute top-2 right-2">
              <MiniLoader />
            </div>
          )}
        </div>
        
        {/* Content */}
        <div className="p-4">
          <div className="flex items-center gap-3 mb-4">
            <div className="w-12 h-12 rounded-full overflow-hidden bg-gray-100">
              {interviewerLoading ? (
                <div className="w-full h-full bg-gray-200 animate-pulse" />
              ) : (
                <Image
                  src={interviewer?.image || "/default-interviewer.png"}
                  alt="Interviewer"
                  width={48}
                  height={48}
                  className="w-full h-full object-cover"
                />
              )}
            </div>
            <div className="flex-1">
              <p className="text-sm font-medium text-gray-900">AI Interviewer</p>
              <p className="text-xs text-gray-500">Ready to practice</p>
            </div>
          </div>
          
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="text-sm text-gray-600">
                {responseCount || 0} responses
              </span>
            </div>
            
            <div className="flex gap-1">
              <Button
                size="sm"
                variant="outline"
                className="h-8 w-8 p-0 hover:bg-green-50 hover:border-green-300"
                onClick={handleJumpToInterview}
              >
                <ArrowUpRight size={14} className="text-green-600" />
              </Button>
              <Button
                size="sm"
                variant="outline"
                className={`h-8 w-8 p-0 ${
                  copied 
                    ? "bg-green-50 border-green-300 text-green-600" 
                    : "hover:bg-gray-50"
                }`}
                onClick={(event) => {
                  event.stopPropagation();
                  event.preventDefault();
                  copyToClipboard();
                }}
              >
                {copied ? <CopyCheck size={14} /> : <Copy size={14} />}
              </Button>
            </div>
          </div>
        </div>
      </div>
    </a>
  );
}

export default InterviewCard;
