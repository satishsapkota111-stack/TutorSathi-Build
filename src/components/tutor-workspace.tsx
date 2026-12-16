"use client";
import {useState,type FormEvent} from "react";
import {useRouter} from "next/navigation";
import {createClient} from "@/lib/supabase/client";

type Profile={id:string;public_name:string;headline:string;bio:string;experience_years:number;service_areas:string[];lesson_format:string;hourly_rate_npr:number|null;moderation_status:string;tutor_subjects:Array<{level:string;subjects:{name:string}|Array<{name:string}>|null}>}|null;
type Request={id:string;level:string;preferred_area:string;lesson_format:string;budget_max_npr:number|null;learning_goals:string;subjects:{name:string}|Array<{name:string}>|null};
type Props={profile:Profile;requests:Request[];appliedIds:string[]};
const allSubjects=["Mathematics","Science","English","Computer Science","Nepali","Social Studies","Accountancy","Economics","Physics","Chemistry","Biology"];
const allLevels=["Primary (1–5)","Secondary (6–10)","SEE preparation","+2","Bachelor"];
export default function TutorWorkspace({profile,requests,appliedIds}:Props){
 const router=useRouter();
 const existingSubjects=[...new Set(profile?.tutor_subjects?.flatMap(x=>Array.isArray(x.subjects)?x.subjects.map(subject=>subject.name):x.subjects?[x.subjects.name]:[])??[])];
 const [name,setName]=useState(profile?.public_name??"");
 const [headline,setHeadline]=useState(profile?.headline??"");
 const [bio,setBio]=useState(profile?.bio??"");
 const [experience,setExperience]=useState(String(profile?.experience_years??0));
 const [areas,setAreas]=useState(profile?.service_areas?.join(", ")??"");
 const [format,setFormat]=useState(profile?.lesson_format??"both");
 const [rate,setRate]=useState(profile?.hourly_rate_npr?String(profile.hourly_rate_npr):"");
 const [chosenSubjects,setChosenSubjects]=useState<string[]>(existingSubjects);
 const [chosenLevels,setChosenLevels]=useState<string[]>([...new Set(profile?.tutor_subjects?.map(x=>x.level)??[])]);
 const [busy,setBusy]=useState(false),[error,setError]=useState(""),[success,setSuccess]=useState("");
 const [applicationBusy,setApplicationBusy]=useState(""),[applicationError,setApplicationError]=useState("");
 async function saveProfile(event:FormEvent<HTMLFormElement>){
  event.preventDefault();setBusy(true);setError("");setSuccess("");
  const supabase=createClient();
  if(!supabase){setError("Account connection is unavailable.");setBusy(false);return;}
  try{
   const {data:{user}}=await supabase.auth.getUser();
   if(!user)throw new Error("Sign in again to save your tutor profile.");
   const {data:account}=await supabase.from("profiles").select("role").eq("id",user.id).single();
   if(account?.role!=="tutor")throw new Error("A tutor account is required.");
   const payload={user_id:user.id,public_name:name.trim(),headline:headline.trim(),bio:bio.trim(),experience_years:Number(experience),service_areas:areas.split(",").map(x=>x.trim()).filter(Boolean).slice(0,12),lesson_format:format,hourly_rate_npr:rate?Number(rate):null};
   const {data:existing,error:lookupError}=await supabase.from("tutor_profiles").select("id").eq("user_id",user.id).maybeSingle();
   if(lookupError)throw lookupError;
   const {data:saved,error:saveError}=existing
    ?await supabase.from("tutor_profiles").update({public_name:payload.public_name,headline:payload.headline,bio:payload.bio,experience_years:payload.experience_years,service_areas:payload.service_areas,lesson_format:payload.lesson_format,hourly_rate_npr:payload.hourly_rate_npr}).eq("id",existing.id).select("id").single()
    :await supabase.from("tutor_profiles").insert(payload).select("id").single();
   if(saveError||!saved)throw saveError??new Error("Profile could not be saved.");
   const {data:subjectRows,error:subjectError}=chosenSubjects.length?await supabase.from("subjects").select("id,name").in("name",chosenSubjects):{data:[],error:null};
   if(subjectError)throw subjectError;
   const {error:deleteError}=await supabase.from("tutor_subjects").delete().eq("tutor_profile_id",saved.id);
   if(deleteError)throw deleteError;
   const links=(subjectRows??[]).flatMap(s=>chosenLevels.map(level=>({tutor_profile_id:saved.id,subject_id:s.id,level})));
   if(links.length){const {error:linkError}=await supabase.from("tutor_subjects").insert(links);if(linkError)throw linkError;}
   setSuccess("Profile saved. New or changed profiles remain pending review before appearing publicly or applying to requests.");
   router.refresh();
  }catch(cause){setError(cause instanceof Error?cause.message:"Could not save profile.");}
  finally{setBusy(false);}
 }
 async function apply(event:FormEvent<HTMLFormElement>,requestId:string){
  event.preventDefault();setApplicationBusy(requestId);setApplicationError("");
  const formElement=event.currentTarget;const form=new FormData(formElement);const supabase=createClient();
  if(!supabase){setApplicationError("Account connection is unavailable.");setApplicationBusy("");return;}
  try{
   const {data:{user}}=await supabase.auth.getUser();if(!user)throw new Error("Sign in again.");
   const {error:insertError}=await supabase.from("request_applications").insert({request_id:requestId,tutor_user_id:user.id,proposed_hourly_rate_npr:Number(form.get("rate")),message:String(form.get("message")??"").trim()});
   if(insertError)throw insertError;
   router.refresh();
  }catch(cause){setApplicationError(cause instanceof Error?cause.message:"Could not submit application.");}
  finally{setApplicationBusy("");}
 }
 const approved=profile?.moderation_status==="approved";
 return <div className="dashboard-grid tutor-workspace">
  <section className="dashboard-card"><span className="eyebrow">Tutor profile</span><h2>{profile?"Update your profile":"Create your tutor profile"}</h2><p>New profiles are private until reviewed and approved by TutorSathi.</p><form className="request-form compact-form" onSubmit={saveProfile}>
   <label>Public display name<input required minLength={2} maxLength={80} value={name} onChange={e=>setName(e.target.value)}/></label>
   <label>Headline<input required maxLength={140} value={headline} onChange={e=>setHeadline(e.target.value)} placeholder="e.g. Patient maths tutor for SEE"/></label>
   <label>Introduction<textarea rows={4} maxLength={2000} value={bio} onChange={e=>setBio(e.target.value)} placeholder="Describe your teaching approach."/></label>
   <label>Years of experience<input type="number" min="0" max="60" value={experience} onChange={e=>setExperience(e.target.value)}/></label>
   <label>Teaching areas (comma-separated)<input maxLength={500} value={areas} onChange={e=>setAreas(e.target.value)} placeholder="Kathmandu, Lalitpur"/></label>
   <label>Lesson format<select value={format} onChange={e=>setFormat(e.target.value)}><option value="both">Online or in person</option><option value="online">Online</option><option value="in_person">In person</option></select></label>
   <label>Hourly rate (NPR)<input type="number" min="100" max="20000" value={rate} onChange={e=>setRate(e.target.value)} placeholder="Optional"/></label>
   <fieldset><legend>Subjects</legend><div className="choice-grid">{allSubjects.map(x=><label key={x}><input type="checkbox" checked={chosenSubjects.includes(x)} onChange={e=>setChosenSubjects(old=>e.target.checked?[...old,x]:old.filter(v=>v!==x))}/>{x}</label>)}</div></fieldset>
   <fieldset><legend>Levels</legend><div className="choice-grid">{allLevels.map(x=><label key={x}><input type="checkbox" checked={chosenLevels.includes(x)} onChange={e=>setChosenLevels(old=>e.target.checked?[...old,x]:old.filter(v=>v!==x))}/>{x}</label>)}</div></fieldset>
   {error&&<p className="auth-error" role="alert">{error}</p>}{success&&<p className="auth-success" role="status">{success}</p>}
   <button className="button" disabled={busy}>{busy?"Saving…":"Save tutor profile"}</button>
  </form><p className="form-note">Current status: {profile?.moderation_status??"Not submitted"}</p></section>
  <section className="dashboard-card"><span className="eyebrow">Tuition opportunities</span><h2>Open parent requests</h2>{!approved?<p>Only approved tutor profiles can view and apply to open tuition requests. Your profile status is {profile?.moderation_status??"not submitted"}.</p>:requests.length===0?<p>There are no open requests matching at the moment.</p>:<div className="request-list">{requests.map(r=><article className="request-row" key={r.id}><strong>{(Array.isArray(r.subjects)?r.subjects[0]?.name:r.subjects?.name)??"Subject"} · {r.level}</strong><p>{r.preferred_area} · {r.lesson_format==="in_person"?"In person":r.lesson_format==="online"?"Online":"Either"} · Budget {r.budget_max_npr? `up to NPR ${r.budget_max_npr.toLocaleString("en-IN")}/hr`:"not specified"}</p><p>{r.learning_goals}</p>{appliedIds.includes(r.id)?<span className="status-pill">Application sent</span>:<form className="request-form compact-form" onSubmit={e=>apply(e,r.id)}><label>Your proposed hourly rate (NPR)<input name="rate" type="number" required min="100" max="20000" defaultValue={rate||""}/></label><label>Introduction<textarea name="message" rows={2} maxLength={1200} placeholder="Briefly explain why you are a good fit."/></label><button className="button" disabled={applicationBusy===r.id}>{applicationBusy===r.id?"Sending…":"Apply to request"}</button></form>}</article>)}</div>}{applicationError&&<p className="auth-error" role="alert">{applicationError}</p>}</section>
 </div>;
}
