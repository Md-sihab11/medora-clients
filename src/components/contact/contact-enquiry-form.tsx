"use client";
import { useState } from "react";
import { toast } from "sonner";
import { Send, Loader2, CheckCircle2 } from "lucide-react";
import { api } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

export function ContactEnquiryForm() {
  const [name,setName]=useState("");
  const [email,setEmail]=useState("");
  const [subject,setSubject]=useState("");
  const [message,setMessage]=useState("");
  const [submitting,setSubmitting]=useState(false);
  const [sent,setSent]=useState(false);

  async function submit(event:React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if(subject.trim().length<5||message.trim().length<10){toast.error("Add a subject and at least 10 characters of detail.");return;}
    setSubmitting(true);
    try {
      await api.post("/api/contact/messages",{name:name.trim(),email:email.trim(),subject:subject.trim(),message:message.trim()});
      setSent(true);setName("");setEmail("");setSubject("");setMessage("");
      toast.success("Your message was sent to Medora support");
    } catch(error) {
      toast.error(error instanceof Error?error.message:"Could not send your message.");
    } finally {setSubmitting(false);}
  }

  if(sent)return <div className="mt-6 rounded-2xl border border-primary/20 bg-primary/5 p-6">
    <CheckCircle2 className="size-8 text-primary"/>
    <h3 className="mt-3 font-bold text-foreground">Message received</h3>
    <p className="mt-1 text-sm text-muted-foreground">Your enquiry has been saved. The Medora support team can review it from the administrator inbox.</p>
    <Button type="button" variant="outline" className="mt-4" onClick={()=>setSent(false)}>Send another message</Button>
  </div>;

  return <form onSubmit={submit} className="mt-6 space-y-4">
    <div className="grid gap-4 sm:grid-cols-2">
      <label className="block space-y-1.5 text-xs font-bold uppercase tracking-wider text-muted-foreground">Name
        <Input required minLength={2} maxLength={80} value={name} onChange={e=>setName(e.target.value)} autoComplete="name" placeholder="Your full name" className="mt-1 normal-case tracking-normal"/>
      </label>
      <label className="block space-y-1.5 text-xs font-bold uppercase tracking-wider text-muted-foreground">Email
        <Input required type="email" maxLength={254} value={email} onChange={e=>setEmail(e.target.value)} autoComplete="email" placeholder="you@example.com" className="mt-1 normal-case tracking-normal"/>
      </label>
    </div>
    <label className="block space-y-1.5 text-xs font-bold uppercase tracking-wider text-muted-foreground">Subject
      <Input required minLength={5} maxLength={120} value={subject} onChange={e=>setSubject(e.target.value)} placeholder="What do you need help with?" className="mt-1 normal-case tracking-normal"/>
    </label>
    <label className="block space-y-1.5 text-xs font-bold uppercase tracking-wider text-muted-foreground">Message
      <Textarea required minLength={10} maxLength={3000} rows={6} value={message} onChange={e=>setMessage(e.target.value)} placeholder="Describe your question or issue…" className="mt-1 resize-y normal-case tracking-normal"/>
    </label>
    <div className="flex flex-wrap items-center justify-between gap-3">
      <p className="text-xs text-muted-foreground">Do not include passwords or sensitive medical information.</p>
      <Button type="submit" disabled={submitting} className="h-11 rounded-full px-6 text-sm font-bold">{submitting?<Loader2 className="animate-spin"/>:<Send className="size-4"/>}{submitting?"Sending…":"Send message"}</Button>
    </div>
  </form>;
}
