import { supabase } from "@/lib/supabase";
import PortfolioHome from "@/components/PortfolioHome";

// Force absolute dynamic rendering since it's a dashboard pulling frequent database updates
export const revalidate = 0;

export default async function Page() {
  // 1. Fetch Profile Settings
  const { data: profile } = await supabase
    .from("profile_settings")
    .select("*")
    .limit(1)
    .maybeSingle();

  // 2. Fetch Assets (Photos, Resumes)
  const { data: assetsRes } = await supabase
    .from("profile_assets")
    .select("*")
    .eq("is_active", true);

  // 3. Fetch Portfolio Projects that are visible
  const { data: projectsRes } = await supabase
    .from("projects")
    .select("*")
    .eq("is_visible", true)
    .order("created_at", { ascending: false });

  // Map Assets smartly
  let avatarUrl: string | null = null;
  let resumeUrl: string | null = null;

  if (assetsRes) {
    const avi = assetsRes.find(a => a.asset_type === 'photo');
    const res = assetsRes.find(a => a.asset_type === 'resume');
    
    if (avi) avatarUrl = avi.url;
    if (res) resumeUrl = res.url;
  }

  console.log('SUPABASE_DATA:', profile);

  return (
    <PortfolioHome 
       profile={profile || null} 
       avatarUrl={avatarUrl} 
       resumeUrl={resumeUrl} 
       projects={projectsRes || []} 
    />
  );
}
