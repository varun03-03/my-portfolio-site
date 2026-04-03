"use client";

import { useState, useEffect } from "react";
import { supabase } from "@/lib/supabase";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { Plus, Trash2 } from "lucide-react";

type CustomField = {
  id: string; // Frontend only, used as React key
  label: string;
  value: string;
};

export default function ProfileTab() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [profileId, setProfileId] = useState<string | null>(null);
  const [fullName, setFullName] = useState("");
  const [jobTitle, setJobTitle] = useState("");
  const [bio, setBio] = useState("");
  const [githubUrl, setGithubUrl] = useState("");
  const [linkedinUrl, setLinkedinUrl] = useState("");
  const [email, setEmail] = useState("");
  const [customFields, setCustomFields] = useState<CustomField[]>([]);


  useEffect(() => {
    fetchProfileSettings();
  }, []);

  const fetchProfileSettings = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from("profile_settings")
        .select("*")
        .limit(1)
        .maybeSingle();

      if (error) throw error;

      if (data) {
        setProfileId(data.id);
        setFullName(data.full_name || "");
        setJobTitle(data.job_title || "");
        setBio(data.bio || "");
        setGithubUrl(data.github_url || "");
        setLinkedinUrl(data.linkedin_url || "");
        setEmail(data.email_address || "");

        
        // custom_fields expected to be [{ label, value }]
        const fields = Array.isArray(data.custom_fields) 
          ? data.custom_fields.map((f: any) => ({
              id: crypto.randomUUID(),
              label: f.label || "",
              value: f.value || ""
            }))
          : [];
        setCustomFields(fields);
      }
    } catch (error: any) {
      toast.error("Failed to load profile setting: " + error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    try {
      setSaving(true);
      
      const payload = {
        full_name: fullName,
        job_title: jobTitle,
        bio: bio,
        github_url: githubUrl,
        linkedin_url: linkedinUrl,
        email_address: email,
        custom_fields: customFields.map(f => ({ label: f.label, value: f.value }))
      };

      console.log('Payload being sent:', payload);

      if (profileId) {
        const { error } = await supabase
          .from("profile_settings")
          .update(payload)
          .eq("id", profileId);
        if (error) throw error;
      } else {
        const { data, error } = await supabase
          .from("profile_settings")
          .insert([payload])
          .select()
          .single();
        if (error) throw error;
        if (data) setProfileId(data.id);
      }

      toast.success("Saved Successfully");
    } catch (error: any) {
      console.error("Save error:", error);
      alert(error.message);
      toast.error("Failed to save profile: " + error.message);
    } finally {
      setSaving(false);
    }
  };

  const addCustomField = () => {
    setCustomFields([
      ...customFields, 
      { id: crypto.randomUUID(), label: "", value: "" }
    ]);
  };

  const removeCustomField = (id: string) => {
    setCustomFields(customFields.filter(f => f.id !== id));
  };

  const updateCustomField = (id: string, key: "label" | "value", newValue: string) => {
    setCustomFields(customFields.map(f => 
      f.id === id ? { ...f, [key]: newValue } : f
    ));
  };

  if (loading) {
    return <div className="p-8 text-center text-muted-foreground animate-pulse">Loading...</div>;
  }

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div>
        <h2 className="text-2xl font-semibold tracking-tight">Profile Setup</h2>
        <p className="text-muted-foreground mt-1">
          Configure your personal details and custom attributes for the portfolio.
        </p>
      </div>

      <div className="space-y-6 max-w-2xl">
        <div className="grid gap-3">

          <Label htmlFor="fullName">Full Name</Label>
          <Input
            id="fullName"
            placeholder="e.g. Jane Doe"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
          />
        </div>
        
        <div className="grid gap-3">
          <Label htmlFor="jobTitle">Job Title</Label>
          <Input
            id="jobTitle"
            placeholder="e.g. Full Stack Developer"
            value={jobTitle}
            onChange={(e) => setJobTitle(e.target.value)}
          />
        </div>

        <div className="grid gap-2">
          <Label htmlFor="bio">Bio</Label>
          <textarea
            id="bio"
            className="flex min-h-[120px] w-full rounded-md border border-input bg-transparent px-3 py-2 text-sm shadow-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50 resize-y"
            placeholder="Tell the world about yourself..."
            value={bio}
            onChange={(e) => setBio(e.target.value)}
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-4 border-t">
          <div className="grid gap-2">
            <Label htmlFor="githubUrl">GitHub URL</Label>
            <Input
              id="githubUrl"
              placeholder="Leave empty to hide icon"
              value={githubUrl}
              onChange={(e) => setGithubUrl(e.target.value)}
            />
          </div>
          <div className="grid gap-2">
            <Label htmlFor="linkedinUrl">LinkedIn URL</Label>
            <Input
              id="linkedinUrl"
              placeholder="Leave empty to hide icon"
              value={linkedinUrl}
              onChange={(e) => setLinkedinUrl(e.target.value)}
            />
          </div>
          <div className="grid gap-2 md:col-span-2">
            <Label htmlFor="emailAddress">Email Address</Label>
            <Input
              id="emailAddress"
              type="email"
              placeholder="Leave empty to hide icon"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>
        </div>
      </div>


      <div className="pt-6 border-t max-w-3xl">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-lg font-medium">Dynamic Info</h3>
            <p className="text-sm text-muted-foreground mt-1">
              Add custom rows to highlight specific details (e.g. Address, Skills).
            </p>
          </div>
          <Button onClick={addCustomField} variant="outline" size="sm" className="gap-2">
            <Plus className="w-4 h-4" />
            Add Custom Field
          </Button>
        </div>

        <div className="space-y-3">
          {customFields.length === 0 && (
            <div className="text-center py-8 border border-dashed rounded-lg text-muted-foreground text-sm bg-muted/20">
              No custom fields added yet. Click above to add one.
            </div>
          )}
          {customFields.map((field) => (
            <div key={field.id} className="flex items-center gap-3 bg-muted/30 p-3 rounded-lg border group hover:border-primary/30 transition-colors">
              <div className="grid gap-1.5 flex-1">
                <Label className="text-[11px] uppercase tracking-wider text-muted-foreground">Label</Label>
                <Input 
                  placeholder="e.g. Location" 
                  value={field.label}
                  onChange={(e) => updateCustomField(field.id, "label", e.target.value)}
                  className="bg-background h-9"
                />
              </div>
              <div className="grid gap-1.5 flex-1">
                <Label className="text-[11px] uppercase tracking-wider text-muted-foreground">Value</Label>
                <Input 
                  placeholder="e.g. New York, USA" 
                  value={field.value}
                  onChange={(e) => updateCustomField(field.id, "value", e.target.value)}
                  className="bg-background h-9"
                />
              </div>
              <div className="mt-5">
                <Button 
                  variant="ghost" 
                  size="icon" 
                  onClick={() => removeCustomField(field.id)}
                  className="text-muted-foreground hover:text-red-500 hover:bg-red-100/50 dark:hover:bg-red-950/50"
                  aria-label="Remove field"
                >
                  <Trash2 className="w-4 h-4" />
                </Button>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="pt-6 border-t flex justify-end">
        <Button onClick={handleSave} disabled={saving} className="min-w-32">
          {saving ? "Saving..." : "Save Changes"}
        </Button>
      </div>
    </div>
  );
}
