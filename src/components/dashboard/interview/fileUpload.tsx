"use client";

import { toast } from "sonner";
import { Inbox } from "lucide-react";
import { useState } from "react";
import { useDropzone } from "react-dropzone";
import { parsePdf } from "@/actions/parse-pdf";

type Props = {
  isUploaded: boolean;
  setIsUploaded: (isUploaded: boolean) => void;
  fileName: string;
  setFileName: (fileName: string) => void;
  setUploadedDocumentContext: (context: string) => void;
};

function FileUpload({
  isUploaded,
  setIsUploaded,
  fileName,
  setFileName,
  setUploadedDocumentContext,
}: Props) {
  const [uploading, setUploading] = useState(false);

  // eslint-disable-next-line react-hooks/rules-of-hooks
  const { getRootProps, getInputProps } = useDropzone({
    accept: { "application/pdf": [".pdf"] },
    maxFiles: 1,
    onDrop: async (acceptedFiles: File[]) => {
      const file = acceptedFiles[0];
      setFileName(file.name);
      if (file.size > 10 * 1024 * 1024) {
        toast.error("Please upload a file smaller than 10MB.", {
          position: "bottom-right",
          duration: 3000,
        });

        return;
      }

      try {
        setUploading(true);
        console.log("Starting PDF upload for file:", file.name);
        
        const formData = new FormData();
        formData.append("file", file);

        console.log("Calling parsePdf...");
        const result = await parsePdf(formData);
        console.log("ParsePdf result:", result);
        
        if (!result.success) {
          throw new Error("Failed to parse PDF");
        }
        
        const fullText = result.text || "";
        console.log("PDF text extracted, length:", fullText.length);
        
        setUploadedDocumentContext(fullText);
        setIsUploaded(true);
        
        toast.success("PDF uploaded successfully!", {
          description: "Resume content extracted and ready for interview generation.",
          duration: 3000,
        });
      } catch (error) {
        console.error("PDF upload error:", error);
        toast.error("Error reading PDF", {
          description: error instanceof Error ? error.message : "Please try again.",
          duration: 5000,
        });
      } finally {
        setUploading(false);
      }
    },
  });

  return (
    <div className="p-2 bg-white rounded-xl w-full h-24">
      {uploading ? (
        <div className="border-dashed border-2 rounded-xl bg-gray-50 py-4 flex justify-center items-center flex-col">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500" />
          <p className="mt-2 text-sm text-slate-400">Processing PDF...</p>
        </div>
      ) : !isUploaded ? (
        <div
          {...getRootProps({
            className:
              "border-dashed border-2 rounded-xl cursor-pointer bg-gray-50 py-4 flex justify-center items-center flex-col",
          })}
        >
          <input {...getInputProps()} />
          <>
            <>
              <Inbox className="w-8 h-8 text-blue-500" />
              <p className="mt-2 text-sm text-slate-400">Drop PDF Here</p>
            </>
          </>
        </div>
      ) : (
        <div className="text-left">
          <p className="mt-2 text-sm text-slate-600">
            File uploaded successfully. {fileName}
          </p>
          <p className="mt-2 text-xs text-slate-600">
            Do you want to{" "}
            <span
              className="underline text-slate-950 cursor-pointer font-semibold"
              onClick={() => setIsUploaded(false)}
            >
              Reupload?
            </span>
          </p>
        </div>
      )}
    </div>
  );
}

export default FileUpload;
