"use client";

import React from "react";
import { PlayCircle, Home } from "lucide-react";
import { usePathname, useRouter } from "next/navigation";

function SideMenu() {
  const pathname = usePathname();
  const router = useRouter();

  const menuItems = [
    {
      icon: Home,
      label: "Dashboard",
      path: "/dashboard",
      isActive: pathname === "/dashboard"
    },
    {
      icon: PlayCircle,
      label: "My Interviews",
      path: "/interviews",
      isActive: pathname.startsWith("/interviews")
    },
    // {
    //   icon: Users,
    //   label: "Interviewers",
    //   path: "/dashboard/interviewers",
    //   isActive: pathname.endsWith("/interviewers")
    // }
  ];

  return (
    <div className="z-[10] bg-white border-r border-gray-200 p-6 w-[240px] fixed top-[64px] left-0 h-full shadow-sm">
      <div className="flex flex-col gap-2">
        <div className="mb-6">
          <h2 className="text-sm font-semibold text-gray-500 uppercase tracking-wider">
            Navigation
          </h2>
        </div>
        
        <div className="flex flex-col gap-1">
          {menuItems.map((item) => {
            const Icon = item.icon;

            return (
              <div
                key={item.path}
                className={`flex items-center gap-3 px-3 py-2.5 rounded-lg cursor-pointer transition-all duration-200 ${
                  item.isActive
                    ? "bg-green-100 text-green-800 border border-green-300"
                    : "text-gray-600 hover:bg-green-50 hover:text-green-700"
                }`}
                onClick={() => router.push(item.path)}
              >
                <Icon className={`w-5 h-5 ${item.isActive ? "text-green-600" : "text-gray-400"}`} />
                <span className="font-medium text-sm">{item.label}</span>
              </div>
            );
          })}
        </div>
        
      </div>
    </div>
  );
}

export default SideMenu;
