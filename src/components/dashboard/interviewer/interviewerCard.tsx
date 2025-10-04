import { useState } from "react";
import Image from "next/image";
import { MessageCircle } from "lucide-react";
import Modal from "@/components/dashboard/Modal";
import { Interviewer } from "@/types/interviewer";
import InterviewerDetailsModal from "@/components/dashboard/interviewer/interviewerDetailsModal";

interface Props {
  interviewer: Interviewer;
}

const interviewerCard = ({ interviewer }: Props) => {
  // eslint-disable-next-line react-hooks/rules-of-hooks
  const [open, setOpen] = useState(false);

  return (
    <>
      <div
        className="bg-white border border-gray-200 rounded-xl overflow-hidden shadow-sm hover:shadow-md transition-all duration-300 hover:scale-[1.02] cursor-pointer"
        onClick={() => setOpen(true)}
      >
        {/* Image Section */}
        <div className="relative h-48 overflow-hidden">
          <Image
            src={interviewer.image}
            alt={interviewer.name}
            className="object-cover"
            fill
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent" />
        </div>
        
        {/* Content Section */}
        <div className="p-4">
          <div className="flex items-center justify-between mb-2">
            <h3 className="font-semibold text-lg text-gray-900">
              {interviewer.name}
            </h3>
          </div>
          
          <p className="text-sm text-gray-600 mb-3 line-clamp-2">
            {interviewer.description}
          </p>
          
          <div className="flex items-center gap-2 text-sm text-blue-600">
            <MessageCircle className="w-4 h-4" />
            <span>Click to learn more</span>
          </div>
        </div>
      </div>
      
      <Modal
        open={open}
        closeOnOutsideClick={true}
        onClose={() => {
          setOpen(false);
        }}
      >
        <InterviewerDetailsModal interviewer={interviewer} />
      </Modal>
    </>
  );
};

export default interviewerCard;
