import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";

export const InviteButton = () => {
  return (
    <Button variant="outline" disabled>
      <Plus className="h-4 w-4 mr-2" />
      Internal tool
    </Button>
  );
};
