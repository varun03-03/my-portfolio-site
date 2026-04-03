"use client";

import { useState, useEffect } from "react";
import { supabase } from "@/lib/supabase";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardFooter, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from "@/components/ui/dialog";
import { toast } from "sonner";
import { Trash2, Briefcase, Plus, ExternalLink, Code2, Eye, EyeOff, Pencil } from "lucide-react";

type Project = {
  id: string;
  title: string;
  description: string;
  github_url: string;
  live_url: string;
  image_url: string;
  technologies: string | string[];
  is_visible: boolean;
};

type ProfileAsset = {
  id: string;
  url: string;
  name: string;
};

export default function ProjectsTab() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [images, setImages] = useState<ProfileAsset[]>([]);
  const [loading, setLoading] = useState(true);
  const [adding, setAdding] = useState(false);

  // Form State
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [techStack, setTechStack] = useState("");
  const [githubUrl, setGithubUrl] = useState("");
  const [liveUrl, setLiveUrl] = useState("");
  const [imageUrl, setImageUrl] = useState("");

  // Edit Modal State
  const [editingProject, setEditingProject] = useState<Project | null>(null);
  const [editTitle, setEditTitle] = useState("");
  const [editDescription, setEditDescription] = useState("");
  const [editTechStack, setEditTechStack] = useState("");
  const [editGithubUrl, setEditGithubUrl] = useState("");
  const [editLiveUrl, setEditLiveUrl] = useState("");
  const [editImageUrl, setEditImageUrl] = useState("");
  const [savingEdit, setSavingEdit] = useState(false);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      
      const { data: projData, error: projError } = await supabase
        .from("projects")
        .select("*")
        .order("created_at", { ascending: false });

      if (projError) throw projError;

      const { data: assetData, error: assetError } = await supabase
        .from("profile_assets")
        .select("*")
        .eq("asset_type", "project_thumb");

      if (assetError) throw assetError;

      setProjects(projData || []);
      setImages(assetData || []);
    } catch (error: any) {
      toast.error("Failed to load initial data: " + error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleAddProject = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title) return toast.error("Title is required");

    try {
      setAdding(true);

      const payload = {
        title,
        description,
        technologies: techStack,
        github_url: githubUrl,
        live_url: liveUrl,
        image_url: imageUrl,
        is_visible: true 
      };

      const { data, error } = await supabase
        .from("projects")
        .insert([payload])
        .select()
        .single();

      if (error) throw error;
      
      toast.success("Project added successfully!");
      
      setTitle("");
      setDescription("");
      setTechStack("");
      setGithubUrl("");
      setLiveUrl("");
      setImageUrl("");

      setProjects([data, ...projects]);
    } catch (error: any) {
      toast.error("Failed to add project: " + error.message);
    } finally {
      setAdding(false);
    }
  };

  const toggleVisibility = async (id: string, currentState: boolean) => {
    try {
      setProjects(projects.map(p => p.id === id ? { ...p, is_visible: !currentState } : p));

      const { error } = await supabase
        .from("projects")
        .update({ is_visible: !currentState })
        .eq("id", id);
      
      if (error) {
         setProjects(projects.map(p => p.id === id ? { ...p, is_visible: currentState } : p));
         throw error;
      }
      
      toast.success(`Project ${!currentState ? 'visible' : 'hidden'} successfully`);
    } catch(error: any) {
      toast.error("Failed to toggle visibility: " + error.message);
    }
  };

  const deleteProject = async (id: string) => {
    try {
      const { error } = await supabase
        .from("projects")
        .delete()
        .eq("id", id);

      if (error) throw error;
      window.location.reload(); 
    } catch(error: any) {
      window.alert("Deletion Failed: " + error.message);
    }
  };

  const openEditModal = (project: Project) => {
    setEditingProject(project);
    setEditTitle(project.title || "");
    setEditDescription(project.description || "");
    setEditTechStack(typeof project.technologies === 'string' ? project.technologies : "");
    setEditGithubUrl(project.github_url || "");
    setEditLiveUrl(project.live_url || "");
    setEditImageUrl(project.image_url || "");
  };

  const handleEditProject = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingProject) return;
    if (!editTitle) return toast.error("Title is required");

    try {
      setSavingEdit(true);

      const payload = {
        title: editTitle,
        description: editDescription,
        technologies: editTechStack,
        github_url: editGithubUrl,
        live_url: editLiveUrl,
        image_url: editImageUrl,
      };

      const { error } = await supabase
        .from("projects")
        .update(payload)
        .eq("id", editingProject.id);

      if (error) throw error;

      toast.success("Project updated successfully!");
      setProjects(projects.map(p => p.id === editingProject.id ? { ...p, ...payload } : p));
      setEditingProject(null);
    } catch (error: any) {
      toast.error("Failed to update project: " + error.message);
    } finally {
      setSavingEdit(false);
    }
  };

  if (loading) {
    return <div className="text-muted-foreground animate-pulse text-center p-8">Loading projects...</div>;
  }

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div>
        <h2 className="text-2xl font-semibold tracking-tight">Portfolio Projects</h2>
        <p className="text-muted-foreground mt-1">
          Add new portfolio items and manage their public visibility.
        </p>
      </div>

      <div className="grid lg:grid-cols-5 gap-8 items-start">
        {/* ADD PROJECT FORM */}
        <Card className="lg:col-span-2 shadow-sm order-last lg:order-first sticky top-4">
          <form onSubmit={handleAddProject}>
            <CardHeader>
              <CardTitle className="text-lg flex items-center gap-2">
                <Plus className="w-5 h-5"/> Add New Project
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="title">Project Title*</Label>
                <Input id="title" placeholder="e.g. Acme Corp Restructure" value={title} onChange={e => setTitle(e.target.value)} required />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="desc">Description</Label>
                <Textarea id="desc" placeholder="A brief summary of what you built..." className="min-h-[100px]" value={description} onChange={e => setDescription(e.target.value)} />
              </div>

              <div className="space-y-2">
                <Label>Thumbnail Image</Label>
                <Select value={imageUrl} onValueChange={(val) => setImageUrl(val || "")}>
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="Select image from Media Tab..." />
                  </SelectTrigger>
                  <SelectContent>
                    {images.length === 0 ? (
                      <SelectItem value="none" disabled>No images found in your Media tab</SelectItem>
                    ) : (
                      images.map((img) => (
                        <SelectItem key={img.id} value={img.url}>
                          {img.name || 'Unnamed Image'}
                        </SelectItem>
                      ))
                    )}
                  </SelectContent>
                </Select>
                {imageUrl && <div className="mt-2 w-full aspect-video rounded-md overflow-hidden bg-muted/40 border">
                  <img src={imageUrl} alt="Preview" className="w-full h-full object-cover" />
                </div>}
              </div>

              <div className="space-y-2">
                 <Label htmlFor="tech">Tech Stack (comma separated)</Label>
                 <Input id="tech" placeholder="React, Node.js, Tailwind..." value={techStack} onChange={e => setTechStack(e.target.value)} />
              </div>

              <div className="grid grid-cols-2 gap-4">
                 <div className="space-y-2">
                   <Label htmlFor="github">GitHub URL</Label>
                   <Input id="github" placeholder="https://github.com/..." value={githubUrl} onChange={e => setGithubUrl(e.target.value)} />
                 </div>
                 <div className="space-y-2">
                   <Label htmlFor="live">Live URL</Label>
                   <Input id="live" placeholder="https://myproject.com" value={liveUrl} onChange={e => setLiveUrl(e.target.value)} />
                 </div>
              </div>

            </CardContent>
            <CardFooter>
              <Button type="submit" disabled={adding} className="w-full">
                {adding ? "Adding Project..." : "Publish Project"}
              </Button>
            </CardFooter>
          </form>
        </Card>

        {/* PROJECTS LIST */}
        <div className="lg:col-span-3 space-y-4">
           {projects.length === 0 ? (
              <div className="py-12 border border-dashed text-center rounded-xl text-muted-foreground bg-muted/20">
                You haven't added any projects yet. Use the form to get started!
              </div>
           ) : (
              projects.map(project => {
                const techArray = typeof project.technologies === 'string' 
                  ? project.technologies.split(',').map(t => t.trim()).filter(Boolean)
                  : (Array.isArray(project.technologies) ? project.technologies : []);
                
                return (
                <Card key={project.id} className={`overflow-hidden transition-all ${!project.is_visible ? 'opacity-60 grayscale-[0.3]' : ''}`}>
                  <div className="flex flex-col sm:flex-row border-b">
                    {/* Thumbnail Section */}
                    {project.image_url ? (
                      <div className="w-full sm:w-48 aspect-video sm:aspect-auto border-r">
                        <img src={project.image_url} alt={project.title} className="w-full h-full object-cover" />
                      </div>
                    ) : (
                      <div className="w-full sm:w-48 aspect-video sm:aspect-auto flex items-center justify-center bg-muted/30 border-r">
                        <Briefcase className="w-10 h-10 text-muted-foreground/30" />
                      </div>
                    )}
                    
                    {/* Info Section */}
                    <div className="p-4 flex-1 flex flex-col justify-between space-y-4">
                      <div>
                        <div className="flex items-start justify-between">
                          <h3 className="font-semibold text-lg">{project.title}</h3>
                          {/* Live Visibility Switch */}
                          <div className="flex items-center gap-2 bg-muted/30 p-1.5 px-3 rounded-full border">
                            {project.is_visible ? <Eye className="w-3.5 h-3.5 text-primary" /> : <EyeOff className="w-3.5 h-3.5 text-muted-foreground" />}
                            <Switch 
                              checked={project.is_visible}
                              onCheckedChange={() => toggleVisibility(project.id, project.is_visible)}
                            />
                          </div>
                        </div>
                        <p className="text-sm text-muted-foreground mt-1 line-clamp-2">{project.description}</p>
                      </div>

                      <div className="flex items-center justify-between flex-wrap gap-2">
                        <div className="flex flex-wrap gap-1">
                          {techArray.slice(0, 3).map((tech: string, i: number) => (
                            <Badge key={i} variant="secondary" className="text-[10px] uppercase font-mono">{tech}</Badge>
                          ))}
                          {techArray.length > 3 && (
                            <Badge variant="outline" className="text-[10px] text-muted-foreground">+{techArray.length - 3}</Badge>
                          )}
                        </div>

                        <div className="flex items-center gap-2">
                           {project.github_url && <a href={project.github_url} target="_blank" rel="noreferrer" className="text-muted-foreground hover:text-foreground"><Code2 className="w-4 h-4" /></a>}
                           {project.live_url && <a href={project.live_url} target="_blank" rel="noreferrer" className="text-muted-foreground hover:text-blue-500"><ExternalLink className="w-4 h-4"/></a>}
                           <div className="h-4 w-px bg-border mx-1" />
                           <Button size="icon" variant="ghost" className="h-7 w-7 text-muted-foreground hover:bg-muted/50 transition-colors" onClick={() => openEditModal(project)} title="Edit Project">
                             <Pencil className="w-3.5 h-3.5" />
                           </Button>
                           <button 
                             type="button" 
                             onClick={(e) => {
                               e.preventDefault();
                               e.stopPropagation();
                               deleteProject(project.id);
                             }}
                             className="h-7 w-7 text-red-500 hover:bg-red-500/10 hover:text-red-600 transition-colors flex items-center justify-center rounded-md" 
                             title="Delete Project"
                           >
                             <Trash2 className="w-3.5 h-3.5" />
                           </button>
                        </div>
                      </div>
                    </div>
                  </div>
                </Card>
              );
            })
           )}
        </div>
      </div>

      {/* EDIT MODAL */}
      <Dialog open={!!editingProject} onOpenChange={(open) => !open && setEditingProject(null)}>
        <DialogContent className="sm:max-w-[500px]">
          <form onSubmit={handleEditProject}>
            <DialogHeader>
              <DialogTitle>Edit Project</DialogTitle>
              <DialogDescription>
                 Make changes to your existing portfolio project here. Click save when you're done.
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="edit-title">Project Title*</Label>
                <Input id="edit-title" value={editTitle} onChange={e => setEditTitle(e.target.value)} required />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="edit-desc">Description</Label>
                <Textarea id="edit-desc" className="min-h-[100px]" value={editDescription} onChange={e => setEditDescription(e.target.value)} />
              </div>

              <div className="space-y-2">
                <Label>Thumbnail Image</Label>
                <Select value={editImageUrl} onValueChange={(val: string | null) => setEditImageUrl(val === "none" ? "" : (val || ""))}>
                  <SelectTrigger className="w-full">
                    <SelectValue placeholder="Select image from Media Tab..." />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="none">No Image</SelectItem>
                    {images.map((img) => (
                       <SelectItem key={img.id} value={img.url}>
                         {img.name || 'Unnamed Image'}
                       </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                 <Label htmlFor="edit-tech">Tech Stack (comma separated)</Label>
                 <Input id="edit-tech" value={editTechStack} onChange={e => setEditTechStack(e.target.value)} />
              </div>

              <div className="grid grid-cols-2 gap-4">
                 <div className="space-y-2">
                   <Label htmlFor="edit-github">GitHub URL</Label>
                   <Input id="edit-github" value={editGithubUrl} onChange={e => setEditGithubUrl(e.target.value)} />
                 </div>
                 <div className="space-y-2">
                   <Label htmlFor="edit-live">Live URL</Label>
                   <Input id="edit-live" value={editLiveUrl} onChange={e => setEditLiveUrl(e.target.value)} />
                 </div>
              </div>
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setEditingProject(null)}>Cancel</Button>
              <Button type="submit" disabled={savingEdit}>
                 {savingEdit ? "Saving..." : "Save Changes"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
