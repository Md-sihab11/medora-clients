"use client";
import { useMemo, useState } from "react";
import { toast } from "sonner";
import { CalendarClock, Pencil, Plus, Trash2, X } from "lucide-react";
import { PageHeader } from "@/components/shared/page-header";
import { StatusBadge } from "@/components/dashboard/status-badge";
import { ConfirmDialog } from "@/components/dashboard/confirm-dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useClinics } from "@/lib/hooks/admin";
import { useCreateSlot, useDeleteSlot, useMyDoctorProfile, useMySlots, useUpdateSlot } from "@/lib/hooks/practice";
import type { MyAvailabilitySlot } from "@/lib/hooks/practice";
function formatDate(value: string) { return new Date(value).toLocaleDateString("en-BD", { weekday: "long", day: "numeric", month: "short", year: "numeric" }); }
function formatTime(value: string) { return new Date(value).toLocaleTimeString("en-BD", { hour: "2-digit", minute: "2-digit" }); }
function toDateTime(date: string, time: string) { return new Date(date + "T" + time + ":00"); }
function datePart(value: string) { const d = new Date(value); return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0"); }
function todayLocalDate() { const d = new Date(); return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0"); }
function timePart(value: string) { const d = new Date(value); return String(d.getHours()).padStart(2,"0")+":"+String(d.getMinutes()).padStart(2,"0"); }

export default function OperatorSchedulePage() {
  const [clinicId,setClinicId]=useState("");
  const [date,setDate]=useState("");
  const [startTime,setStartTime]=useState("");
  const [endTime,setEndTime]=useState("");
  const [consultationFee,setConsultationFee]=useState("");
  const [mode,setMode]=useState<"IN_PERSON"|"ONLINE">("IN_PERSON");
  const [editingSlot,setEditingSlot]=useState<MyAvailabilitySlot|null>(null);
  const [deleteTarget,setDeleteTarget]=useState<MyAvailabilitySlot|null>(null);
  const profileQuery=useMyDoctorProfile(), clinicsQuery=useClinics(), slotsQuery=useMySlots();
  const createMutation=useCreateSlot(), updateMutation=useUpdateSlot(), deleteMutation=useDeleteSlot();
  const profile=profileQuery.data;
  const assignedClinicIds=new Set(profile?.clinicIds??[]);
  const assignedClinics=(clinicsQuery.data??[]).filter(c=>c.isActive&&assignedClinicIds.has(c.id));
  const clinicNames=new Map((clinicsQuery.data??[]).map(c=>[c.id,c.name]));
  const slots=useMemo(()=>[...(slotsQuery.data??[])].sort((a,b)=>a.startAt.localeCompare(b.startAt)),[slotsQuery.data]);
  const saving=createMutation.isPending||updateMutation.isPending;
  function resetForm(){setEditingSlot(null);setDate("");setStartTime("");setEndTime("");setConsultationFee("");setMode("IN_PERSON");}
  function beginEdit(slot:MyAvailabilitySlot){setEditingSlot(slot);setClinicId(slot.clinicId);setDate(datePart(slot.startAt));setStartTime(timePart(slot.startAt));setEndTime(timePart(slot.endAt));setConsultationFee(String(slot.consultationFee??profile?.consultationFee??""));setMode(slot.mode??"IN_PERSON");window.scrollTo({top:0,behavior:"smooth"});}
  function saveSlot(event:React.FormEvent<HTMLFormElement>){
    event.preventDefault();
    if(!clinicId||!date||!startTime||!endTime){toast.error("Choose a clinic, date and both times");return;}
    const startAt=toDateTime(date,startTime),endAt=toDateTime(date,endTime),duration=endAt.getTime()-startAt.getTime();
    if(startAt<=new Date()){toast.error("Choose a future time");return;}
    if(duration<15*60*1000||duration>4*60*60*1000){toast.error("A slot must be between 15 minutes and 4 hours");return;}
    const fee=consultationFee.trim()?Number(consultationFee):profile?.consultationFee;
    if(fee===undefined||!Number.isFinite(fee)||fee<0||fee>100000){toast.error("Enter a valid consultation fee between 0 and 100000 BDT");return;}
    const values={startAt:startAt.toISOString(),endAt:endAt.toISOString(),consultationFee:fee,mode};
    if(editingSlot) updateMutation.mutate({slotId:editingSlot.id,...values},{onSuccess:()=>{toast.success("Availability updated");resetForm();},onError:e=>toast.error(e.message)});
    else createMutation.mutate({clinicId,...values},{onSuccess:()=>{toast.success("Availability saved to Medora");resetForm();},onError:e=>toast.error(e.message)});
  }
  function removeSlot(){if(!deleteTarget)return;deleteMutation.mutate(deleteTarget.id,{onSuccess:()=>{toast.success("Availability deleted");setDeleteTarget(null);},onError:e=>toast.error(e.message)});}
  return <div className="space-y-8">
    <PageHeader title="Schedule & availability" description="Create, edit and remove future consultation slots. Each slot has its own fee and In-Person or Online mode."/>
    <form onSubmit={saveSlot} className="space-y-4 rounded-2xl border border-primary/20 bg-card p-5 shadow-sm">
      <div className="flex items-center justify-between gap-3"><div className="flex items-center gap-2"><CalendarClock className="size-5 text-primary"/><h2 className="font-bold text-foreground">{editingSlot?"Edit availability":"Add availability"}</h2></div>{editingSlot?<Button type="button" size="sm" variant="ghost" onClick={resetForm}><X className="size-4"/>Cancel edit</Button>:null}</div>
      {profileQuery.isLoading||clinicsQuery.isLoading?<p className="text-sm text-muted-foreground">Loading your assigned clinics…</p>
      :profileQuery.isError?<p className="text-sm text-destructive">{profileQuery.error.message}</p>
      :clinicsQuery.isError?<p className="text-sm text-destructive">{clinicsQuery.error.message}</p>
      :assignedClinics.length===0?<p className="text-sm text-muted-foreground">No active assigned clinic is available. Your admin must assign an active clinic before you can create slots.</p>
      :<><div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        <label className="space-y-1.5 text-xs font-semibold">Clinic<Select value={clinicId} onValueChange={v=>setClinicId(v??"")} disabled={Boolean(editingSlot)}><SelectTrigger><SelectValue placeholder="Choose clinic"/></SelectTrigger><SelectContent>{assignedClinics.map(c=><SelectItem key={c.id} value={c.id}>{c.name} · {c.city}</SelectItem>)}</SelectContent></Select></label>
        <label className="space-y-1.5 text-xs font-semibold">Date<Input required type="date" min={todayLocalDate()} value={date} onChange={e=>setDate(e.target.value)}/></label>
        <label className="space-y-1.5 text-xs font-semibold">Start time<Input required type="time" value={startTime} onChange={e=>setStartTime(e.target.value)}/></label>
        <label className="space-y-1.5 text-xs font-semibold">End time<Input required type="time" value={endTime} onChange={e=>setEndTime(e.target.value)}/></label>
        <label className="space-y-1.5 text-xs font-semibold">Consultation fee (BDT)<Input required type="number" min={0} max={100000} step="any" value={consultationFee} onChange={e=>setConsultationFee(e.target.value)} placeholder={String(profile?.consultationFee??"Set fee")}/></label>
        <label className="space-y-1.5 text-xs font-semibold">Consultation mode<Select value={mode} onValueChange={v=>setMode(v as "IN_PERSON"|"ONLINE")}><SelectTrigger><SelectValue/></SelectTrigger><SelectContent><SelectItem value="IN_PERSON">In person</SelectItem><SelectItem value="ONLINE">Online / video</SelectItem></SelectContent></Select></label>
      </div>
      <p className="text-xs text-muted-foreground">Times use your device's local timezone. The backend validates overlaps and keeps booked slots protected.</p>
      <div className="flex justify-end"><Button type="submit" disabled={saving||assignedClinics.length===0}>{saving?"Saving…":editingSlot?"Update availability":<><Plus/>Save availability</>}</Button></div></>}
    </form>
    <section className="overflow-hidden rounded-2xl border border-border bg-card shadow-sm">
      <div className="border-b border-border px-5 py-4"><h2 className="font-bold text-foreground">Your availability slots</h2><p className="text-xs text-muted-foreground">{slots.length} records returned by GET /api/availability/me</p></div>
      {slotsQuery.isLoading?<p className="p-8 text-center text-sm text-muted-foreground">Loading availability…</p>:slotsQuery.isError?<p className="p-8 text-center text-sm text-destructive">{slotsQuery.error.message}</p>:slots.length===0?<p className="p-10 text-center text-sm text-muted-foreground">No availability slots are saved on your doctor profile yet.</p>
      :<div className="divide-y divide-border">{slots.map(slot=>{const editable=slot.status==="AVAILABLE"&&new Date(slot.startAt)>new Date();return <article key={slot.id} className="flex flex-col gap-3 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
        <div><p className="text-sm font-bold text-foreground">{formatDate(slot.startAt)}</p><p className="mt-1 text-xs text-muted-foreground">{formatTime(slot.startAt)}–{formatTime(slot.endAt)} · {clinicNames.get(slot.clinicId)??"Clinic name unavailable"}</p><p className="mt-1 text-xs font-semibold text-primary">৳{(slot.consultationFee??profile?.consultationFee??0).toLocaleString()} · {slot.mode==="ONLINE"?"Online / video":"In person"}</p></div>
        <div className="flex items-center gap-3"><StatusBadge status={slot.status}/>{editable?<><Button type="button" size="sm" variant="outline" onClick={()=>beginEdit(slot)} disabled={saving||deleteMutation.isPending}><Pencil/>Edit</Button><Button type="button" size="sm" variant="outline" onClick={()=>setDeleteTarget(slot)} disabled={deleteMutation.isPending}><Trash2/>Remove</Button></>:<span className="text-xs text-muted-foreground">Booked or past slots cannot be edited</span>}</div>
      </article>})}</div>}
    </section>
    <ConfirmDialog open={deleteTarget!==null} onOpenChange={open=>{if(!open)setDeleteTarget(null);}} title="Remove this availability slot?" description={deleteTarget?formatDate(deleteTarget.startAt)+" · "+formatTime(deleteTarget.startAt)+"–"+formatTime(deleteTarget.endAt)+" will be deleted from the backend.":""} confirmLabel="Remove slot" destructive onConfirm={removeSlot} loading={deleteMutation.isPending}/>
  </div>;
}
