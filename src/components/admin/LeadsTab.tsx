"use client";

import { useState, useEffect } from "react";
import { supabase } from "@/lib/supabase";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { Trash2, MessageSquareOff, Eye, Copy, Calendar, Mail, User, Building } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";

type Lead = {
  id: string;
  name: string;
  email: string;
  company?: string;
  message: string;
  created_at: string;
};

export default function LeadsTab() {
  const [leads, setLeads] = useState<Lead[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedLead, setSelectedLead] = useState<Lead | null>(null);

  useEffect(() => {
    fetchLeads();
  }, []);

  const fetchLeads = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from("leads")
        .select("*")
        .order("created_at", { ascending: false });

      if (error) throw error;
      setLeads(data || []);
    } catch (error: any) {
      toast.error("Failed to load leads: " + error.message);
    } finally {
      setLoading(false);
    }
  };

  const deleteLead = async (id: string) => {
    try {
      const { error } = await supabase
        .from("leads")
        .delete()
        .eq("id", id);

      if (error) throw error;
      window.location.reload(); 
    } catch (error: any) {
      window.alert("Deletion Failed: " + error.message);
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    toast.success("Email copied to clipboard!");
  };

  const formatDate = (dateString: string) => {
    return new Intl.DateTimeFormat("en-US", {
      month: "short",
      day: "numeric",
      hour: "numeric",
      minute: "2-digit",
      hour12: true,
    }).format(new Date(dateString));
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div>
        <h2 className="text-2xl font-semibold tracking-tight">Leads Inbox</h2>
        <p className="text-muted-foreground mt-1">
          Review messages sent from your portfolio contact form.
        </p>
      </div>

      <div className="border rounded-xl bg-card overflow-hidden shadow-sm">
        <Table>
          <TableHeader className="bg-muted/50">
            <TableRow>
              <TableHead className="w-[140px]">Date</TableHead>
              <TableHead className="w-[180px]">Name</TableHead>
              <TableHead className="w-[200px]">Email</TableHead>
              <TableHead className="w-[150px]">Company</TableHead>
              <TableHead>Message</TableHead>
              <TableHead className="w-[80px] text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading ? (
              <TableRow>
                <TableCell colSpan={6} className="h-48 text-center text-muted-foreground animate-pulse">
                  Loading incoming leads...
                </TableCell>
              </TableRow>
            ) : leads.length === 0 ? (
              <TableRow>
                <TableCell colSpan={6} className="h-48">
                   <div className="flex flex-col items-center justify-center text-muted-foreground gap-3">
                     <MessageSquareOff className="w-8 h-8 opacity-20" />
                     <p>Inbox is empty. No messages yet.</p>
                   </div>
                </TableCell>
              </TableRow>
            ) : (
              leads.map((lead) => (
                <TableRow key={lead.id} className="group hover:bg-muted/30 transition-colors">
                  <TableCell className="text-xs font-medium text-muted-foreground whitespace-nowrap">
                    {formatDate(lead.created_at)}
                  </TableCell>
                  <TableCell className="font-semibold">{lead.name}</TableCell>
                  <TableCell>
                     <a href={`mailto:${lead.email}`} className="text-blue-500 hover:underline">{lead.email}</a>
                  </TableCell>
                  <TableCell className="text-muted-foreground italic">
                    {lead.company || "-"}
                  </TableCell>
                  <TableCell className="max-w-[250px]">
                     <p className="truncate text-sm" title={lead.message}>{lead.message}</p>
                  </TableCell>
                  <TableCell className="text-right">
                    <div className="flex items-center justify-end gap-1">
                      <Button 
                        variant="ghost" 
                        size="icon"
                        className="opacity-0 group-hover:opacity-100 transition-opacity text-primary hover:bg-primary/10"
                        onClick={() => setSelectedLead(lead)}
                        title="View Details"
                      >
                        <Eye className="w-4 h-4" />
                      </Button>
                      <button 
                        type="button" 
                        onClick={(e) => {
                          e.preventDefault();
                          e.stopPropagation();
                          deleteLead(lead.id);
                        }}
                        className="opacity-0 group-hover:opacity-100 transition-opacity text-destructive hover:bg-destructive/10 h-8 w-8 flex items-center justify-center rounded-md" 
                        title="Delete Lead"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      <Dialog open={!!selectedLead} onOpenChange={(open) => !open && setSelectedLead(null)}>
        <DialogContent className="max-w-2xl">
          <DialogHeader className="border-b pb-4">
            <DialogTitle className="text-2xl flex items-center gap-2">
              <User className="w-6 h-6 text-primary" /> Lead Details
            </DialogTitle>
            <DialogDescription>
              Detailed information about the message sent from your portfolio.
            </DialogDescription>
          </DialogHeader>

          {selectedLead && (
            <div className="space-y-6 pt-6">
              <div className="grid grid-cols-2 gap-6">
                <div className="space-y-1">
                  <span className="text-sm font-semibold text-muted-foreground flex items-center gap-2 uppercase tracking-tighter">
                    <User className="w-3.5 h-3.5" /> Full Name
                  </span>
                  <p className="text-lg font-medium">{selectedLead.name}</p>
                </div>
                <div className="space-y-1">
                  <span className="text-sm font-semibold text-muted-foreground flex items-center gap-2 uppercase tracking-tighter">
                    <Calendar className="w-3.5 h-3.5" /> Date Sent
                  </span>
                  <p className="text-lg font-medium">{formatDate(selectedLead.created_at)}</p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-6">
                <div className="space-y-1">
                  <span className="text-sm font-semibold text-muted-foreground flex items-center gap-2 uppercase tracking-tighter">
                    <Mail className="w-3.5 h-3.5" /> Email
                  </span>
                  <div className="flex items-center gap-2">
                    <a href={`mailto:${selectedLead.email}`} className="text-lg font-medium text-blue-500 hover:underline">
                      {selectedLead.email}
                    </a>
                    <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-primary" onClick={() => copyToClipboard(selectedLead.email)}>
                      <Copy className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
                <div className="space-y-1">
                  <span className="text-sm font-semibold text-muted-foreground flex items-center gap-2 uppercase tracking-tighter">
                    <Building className="w-3.5 h-3.5" /> Company
                  </span>
                  <p className="text-lg font-medium italic">{selectedLead.company || "Not Provided"}</p>
                </div>
              </div>

              <div className="space-y-2 pt-4 border-t">
                <span className="text-sm font-semibold text-muted-foreground flex items-center gap-2 uppercase tracking-tighter">
                  <MessageSquareOff className="w-3.5 h-3.5" /> Message Body
                </span>
                <div className="bg-muted/40 p-6 rounded-xl border leading-relaxed text-lg white-space-pre-wrap">
                  {selectedLead.message}
                </div>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
