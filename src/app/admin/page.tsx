import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import ProfileTab from "@/components/admin/ProfileTab";
import MediaTab from "@/components/admin/MediaTab";
import ProjectsTab from "@/components/admin/ProjectsTab";
import LeadsTab from "@/components/admin/LeadsTab";
import LogoutButton from "@/components/admin/LogoutButton";
import { User, Image as ImageIcon, Briefcase, MessageSquare, Users, CheckCircle2 } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { createClient } from "@/lib/supabase/server";

export const revalidate = 0;

export default async function AdminDashboard() {
  const supabase = await createClient();
  const { count: visitsCount } = await supabase.from("site_stats").select("*", { count: "exact", head: true });
  const { count: leadsCount } = await supabase.from("leads").select("*", { count: "exact", head: true });
  const { count: projectsCount } = await supabase.from("projects").select("*", { count: "exact", head: true }).eq("is_visible", true);
  return (
    <div className="flex min-h-screen bg-background isolate">
      <Tabs defaultValue="profile" className="flex w-full overflow-hidden">
        {/* FIXED SIDEBAR */}
        <aside className="fixed left-0 top-0 h-full w-64 border-r bg-muted/20 backdrop-blur-3xl z-40 hidden md:flex flex-col p-6 pointer-events-auto">
          <div className="mb-10">
            <h1 className="text-xl font-bold flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-primary flex items-center justify-center text-primary-foreground shadow-lg shadow-primary/20">
                <Briefcase className="w-5 h-5" />
              </div>
              Dashboard
            </h1>
          </div>
          
          <TabsList className="flex flex-col h-auto bg-transparent gap-2 p-0 w-full mb-auto">
            <TabsTrigger 
              value="profile" 
              className="w-full justify-start gap-3 px-4 py-3.5 data-[state=active]:bg-card data-[state=active]:shadow-sm data-[state=active]:border-border border border-transparent text-muted-foreground transition-all rounded-xl hover:bg-muted/50"
            >
              <User className="h-4 w-4" /> Profile Details
            </TabsTrigger>
            <TabsTrigger 
              value="media" 
              className="w-full justify-start gap-3 px-4 py-3.5 data-[state=active]:bg-card data-[state=active]:shadow-sm data-[state=active]:border-border border border-transparent text-muted-foreground transition-all rounded-xl hover:bg-muted/50"
            >
              <ImageIcon className="h-4 w-4" /> Media & Assets
            </TabsTrigger>
            <TabsTrigger 
              value="projects" 
              className="w-full justify-start gap-3 px-4 py-3.5 data-[state=active]:bg-card data-[state=active]:shadow-sm data-[state=active]:border-border border border-transparent text-muted-foreground transition-all rounded-xl hover:bg-muted/50"
            >
              <Briefcase className="h-4 w-4" /> Project Cards
            </TabsTrigger>
            <TabsTrigger 
              value="leads" 
              className="w-full justify-start gap-3 px-4 py-3.5 data-[state=active]:bg-card data-[state=active]:shadow-sm data-[state=active]:border-border border border-transparent text-muted-foreground transition-all rounded-xl hover:bg-muted/50"
            >
              <MessageSquare className="h-4 w-4" /> Received Leads
            </TabsTrigger>
          </TabsList>

          <div className="pt-6 border-t border-muted/50 flex flex-col gap-4">
             <LogoutButton />
             <div className="p-4 rounded-2xl bg-muted/30 border border-muted-foreground/10">
                <div className="flex items-center gap-2 text-xs font-bold text-muted-foreground uppercase tracking-widest mb-2">
                  <CheckCircle2 className="w-3 h-3 text-green-500" /> System Online
                </div>
                <p className="text-[10px] text-muted-foreground leading-tight">Server status is optimal. No issues detected.</p>
             </div>
          </div>
        </aside>

        {/* MAIN SCROLLABLE CONTENT AREA */}
        <main className="flex-1 md:ml-64 min-h-screen bg-muted/5">
          <div className="p-8 md:p-12 max-w-6xl mx-auto">
            <header className="mb-12 flex flex-col md:flex-row items-start md:items-center justify-between gap-6 border-b pb-8">
              <div>
                <h1 className="text-4xl font-extrabold tracking-tight">Admin Console</h1>
                <p className="text-muted-foreground mt-2 text-lg">Central control for your portfolio and data.</p>
              </div>
              
              {/* MOBILE TOP NAVIGATION */}
              <div className="md:hidden w-full overflow-x-auto no-scrollbar">
                <TabsList className="flex h-auto bg-muted/30 p-1.5 gap-1.5 rounded-xl border w-max">
                  <TabsTrigger value="profile" className="px-4 py-2 text-xs rounded-lg">Profile</TabsTrigger>
                  <TabsTrigger value="media" className="px-4 py-2 text-xs rounded-lg">Media</TabsTrigger>
                  <TabsTrigger value="projects" className="px-4 py-2 text-xs rounded-lg">Projects</TabsTrigger>
                  <TabsTrigger value="leads" className="px-4 py-2 text-xs rounded-lg">Leads</TabsTrigger>
                </TabsList>
              </div>
            </header>

            {/* STATISTICS OVERVIEW */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-16">
              {[
                { label: "Direct Visits", count: visitsCount, icon: Users, color: "text-blue-500" },
                { label: "Incoming Leads", count: leadsCount, icon: MessageSquare, color: "text-purple-500" },
                { label: "Active Project", count: projectsCount, icon: CheckCircle2, color: "text-emerald-500" }
              ].map((stat, i) => (
                <Card key={i} className="bg-card shadow-sm border hover:border-primary/20 transition-all group p-1">
                  <CardHeader className="pb-2">
                    <CardTitle className="text-[11px] font-black uppercase tracking-[0.2em] text-muted-foreground flex items-center justify-between">
                      {stat.label} <stat.icon className={`w-4 h-4 ${stat.color} group-hover:scale-110 transition-transform`} />
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="text-4xl font-black tabular-nums">{stat.count || 0}</div>
                  </CardContent>
                </Card>
              ))}
            </div>

            {/* TAB PANELS CONTAINER */}
            <div className="bg-card rounded-3xl border shadow-xl shadow-muted/20 min-h-[700px] overflow-hidden">
              <TabsContent value="profile" className="m-0 p-8 md:p-12 focus-visible:outline-none">
                <ProfileTab />
              </TabsContent>
              <TabsContent value="media" className="m-0 p-8 md:p-12 focus-visible:outline-none">
                <MediaTab />
              </TabsContent>
              <TabsContent value="projects" className="m-0 p-8 md:p-12 focus-visible:outline-none">
                <ProjectsTab />
              </TabsContent>
              <TabsContent value="leads" className="m-0 p-8 md:p-12 focus-visible:outline-none">
                <LeadsTab />
              </TabsContent>
            </div>
          </div>
        </main>
      </Tabs>
    </div>
  );
}
