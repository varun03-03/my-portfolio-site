"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { toast } from "sonner";
import { FileText, CheckCircle2, Trash2, UploadCloud, ImageIcon, Loader2 } from "lucide-react";

type ProfileAsset = {
  id: string;
  asset_type: "photo" | "project_thumb" | "resume";
  url: string;
  name: string;
  file_type: string;
  is_active: boolean;
};

export default function MediaTab() {
  const router = useRouter();
  const [assets, setAssets] = useState<ProfileAsset[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState<"image" | "resume" | null>(null);
  const [imageUploadType, setImageUploadType] = useState<"photo" | "project_thumb">("photo");

  useEffect(() => {
    fetchAssets();
  }, []);

  const fetchAssets = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from("profile_assets")
        .select("*")
        .order("created_at", { ascending: false });

      if (error) throw error;
      setAssets(data || []);
    } catch (error: any) {
      toast.error("Failed to load assets: " + error.message);
    } finally {
      setLoading(false);
    }
  };

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>, uploadCategory: "image" | "resume") => {
    const file = event.target.files?.[0];
    if (!file) return;

    const finalAssetType = uploadCategory === "resume" ? "resume" : imageUploadType;

    if (uploadCategory === "image" && !file.type.startsWith("image/")) {
      toast.error("Please select an image file.");
      event.target.value = "";
      return;
    }
    if (uploadCategory === "resume" && file.type !== "application/pdf") {
      toast.error("Please select a valid PDF file.");
      event.target.value = "";
      return;
    }

    try {
      setUploading(uploadCategory);
      const bucket = uploadCategory === "image" ? "images" : "resumes";
      const fileName = `${Date.now()}_${file.name.replace(/[^a-zA-Z0-9.-]/g, '_')}`;

      const { error: uploadError } = await supabase.storage
        .from(bucket)
        .upload(fileName, file);

      if (uploadError) throw uploadError;

      const { data: urlData } = supabase.storage
        .from(bucket)
        .getPublicUrl(fileName);

      const { error: dbError } = await supabase
        .from("profile_assets")
        .insert([{
          asset_type: finalAssetType,
          url: urlData.publicUrl,
          name: file.name,
          file_type: file.type,
          is_active: false
        }]);

      if (dbError) throw dbError;

      toast.success("File uploaded successfully");
      await fetchAssets();
      router.refresh();
    } catch (error: any) {
      toast.error("Upload failed: " + error.message);
    } finally {
      setUploading(null);
      event.target.value = "";
    }
  };

  const toggleActiveStatus = async (id: string, currentStatus: boolean, asset_type: string) => {
    try {
      if (currentStatus) {
        // If it's already active, we just turn it off
        const { error } = await supabase
          .from("profile_assets")
          .update({ is_active: false })
          .eq("id", id);
        
        if (error) throw error;
        toast.success("Asset turned off");
      } else {
        // Step A: Clean Sweep - Deactivate ALL items in this category first.
        const { error: deactivateError } = await supabase
          .from("profile_assets")
          .update({ is_active: false })
          .eq("asset_type", asset_type);
        
        if (deactivateError) throw deactivateError;

        // Step B: Activation - Set ONLY the selected item to active.
        const { error: activateError } = await supabase
          .from("profile_assets")
          .update({ is_active: true })
          .eq("id", id);
        
        if (activateError) throw activateError;
        toast.success("Portfolio synchronized");
      }
      
      await fetchAssets();
      router.refresh();
    } catch (error: any) {
      toast.error("Status update failed: " + error.message);
    }
  };

  const deleteAsset = async (id: string, url: string, bucketType: "image" | "resume") => {
    try {
      const bucket = bucketType === "image" ? "images" : "resumes";
      const { error: dbError } = await supabase
        .from("profile_assets")
        .delete()
        .eq("id", id);

      if (dbError) throw dbError;

      const rawFileName = url.split("/").pop() || "";
      const fileName = decodeURIComponent(rawFileName);

      if (fileName) {
        await supabase.storage.from(bucket).remove([fileName]);
      }

      window.location.reload(); 
    } catch (error: any) {
      window.alert(`System Error: ${error.message}`);
    }
  };

  const renderSectionHeader = (title: string, icon: any, uploadType: "image" | "resume") => (
    <div className="flex flex-col gap-8 mb-12">
      {/* ROW 1: TITLE & UPLOAD BUTTON */}
      <div className="flex items-center justify-between border-b pb-6">
        <div className="flex items-center gap-4">
           <div className="p-3 bg-primary/10 rounded-2xl">
             {icon}
           </div>
           <h3 className="text-3xl font-black tracking-tighter">{title}</h3>
        </div>
        
        <div className="relative">
          <input 
            type="file" 
            accept={uploadType === "image" ? "image/*" : "application/pdf"}
            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10" 
            onChange={(e) => handleFileUpload(e, uploadType)}
            disabled={!!uploading}
          />
          <Button disabled={!!uploading} className="gap-2 font-black px-8 h-12 shadow-xl shadow-primary/20">
            {uploading === uploadType ? <Loader2 className="w-4 h-4 animate-spin"/> : <UploadCloud className="w-5 h-5" />}
            {uploading === uploadType ? "Syncing..." : `Upload ${uploadType === 'image' ? 'Image' : 'PDF'}`}
          </Button>
        </div>
      </div>

      {/* ROW 2: WIDE TOGGLE SWITCH (IMAGES ONLY) */}
      {uploadType === "image" && (
        <div className="flex bg-muted/50 p-1.5 rounded-[2rem] border border-border w-full max-w-2xl shadow-inner">
           <button
             onClick={() => setImageUploadType("photo")}
             className={`flex-1 py-4 text-sm font-black transition-all rounded-[1.5rem] tracking-widest uppercase ${imageUploadType === "photo" ? "bg-card text-primary shadow-lg ring-1 ring-border" : "text-muted-foreground hover:bg-muted/50"}`}
           >
             Profile Photo
           </button>
           <button
             onClick={() => setImageUploadType("project_thumb")}
             className={`flex-1 py-4 text-sm font-black transition-all rounded-[1.5rem] tracking-widest uppercase ${imageUploadType === "project_thumb" ? "bg-card text-primary shadow-lg ring-1 ring-border" : "text-muted-foreground hover:bg-muted/50"}`}
           >
             Project Thumb
           </button>
        </div>
      )}
    </div>
  );

  const renderAssetCards = (types: string[]) => {
    const filtered = assets.filter(a => types.includes(a.asset_type));
    
    if (loading) return <div className="py-24 text-center animate-pulse text-muted-foreground font-black text-xs tracking-[0.2em] uppercase">Connecting to Database...</div>;
    if (filtered.length === 0) return <div className="py-24 text-center border-4 border-dashed rounded-[3rem] text-sm font-black text-muted-foreground/40 bg-muted/5 uppercase tracking-[0.3em]">No Assets Found</div>;

    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10">
        {filtered.map((asset) => {
          const isImage = asset.asset_type !== "resume";
          return (
            <Card key={asset.id} className={`group relative overflow-hidden transition-all duration-500 border-2 ${asset.is_active ? 'border-primary shadow-2xl shadow-primary/20' : 'hover:border-primary/40 hover:shadow-xl shadow-muted/10'} rounded-[2.5rem] bg-card flex flex-col`}>
              
              {/* MEDIA PREVIEW */}
              <div className="aspect-video bg-muted/40 border-b flex items-center justify-center relative overflow-hidden">
                {isImage ? (
                  <img src={asset.url} alt={asset.name} className="object-cover w-full h-full group-hover:scale-110 transition-transform duration-700" />
                ) : (
                  <FileText className="w-16 h-16 text-blue-500/60 group-hover:scale-110 transition-transform duration-700" />
                )}
                
                {asset.is_active && (
                   <div className="absolute top-4 left-4 z-20">
                      <div className="flex items-center gap-2 bg-green-500 text-white px-4 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest shadow-lg shadow-green-500/40">
                         <div className="w-1.5 h-1.5 rounded-full bg-white animate-pulse" />
                         LIVE
                      </div>
                   </div>
                )}
              </div>

              {/* CARD INFO */}
              <div className="p-6 flex-1">
                <div className="flex flex-col gap-1 mb-6">
                  <h4 className="font-black text-base truncate" title={asset.name}>{asset.name}</h4>
                  <div className="flex items-center gap-2 text-[10px] uppercase font-black tracking-widest text-muted-foreground/60">
                    <span className="px-2 py-0.5 border rounded-md">{asset.asset_type === "photo" ? "Profile" : asset.asset_type === "project_thumb" ? "Thumb" : "PDF"}</span>
                    <span>{asset.file_type.split('/')[1]?.toUpperCase()}</span>
                  </div>
                </div>

                {asset.is_active && (
                  <div className="w-full flex items-center justify-center gap-3 text-green-500 font-black text-[12px] uppercase border-2 py-4 rounded-2xl bg-green-50/50 dark:bg-green-500/5 border-green-500/30">
                    <CheckCircle2 className="w-5 h-5" /> Active Portfolio Asset
                  </div>
                )}
              </div>

              {/* FOOTER ACTIONS (TOGGLE & COMPACT DELETE) */}
              <div className="px-6 pb-6 pt-0 mt-auto">
                <div className="flex items-center gap-3">
                  <Button 
                    onClick={() => toggleActiveStatus(asset.id, asset.is_active, asset.asset_type)}
                    className={`flex-1 h-14 font-black text-sm tracking-widest uppercase rounded-2xl shadow-lg transition-all ${asset.is_active ? "bg-muted text-muted-foreground hover:bg-muted-foreground hover:text-white" : "shadow-primary/20"}`}
                  >
                    {asset.is_active ? "Set Inactive" : "Set Active"}
                  </Button>
                  
                  <button 
                    type="button"
                    style={{ zIndex: 50, position: 'relative' }}
                    onClick={(e) => {
                      e.preventDefault();
                      e.stopPropagation();
                      deleteAsset(asset.id, asset.url, isImage ? "image" : "resume");
                    }}
                    className="h-14 w-14 rounded-2xl bg-destructive/10 text-destructive hover:bg-destructive hover:text-white border border-destructive/20 transition-all shrink-0 flex items-center justify-center group"
                  >
                    <Trash2 className="w-5 h-5 group-hover:scale-110 transition-transform" />
                  </button>
                </div>
              </div>
            </Card>
          );
        })}
      </div>
    );
  };

  return (
    <div className="space-y-16 animate-in fade-in slide-in-from-bottom-8 duration-1000">
      <div className="flex flex-col gap-2">
        <h2 className="text-4xl font-black tracking-tighter">Media Assets Library</h2>
        <p className="text-muted-foreground text-xl max-w-2xl leading-relaxed">Centralized management for your visual portfolio identity and professional documents.</p>
      </div>

      <div className="flex flex-col gap-24">
        <section>
          {renderSectionHeader("Images Library", <ImageIcon className="w-7 h-7 text-indigo-500" />, "image")}
          {renderAssetCards(["photo", "project_thumb"])}
        </section>

        <section>
          {renderSectionHeader("PDF Resumes", <FileText className="w-7 h-7 text-blue-500" />, "resume")}
          {renderAssetCards(["resume"])}
        </section>
      </div>
    </div>
  );
}
