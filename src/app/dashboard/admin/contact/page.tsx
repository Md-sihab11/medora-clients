"use client";
import { useMemo, useState } from "react";
import { toast } from "sonner";
import { Mail, MessageSquareText, Search, Send } from "lucide-react";
import { PageHeader } from "@/components/shared/page-header";
import { StatusBadge } from "@/components/dashboard/status-badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useAdminContactMessages, useUpdateContactMessage } from "@/lib/hooks/contact";

function formatDate(value:string){return new Date(value).toLocaleString("en-BD",{day:"numeric",month:"short",year:"numeric",hour:"2-digit",minute:"2-digit"});}
export default function AdminContactPage(){
  const [query,setQuery]=useState("");
  const [replies,setReplies]=useState<Record<string,string>>({});
  const messagesQuery=useAdminContactMessages();
  const update=useUpdateContactMessage();
  const messages=messagesQuery.data??[];
  const filtered=useMemo(()=>{const q=query.trim().toLowerCase();return messages.filter(m=>!q||m.name.toLowerCase().includes(q)||m.email.toLowerCase().includes(q)||m.subject.toLowerCase().includes(q)||m.message.toLowerCase().includes(q));},[messages,query]);
  function changeStatus(id:string,status:"NEW"|"IN_REVIEW"|"RESOLVED"){
    update.mutate({id,status},{onSuccess:()=>toast.success("Enquiry status updated"),onError:e=>toast.error(e.message)});
  }
  function sendReply(id:string,current:string|null){
    const adminReply=(replies[id]??current??"").trim();
    if(!adminReply){toast.error("Write a reply before saving");return;}
    update.mutate({id,adminReply},{onSuccess:()=>{toast.success("Reply saved to the enquiry");setReplies(s=>({...s,[id]:adminReply}));},onError:e=>toast.error(e.message)});
  }
  return <div className="space-y-6">
    <PageHeader title="Contact enquiries" description="Guest enquiries submitted through the public contact form. Update each request and save an administrator reply."/>
    <div className="relative max-w-md"><Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"/><Input value={query} onChange={e=>setQuery(e.target.value)} className="pl-9" placeholder="Search name, email or subject"/></div>
    {messagesQuery.isLoading?<p className="rounded-xl border border-border p-8 text-center text-sm text-muted-foreground">Loading contact enquiries…</p>
    :messagesQuery.isError?<p className="rounded-xl border border-destructive/30 p-8 text-sm text-destructive">{messagesQuery.error.message}</p>
    :filtered.length===0?<div className="rounded-2xl border border-dashed border-border bg-card p-12 text-center"><Mail className="mx-auto size-8 text-muted-foreground"/><h2 className="mt-3 font-bold text-foreground">No enquiries found</h2><p className="mt-1 text-sm text-muted-foreground">New messages from the public contact form will appear here.</p></div>
    :<section className="space-y-4">{filtered.map(message=><article key={message.id} className="space-y-4 rounded-2xl border border-border bg-card p-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between"><div className="min-w-0"><h2 className="font-bold text-foreground">{message.subject}</h2><p className="mt-1 text-xs text-muted-foreground">{message.name} · <a href={"mailto:"+message.email} className="text-primary hover:underline">{message.email}</a></p><p className="mt-1 text-[11px] text-muted-foreground">Received {formatDate(message.createdAt)}</p></div>
        <div className="flex items-center gap-2"><StatusBadge status={message.status}/><Select value={message.status} onValueChange={v=>changeStatus(message.id,v as "NEW"|"IN_REVIEW"|"RESOLVED")}><SelectTrigger className="w-36"><SelectValue/></SelectTrigger><SelectContent><SelectItem value="NEW">New</SelectItem><SelectItem value="IN_REVIEW">In review</SelectItem><SelectItem value="RESOLVED">Resolved</SelectItem></SelectContent></Select></div>
      </div>
      <div className="rounded-xl bg-muted/40 p-4"><p className="whitespace-pre-wrap text-sm leading-6 text-foreground">{message.message}</p></div>
      <div className="space-y-2"><label htmlFor={"reply-"+message.id} className="flex items-center gap-2 text-xs font-bold text-muted-foreground"><MessageSquareText className="size-4"/>Administrator reply</label><Textarea id={"reply-"+message.id} rows={3} maxLength={3000} value={replies[message.id]??message.adminReply??""} onChange={e=>setReplies(s=>({...s,[message.id]:e.target.value}))} placeholder="Write a reply for your support team record…"/><div className="flex justify-end"><Button type="button" size="sm" onClick={()=>sendReply(message.id,message.adminReply)} disabled={update.isPending}><Send className="size-4"/>Save reply</Button></div></div>
    </article>)}</section>}
    <p className="text-xs text-muted-foreground">Guest contact messages are separate from authenticated support tickets. Replies are stored in the administrator inbox; email delivery is not configured by this module.</p>
  </div>;
}
