"use client";
import {useState,type FormEvent} from "react";
import Link from "next/link";
import {createClient} from "@/lib/supabase/client";

type Props={role:string|null};
export default function TuitionRequestForm({role}:Props){
 const [busy,setBusy]=useState(false),[error,setError]=useState(""),[created,setCreated]=useState("");
 async function submit(event:FormEvent<HTMLFormElement>){
  event.preventDefault();setBusy(true);setError("");setCreated("");
  const formElement=event.currentTarget;
  const form=new FormData(formElement);
  const supabase=createClient();
  if(!supabase){setError("TutorSathi account connection is not configured.");setBusy(false);return;}
  try{
   const {data:{user},error:authError}=await supabase.auth.getUser();
   if(authError||!user)throw new Error("Please sign in with your parent or guardian account first.");
   const {data:profile}=await supabase.from("profiles").select("role").eq("id",user.id).maybeSingle();
   if(profile?.role!=="parent")throw new Error("Only a parent or guardian account can publish a tuition request.");
   const subject=String(form.get("subject")||"");
   const {data:subjectRow,error:subjectError}=await supabase.from("subjects").select("id").eq("name",subject).eq("active",true).single();
   if(subjectError||!subjectRow)throw new Error("That subject is not available yet. Please choose another.");
   const budgetRaw=String(form.get("budget")||"").trim();
   const budget=budgetRaw?Number(budgetRaw):null;
   const {data:request,error:insertError}=await supabase.from("tuition_requests").insert({
    parent_id:user.id,subject_id:subjectRow.id,level:String(form.get("level")||""),
    preferred_area:String(form.get("area")||"").trim(),
    lesson_format:String(form.get("format")||"either"),
    budget_max_npr:budget,learning_goals:String(form.get("goals")||"").trim(),status:"open"
   }).select("id").single();
   if(insertError)throw insertError;
   setCreated(request.id);
   formElement.reset();
  }catch(cause){setError(cause instanceof Error?cause.message:"Could not publish your request. Please try again.");}
  finally{setBusy(false);}
 }
 if(!role)return <section className="notice-card"><h2>Sign in to publish a request</h2><p>Tuition requests are private to your parent/guardian account and approved tutors.</p><div className="actions"><Link className="button" href="/login">Sign in</Link><Link className="button secondary" href="/signup">Create parent account</Link></div></section>;
 if(role!=="parent")return <section className="notice-card"><h2>Parent account required</h2><p>This feature is for an adult parent or guardian account. Your tutor account remains separate.</p><Link className="button secondary" href="/account">Back to account</Link></section>;
 if(created)return <section className="notice-card" role="status"><h2>Your request is now published</h2><p>Approved tutors can see the subject, level, preferred area, format and budget. No child name or contact details were published.</p><p className="form-note">Request reference: {created}</p><div className="actions"><Link className="button" href="/parent">View family workspace</Link><Link className="button secondary" href="/#find-tutors">Browse tutors</Link></div></section>;
 return <form className="request-form" onSubmit={submit}>
  <label>Subject<select name="subject" required defaultValue=""><option value="" disabled>Select subject</option>{["Mathematics","Science","English","Computer Science","Nepali","Social Studies","Accountancy","Economics","Physics","Chemistry","Biology"].map(x=><option key={x}>{x}</option>)}</select></label>
  <label>Class / level<select name="level" required defaultValue=""><option value="" disabled>Select level</option>{["Primary (1–5)","Secondary (6–10)","SEE preparation","+2","Bachelor"].map(x=><option key={x}>{x}</option>)}</select></label>
  <label>Preferred area<input name="area" required maxLength={120} placeholder="e.g. Baneshwor, Kathmandu"/></label>
  <label>Lesson format<select name="format" required defaultValue="either"><option value="either">Either online or in person</option><option value="online">Online</option><option value="in_person">In person</option></select></label>
  <label>Maximum budget (NPR per hour)<input name="budget" type="number" min="100" max="50000" step="50" placeholder="Optional"/></label>
  <label>Learning goals / topics<textarea name="goals" rows={4} maxLength={1000} placeholder="Optional: topics, preferred days or learning goals. Do not include a child's name, address or contact details."/></label>
  <p className="form-note">Your request is visible only to your account and eligible approved tutors. Do not include learner identity or direct contact details.</p>
  {error&&<p className="auth-error" role="alert">{error}</p>}
  <button className="button" type="submit" disabled={busy}>{busy?"Publishing…":"Publish tuition request →"}</button>
 </form>;
}
