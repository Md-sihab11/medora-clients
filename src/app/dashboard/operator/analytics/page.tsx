"use client";
import { useState } from "react";
import { Activity, CalendarCheck2, CalendarClock, Star, Users, Wallet } from "lucide-react";
import { PageHeader } from "@/components/shared/page-header";
import { StatCard } from "@/components/dashboard/stat-card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useOperatorAnalytics } from "@/lib/hooks/admin";

type Period = "7d" | "30d" | "90d" | "12m" | "all";
const PERIODS: Record<Period,string> = { "7d":"Last 7 days", "30d":"Last 30 days", "90d":"Last 90 days", "12m":"Last 12 months", all:"All records" };
function formatMoney(amount:number,currency="BDT"){return new Intl.NumberFormat("en-BD",{style:"currency",currency:currency.toUpperCase(),maximumFractionDigits:2}).format(amount);}

export default function OperatorAnalyticsPage(){
  const [period,setPeriod]=useState<Period>("30d");
  const query=useOperatorAnalytics({period});
  const data=query.data;
  return <div className="space-y-6">
    <PageHeader title="Analytics & earnings" description="This report is scoped to your doctor account and includes appointment activity, successful payments and your patient feedback."/>
    <div className="flex justify-end"><Select value={period} onValueChange={v=>setPeriod(v as Period)}><SelectTrigger className="w-48"><SelectValue/></SelectTrigger><SelectContent>{Object.entries(PERIODS).map(([value,label])=><SelectItem key={value} value={value}>{label}</SelectItem>)}</SelectContent></Select></div>
    {query.isLoading?<p className="rounded-xl border border-border p-8 text-center text-sm text-muted-foreground">Loading analytics from Medora…</p>
    :query.isError?<p className="rounded-xl border border-destructive/30 p-8 text-center text-sm text-destructive">{query.error.message}</p>
    :data?<>
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Appointments" value={data.overview.totalAppointments.toLocaleString()} hint={PERIODS[period]} icon={CalendarCheck2}/>
        <StatCard label="Patients seen" value={data.overview.totalPatients.toLocaleString()} hint="Patients in your appointment records" icon={Users}/>
        <StatCard label="Average patient rating" value={data.overview.averageDoctorRating.toFixed(2)} hint={data.overview.totalReviews+" submitted reviews"} icon={Star}/>
        <StatCard label="Gross successful payments" value={formatMoney(data.revenue.total,data.revenue.currency)} hint={data.revenue.byCurrency.reduce((sum,item)=>sum+item.successfulPayments,0)+" successful payments"} icon={Wallet}/>
      </div>
      <section className="rounded-2xl border border-border bg-card p-5">
        <div className="flex flex-wrap items-center justify-between gap-3"><div><h2 className="font-bold text-foreground">Appointment status</h2><p className="mt-1 text-xs text-muted-foreground">Counts from the backend aggregation pipeline.</p></div><Activity className="size-5 text-primary"/></div>
        <div className="mt-5 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {data.appointments.byStatus.map((item)=><div key={item._id} className="rounded-xl bg-muted/50 p-4"><p className="text-xs text-muted-foreground">{item._id.replaceAll("_"," ")}</p><p className="mt-1 text-2xl font-extrabold text-foreground">{item.count.toLocaleString()}</p></div>)}
        </div>
      </section>
      <section className="rounded-2xl border border-border bg-card p-5">
        <div className="flex items-center gap-2"><CalendarClock className="size-5 text-primary"/><h2 className="font-bold text-foreground">Monthly appointment volume</h2></div>
        {data.appointments.monthlyVolume?.length ? <div className="mt-5 space-y-3">
          {data.appointments.monthlyVolume.map(item=>{const max=Math.max(1,...(data.appointments.monthlyVolume??[]).map(v=>v.appointmentCount));return <div key={item.month} className="grid grid-cols-[90px_1fr_36px] items-center gap-3 text-xs"><span className="text-muted-foreground">{item.month}</span><span className="h-2 overflow-hidden rounded-full bg-muted"><span className="block h-full rounded-full bg-primary" style={{width:(item.appointmentCount/max*100)+"%"}}/></span><span className="text-right font-bold tabular-nums">{item.appointmentCount}</span></div>;})}
        </div>:<p className="mt-5 text-sm text-muted-foreground">No monthly appointment records in this period.</p>}
      </section>
      <section className="rounded-2xl border border-border bg-card p-5">
        <h2 className="font-bold text-foreground">Patient feedback by specialist</h2>
        {data.doctorRatings?.length ? <div className="mt-4 divide-y divide-border">{data.doctorRatings.map(item=><div key={item.doctorId} className="flex flex-wrap items-center justify-between gap-3 py-3"><div><p className="text-sm font-semibold text-foreground">{item.doctorName}</p><p className="text-xs text-muted-foreground">{item.reviewCount} patient review{item.reviewCount===1?"":"s"}</p></div><p className="inline-flex items-center gap-1 text-sm font-bold text-amber-600"><Star className="size-4 fill-amber-500 text-amber-500"/>{item.averageRating.toFixed(2)} / 5</p></div>)}</div>:<p className="mt-4 text-sm text-muted-foreground">No patient ratings were returned for this period.</p>}
      </section>
      <p className="text-xs text-muted-foreground">{data.revenue.note} Analytics are computed by the backend and filtered to the authenticated doctor account.</p>
    </>:null}
  </div>;
}
