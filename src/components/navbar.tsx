import Link from "next/link";
import React from "react";
import { GraduationCap } from "lucide-react";

function Navbar() {
  return (
    <div className="fixed inset-x-0 top-0 bg-white border-b border-gray-200 z-[10] h-16 shadow-sm">
      <div className="flex items-center justify-between h-full gap-2 px-6 mx-auto max-w-7xl">
        <div className="flex items-center gap-3">
          <Link href={"/dashboard"} className="flex items-center gap-3 hover:opacity-80 transition-opacity">
            <div className="flex items-center justify-center w-10 h-10 bg-gradient-to-br from-green-500 to-green-600 rounded-lg">
              <GraduationCap className="w-6 h-6 text-white" />
            </div>
            <div className="flex flex-col">
              <h1 className="text-xl font-bold text-gray-900 leading-tight">
                GetSkilled
              </h1>
              <p className="text-xs text-gray-500 font-medium">
                Interview Taker
              </p>
            </div>
          </Link>
        </div>
        
      </div>
    </div>
  );
}

export default Navbar;
