"use client";
import {useState} from "react";
import {useRouter} from "next/navigation";
import {createClient} from "@/lib/supabase/client";

type Application={id:string;status:string;proposed_hourly_rate_npr:number;message:string;profiles:{display_name:string}|Array<{display_name:string}>|null};
type RequestRow={id:string;level:string;preferred_area:string;lesson_format:string;budget_max_npr:number|null;status:string;created_at:string;subjects:{name:string}|Array<{name:string}>|null;request_applications:Application[]};
export default function ParentRequests({requests}:{requests:RequestRow[]}){
 const router=useRouter();const [busy,setBusy]=useState("");const [error,setError]=useState("");
 async function accept(id:string){
  setBusy(id);setError("");
  const supabase=createClient();
  if(!supabase){setError("Account connection is unavailable.");setBusy("");return;}
  const {error:problem}=await supabase.from("request_applications").update({status:"accepted"}).eq("id",id);
  if(problem)setError(problem.message);else router.refresh();
  setBusy("");
 }
 return <section className="dashboard-card"><h2>Your tuition requests</h2>{requests.length===0?<p>You have not published a tuition request yet. Your requests and tutor replies will appear here.</p>:<div className="request-list">{requests.map(r=><article className="request-row" key={r.id}><div className="results-heading"><div><strong>{(Array.isArray(r.subjects)?r.subjects[0]?.name:r.subjects?.name)??"Subject"}</strong><p>{r.level} · {r.preferred_area}</p></div><span className="status-pill">{r.status}</span></div><p className="form-note">{r.lesson_format==="in_person"?"In person":r.lesson_format==="online"?"Online":"Online or in person"} · Budget {r.budget_max_npr? `up to NPR ${r.budget_max_npr.toLocaleString("en-IN")}/hr`:"not specified"}</p>{r.request_applications.length===0?<p className="form-note">No tutor applications yet.</p>:<div className="application-list">{r.request_applications.map(a=><div className="application-row" key={a.id}><div><strong>{(Array.isArray(a.profiles)?a.profiles[0]?.display_name:a.profiles?.display_name)??"Approved tutor"}</strong><p>{a.message||"Tutor has expressed interest."}</p><span className="form-note">Proposed NPR {a.proposed_hourly_rate_npr.toLocaleString("en-IN")}/hr · {a.status}</span></div>{r.status==="open"&&a.status!=="accepted"&&<button className="button" disabled={busy===a.id} onClick={()=>accept(a.id)}>{busy===a.id?"Accepting…":"Accept tutor"}</button>}</div>)}</div>}</article>)}</div>}{error&&<p className="auth-error" role="alert">{error}</p>}</section>;
}
