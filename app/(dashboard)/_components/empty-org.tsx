import Image from "next/image";

import { Button } from "@/components/ui/button";

export const EmptyOrg = () => {
  return (
    <div className="h-full flex flex-col items-center justify-center">
      <Image
        src="/elements.svg"
        alt="Empty"
        height={200}
        width={200}
      />
      <h2 className="text-2xl font-semibold mt-6">
        Welcome to AlphaBoard
      </h2>
      <p className="text-muted-foreground text-sm mt-2">
        Your internal workspace is ready
      </p>
      <div className="mt-6">
        <Button size="lg">Start creating boards</Button>
      </div>
    </div>
  );
};
