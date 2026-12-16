"use client";
import {useState,type FormEvent} from "react";
import {useRouter} from "next/navigation";
import {createClient} from "@/lib/supabase/client";

type Booking={id:string;starts_at:string|null;status:string;created_at:string;other_name:string};
export default function BookingCenter({bookings,role}:{bookings:Booking[];role:"parent"|"tutor"}){
 const router=useRouter();const [busy,setBusy]=useState("");const [error,setError]=useState("");const [success,setSuccess]=useState("");
 async function act(id:string,action:string,startsAt?:string,rating?:number,reviewText?:string){
  setBusy(id);setError("");setSuccess("");
  const supabase=createClient();
  if(!supabase){setError("Account connection is unavailable.");setBusy("");return;}
  const {error:problem}=await supabase.rpc("manage_booking",{p_booking_id:id,p_action:action,p_starts_at:startsAt??null,p_rating:rating??null,p_review_text:reviewText??""});
  if(problem)setError(problem.message);else{setSuccess("Booking updated.");router.refresh();}
  setBusy("");
 }
 return <section className="dashboard-card"><span className="eyebrow">Lesson management</span><h2>Your bookings</h2>
 {bookings.length===0?<p>Accepted tutor matches will appear here. Scheduling and lesson updates are managed in this space.</p>:<div className="request-list">{bookings.map(b=><article className="request-row" key={b.id}>
  <div className="results-heading"><strong>{role==="parent"?"Tutor":"Family"}: {b.other_name||"TutorSathi member"}</strong><span className="status-pill">{b.status}</span></div>
  <p className="form-note">{b.starts_at?new Date(b.starts_at).toLocaleString():"Lesson time not set"}</p>
  {role==="parent"&&b.status==="pending"&&<form className="request-form compact-form" onSubmit={(e:FormEvent<HTMLFormElement>)=>{e.preventDefault();const v=new FormData(e.currentTarget).get("starts_at");if(typeof v==="string"&&v)void act(b.id,"schedule",new Date(v).toISOString());}}>
   <label>Propose lesson date and time<input name="starts_at" type="datetime-local" required min={new Date(Date.now()+60000).toISOString().slice(0,16)}/></label><button className="button" disabled={busy===b.id}>{busy===b.id?"Saving…":"Propose time"}</button>
  </form>}
  {role==="tutor"&&b.status==="pending"&&b.starts_at&&<button className="button" disabled={busy===b.id} onClick={()=>void act(b.id,"confirm")}>Confirm lesson</button>}
  {role==="parent"&&b.status==="confirmed"&&<button className="button" disabled={busy===b.id} onClick={()=>void act(b.id,"complete")}>Mark lesson completed</button>}
  {(b.status==="pending"||b.status==="confirmed")&&<button className="button secondary" disabled={busy===b.id} onClick={()=>void act(b.id,"cancel")}>Cancel booking</button>}
  {role==="parent"&&b.status==="completed"&&<ReviewForm busy={busy===b.id} onSubmit={(rating,review)=>void act(b.id,"review",undefined,rating,review)}/>}
 </article>)}</div>}
 {error&&<p className="auth-error" role="alert">{error}</p>}{success&&<p className="auth-success" role="status">{success}</p>}
 </section>;
}
function ReviewForm({busy,onSubmit}:{busy:boolean;onSubmit:(rating:number,review:string)=>void}){
 const [rating,setRating]=useState("5");const [review,setReview]=useState("");
 return <form className="request-form compact-form" onSubmit={e=>{e.preventDefault();onSubmit(Number(rating),review);}}>
  <label>Rate this tutor<select value={rating} onChange={e=>setRating(e.target.value)}><option value="5">5 – Excellent</option><option value="4">4 – Very good</option><option value="3">3 – Good</option><option value="2">2 – Needs improvement</option><option value="1">1 – Poor</option></select></label>
  <label>Review (optional)<textarea rows={2} maxLength={1000} value={review} onChange={e=>setReview(e.target.value)}/></label>
  <button className="button" disabled={busy}>{busy?"Submitting…":"Submit review"}</button>
 </form>;
}
