"use client";
import { useMemo, useState } from "react";
import { toast } from "sonner";
import { CalendarDays, Check, Download, FileText, Play, Search, UserCheck, UserX, Users, X } from "lucide-react";
import { PageHeader } from "@/components/shared/page-header";
import { StatusBadge } from "@/components/dashboard/status-badge";
import { ConfirmDialog } from "@/components/dashboard/confirm-dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useMarkAttendance, useMyAppointments, useSaveConsultationNotes, useUpdateAppointmentStatus } from "@/lib/hooks/appointments";
import type { Appointment, AppointmentStatus } from "@/lib/types";
type PendingActionStatus = Extract<AppointmentStatus, "IN_PROGRESS" | "COMPLETED" | "CANCELLED">;
type PendingAction={appointment:Appointment;status:PendingActionStatus};
function toDateInput(value:Date){return value.getFullYear()+"-"+String(value.getMonth()+1).padStart(2,"0")+"-"+String(value.getDate()).padStart(2,"0");}
function compactId(value:string){return value.length>14?value.slice(0,8)+"…"+value.slice(-4):value;}
function formatTime(value:string){return new Date(value).toLocaleTimeString("en-BD",{hour:"2-digit",minute:"2-digit"});}
function formatDate(value:string){return new Date(value).toLocaleDateString("en-BD",{day:"numeric",month:"short",year:"numeric"});}
function downloadNotes(appointment:Appointment,notes:string){
  const content=["MEDORA CONSULTATION NOTES","Appointment: "+appointment.id,"Patient: "+(appointment.patient?.name??"Patient"),"Appointment date: "+formatDate(appointment.startAt),"Reason: "+appointment.reason,"",notes].join("\n");
  const url=URL.createObjectURL(new Blob([content],{type:"text/plain;charset=utf-8"}));
  const link=document.createElement("a");link.href=url;link.download="medora-consultation-"+compactId(appointment.id).replace("…","-")+".txt";link.click();
  window.setTimeout(()=>URL.revokeObjectURL(url),1000);
}
export default function OperatorPatientsPage(){
  const [selectedDate,setSelectedDate]=useState(()=>toDateInput(new Date()));
  const [query,setQuery]=useState("");
  const [confirmTarget,setConfirmTarget]=useState<PendingAction|null>(null);
  const [notesDrafts,setNotesDrafts]=useState<Record<string,string>>({});
  const appointmentsQuery=useMyAppointments(),updateMutation=useUpdateAppointmentStatus(),attendanceMutation=useMarkAttendance(),notesMutation=useSaveConsultationNotes();
  const appointments=appointmentsQuery.data??[];
  const rows=useMemo(()=>{const q=query.trim().toLowerCase();return appointments.filter(a=>{const day=toDateInput(new Date(a.startAt)),name=a.patient?.name??"";return day===selectedDate&&(!q||name.toLowerCase().includes(q)||a.reason.toLowerCase().includes(q)||a.id.toLowerCase().includes(q));}).sort((a,b)=>a.startAt.localeCompare(b.startAt));},[appointments,selectedDate,query]);
  function confirmAction(){if(!confirmTarget)return;updateMutation.mutate({id:confirmTarget.appointment.id,status:confirmTarget.status},{onSuccess:()=>{toast.success(confirmTarget.status==="IN_PROGRESS"?"Visit started":confirmTarget.status==="COMPLETED"?"Appointment marked completed":"Appointment cancelled");setConfirmTarget(null);},onError:e=>toast.error(e.message)});}
  function markAttendance(appointment:Appointment,attendanceStatus:"PRESENT"|"NO_SHOW"){attendanceMutation.mutate({id:appointment.id,attendanceStatus},{onSuccess:()=>toast.success(attendanceStatus==="PRESENT"?"Patient marked present":"Patient marked no-show"),onError:e=>toast.error(e.message)});}
  function saveNotes(appointment:Appointment){const consultationNotes=notesDrafts[appointment.id]??appointment.consultationNotes??"";if(!consultationNotes.trim()){toast.error("Write consultation notes before saving");return;}notesMutation.mutate({id:appointment.id,consultationNotes},{onSuccess:()=>toast.success("Consultation notes saved to Medora"),onError:e=>toast.error(e.message)});}
  return <div className="space-y-8">
    <PageHeader title="Patient queue" description="Check in patients, review previous Medora visit notes, progress appointments and save consultation notes."/>
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center"><div className="relative flex-1 sm:max-w-sm"><Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground"/><Input type="search" value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search patient, reason or ID…" className="h-11 pl-10" aria-label="Search appointments"/></div><label className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-muted-foreground">Appointment date<Input type="date" value={selectedDate} onChange={e=>setSelectedDate(e.target.value)} className="h-11 w-44 font-normal normal-case tracking-normal text-foreground"/></label></div>
    {appointmentsQuery.isLoading?<p className="rounded-xl border border-border p-8 text-center text-sm text-muted-foreground">Loading patient appointments…</p>:appointmentsQuery.isError?<p className="rounded-xl border border-destructive/30 p-8 text-center text-sm text-destructive">{appointmentsQuery.error.message}</p>:rows.length===0?<div className="rounded-2xl border border-dashed border-border bg-card px-6 py-16 text-center"><Users className="mx-auto size-9 text-muted-foreground"/><h2 className="mt-3 font-bold text-foreground">{query.trim()?"No matching appointments":"No appointments on this date"}</h2><p className="mt-1 text-sm text-muted-foreground">The backend returned no matching patient appointments for the selected date.</p></div>
    :<section className="overflow-hidden rounded-2xl border border-border bg-card shadow-sm"><div className="border-b border-border px-5 py-4"><h2 className="text-base font-extrabold text-foreground">{rows.length} appointment{rows.length===1?"":"s"}</h2></div><div className="divide-y divide-border">{rows.map(appointment=>{
      const notes=notesDrafts[appointment.id]??appointment.consultationNotes??"";
      const active=appointment.status==="BOOKED"||appointment.status==="IN_PROGRESS";
      const paymentReady=appointment.paymentStatus!=="PENDING";
      const present=appointment.attendanceStatus==="PRESENT",noShow=appointment.attendanceStatus==="NO_SHOW";
      const startReady=appointment.status==="BOOKED"&&paymentReady&&present&&new Date(appointment.startAt)<=new Date();
      const completeReady=(appointment.status==="BOOKED"||appointment.status==="IN_PROGRESS")&&paymentReady&&new Date(appointment.endAt)<=new Date();
      return <article key={appointment.id} className="space-y-4 px-5 py-5">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between"><div className="min-w-0 flex-1"><div className="flex flex-wrap items-center gap-2"><h3 className="text-sm font-bold text-foreground">{appointment.patient?.name??"Patient name unavailable"}</h3><StatusBadge status={appointment.status}/><StatusBadge status={appointment.paymentStatus}/><StatusBadge status={appointment.attendanceStatus??"NOT_MARKED"} label={present?"Present":noShow?"No show":"Not checked in"}/></div>
          <p className="mt-1 text-xs text-muted-foreground">{compactId(appointment.id)} · {formatTime(appointment.startAt)}–{formatTime(appointment.endAt)} · {appointment.mode==="ONLINE"?"Online / video":"In person"} · ৳{appointment.consultationFee.toLocaleString()}</p><p className="mt-2 text-sm leading-6 text-muted-foreground">{appointment.reason||"No reason supplied."}</p>
          {appointment.patient?.history?.length?<details className="mt-3 rounded-xl border border-border bg-muted/20 p-3"><summary className="cursor-pointer text-xs font-bold text-primary">View patient visit history ({appointment.patient.history.length})</summary><div className="mt-3 space-y-3">{appointment.patient.history.map(visit=><div key={visit.appointmentId} className="border-t border-border pt-3"><p className="text-xs font-bold text-foreground">{formatDate(visit.visitAt)} · {visit.mode==="ONLINE"?"Online":"In person"}</p><p className="mt-1 text-xs text-muted-foreground">Reason: {visit.reason}</p>{visit.consultationNotes?<p className="mt-1 whitespace-pre-wrap text-sm text-foreground">{visit.consultationNotes}</p>:null}</div>)}</div></details>:<p className="mt-2 text-xs text-muted-foreground">No previous completed Medora visits were returned for this patient.</p>}
        </div>
        {active?<div className="flex shrink-0 flex-wrap gap-2">{!present&&!noShow?<><Button size="sm" variant="outline" onClick={()=>markAttendance(appointment,"PRESENT")} disabled={attendanceMutation.isPending}><UserCheck/>Present</Button><Button size="sm" variant="outline" onClick={()=>markAttendance(appointment,"NO_SHOW")} disabled={attendanceMutation.isPending}><UserX/>No show</Button></>:null}
          {startReady?<Button size="sm" onClick={()=>setConfirmTarget({appointment,status:"IN_PROGRESS"})}><Play/>Start visit</Button>:null}
          {completeReady?<Button size="sm" onClick={()=>setConfirmTarget({appointment,status:"COMPLETED"})}><Check/>Complete</Button>:null}
          {appointment.status==="BOOKED"&&paymentReady&&appointment.paymentStatus!=="PAID"?<Button size="sm" variant="outline" onClick={()=>setConfirmTarget({appointment,status:"CANCELLED"})}><X/>Cancel</Button>:null}
          {appointment.paymentStatus==="PENDING"?<span className="text-xs text-muted-foreground">Waiting for payment confirmation.</span>:null}
          {appointment.status==="BOOKED"&&!present&&!noShow?<span className="text-xs text-muted-foreground">Mark attendance present before starting the visit.</span>:null}
        </div>:<span className="text-xs text-muted-foreground">No further status action</span>}</div>
        {(appointment.status==="IN_PROGRESS"||appointment.status==="COMPLETED")?<div className="space-y-2 rounded-xl border border-border p-4"><label htmlFor={"notes-"+appointment.id} className="block text-xs font-bold text-muted-foreground">Consultation notes</label><Textarea id={"notes-"+appointment.id} rows={4} maxLength={8000} value={notes} onChange={e=>setNotesDrafts(current=>({...current,[appointment.id]:e.target.value}))} placeholder="Record consultation notes, patient instructions and follow-up…"/><div className="flex flex-wrap justify-end gap-2"><Button type="button" size="sm" variant="outline" onClick={()=>downloadNotes(appointment,notes)} disabled={!notes.trim()}><Download/>Download notes</Button><Button type="button" size="sm" onClick={()=>saveNotes(appointment)} disabled={notesMutation.isPending}><FileText/>Save notes</Button></div></div>:null}
      </article>;
    })}</div></section>}
    <ConfirmDialog open={confirmTarget!==null} onOpenChange={open=>{if(!open)setConfirmTarget(null);}} title={confirmTarget?.status==="IN_PROGRESS"?"Start this consultation?":confirmTarget?.status==="COMPLETED"?"Mark appointment completed?":"Cancel appointment?"} description={confirmTarget?"This changes appointment "+compactId(confirmTarget.appointment.id)+" to "+confirmTarget.status.toLowerCase().replace("_"," ")+" in the backend.":""} confirmLabel={confirmTarget?.status==="IN_PROGRESS"?"Start visit":confirmTarget?.status==="COMPLETED"?"Mark completed":"Cancel appointment"} destructive={confirmTarget?.status==="CANCELLED"} onConfirm={confirmAction} loading={updateMutation.isPending}/>
  </div>;
}
