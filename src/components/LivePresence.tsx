"use client";

import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import { Badge } from "@/components/ui/badge";

export function LivePresence() {
  const [liveCount, setLiveCount] = useState(1);

  useEffect(() => {
    // 1. Initialise Supabase Realtime channel for presence tracking
    const presenceChannel = supabase.channel('public_visitors', {
        config: {
            presence: {
                key: 'user',
            },
        }
    });

    presenceChannel
      .on('presence', { event: 'sync' }, () => {
        const state = presenceChannel.presenceState();
        // Compute total live sockets (open tabs/sessions)
        const count = Object.keys(state).length;
        setLiveCount(count > 0 ? count : 1); 
      })
      .subscribe(async (status) => {
        if (status === 'SUBSCRIBED') {
          // Track current user presence
          await presenceChannel.track({
            online_at: new Date().toISOString(),
          });
        }
      });

    return () => {
      supabase.removeChannel(presenceChannel);
    };
  }, []);

  return (
    <Badge 
      variant="outline" 
      className="hidden sm:flex items-center gap-1.5 border-primary/20 bg-primary/5 text-primary tracking-wide shadow-sm py-1 px-2.5 rounded-full transition-all hover:bg-primary/10"
    >
      <span className="relative flex h-2 w-2">
        <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75"></span>
        <span className="relative inline-flex rounded-full h-2 w-2 bg-primary"></span>
      </span>
      <span className="text-[10px] font-bold uppercase tracking-widest">{liveCount} Live</span>
    </Badge>
  );
}
