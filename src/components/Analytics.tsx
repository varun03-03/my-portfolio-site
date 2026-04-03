"use client";

import { useEffect } from "react";
import { supabase } from "@/lib/supabase";

export default function Analytics() {
  useEffect(() => {
    const trackVisit = async () => {
      // Check session storage to avoid counting refreshes as unique visits
      const hasVisited = sessionStorage.getItem("has_visited");
      
      if (!hasVisited) {
        try {
          const { error } = await supabase
            .from("site_stats")
            .insert([{ 
              // We just insert an empty row or with default values
              // The database will handle the id and created_at
            }]);

          if (error) {
            console.error("Error tracking unique visit:", error.message);
          } else {
            sessionStorage.setItem("has_visited", "true");
          }
        } catch (err) {
          console.error("Unexpected error tracking visit:", err);
        }
      }
    };

    trackVisit();
  }, []);

  return null; // This component doesn't render anything
}
