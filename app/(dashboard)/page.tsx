"use client";

import { BoardList } from "./_components/board-list";
import { INTERNAL_ORG_ID } from "@/lib/user-profile";

interface DashboardPageProps {
  searchParams: {
    search?: string;
    favorites?: string;
  };
};

const DashboardPage = ({
  searchParams,
}: DashboardPageProps) => {
  return (
    <div className="flex-1 h-[calc(100%-80px)] p-6">
      <BoardList orgId={INTERNAL_ORG_ID} query={searchParams} />
    </div>
  );
};
 
export default DashboardPage;