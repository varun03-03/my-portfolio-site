"use client";

import { createClient } from "@/lib/supabase/client";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { LogOut } from "lucide-react";
import { toast } from "sonner";

export default function LogoutButton() {
  const router = useRouter();
  const supabase = createClient();

  const handleLogout = async () => {
    try {
      const { error } = await supabase.auth.signOut();
      if (error) throw error;

      toast.success("Logged out successfully");
      router.push("/login");
      router.refresh();
    } catch (error: any) {
      toast.error("Logout failed: " + error.message);
    }
  };

  return (
    <Button 
      variant="outline" 
      onClick={handleLogout}
      className="w-full justify-start gap-3 px-4 py-3.5 border-dashed border-muted-foreground/30 hover:border-destructive/50 hover:bg-destructive/5 hover:text-destructive text-muted-foreground transition-all rounded-xl"
    >
      <LogOut className="h-4 w-4" /> Sign Out
    </Button>
  );
}
