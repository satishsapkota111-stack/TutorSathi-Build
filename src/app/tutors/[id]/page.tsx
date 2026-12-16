import {notFound} from "next/navigation";
import Link from "next/link";
import {createClient} from "@/lib/supabase/server";
import {demoTutors} from "@/data/demo-tutors";

type Props={params:Promise<{id:string}>};
export default async function TutorProfile({params}:Props){
 const {id}=await params;
 const supabase=await createClient();
 if(supabase){
  const {data}=await supabase.from("tutor_profiles").select("id,public_name,headline,bio,experience_years,service_areas,lesson_format,hourly_rate_npr,tutor_subjects(level,subjects(name))").eq("id",id).eq("moderation_status","approved").maybeSingle();
  if(data){
   const links=(data.tutor_subjects??[]) as unknown as Array<{level:string;subjects:{name:string}|Array<{name:string}>|null}>;
   const subjects=[...new Set(links.flatMap(link=>Array.isArray(link.subjects)?link.subjects.map(subject=>subject.name):link.subjects?[link.subjects.name]:[]))];
   const levels=[...new Set(links.map(x=>x.level))];
   return <main className="shell"><Link className="brand" href="/">TutorSathi.</Link><section className="profile-panel"><span className="eyebrow">Approved tutor listing</span><div className="profile-heading"><div className="avatar profile-avatar">{(data.public_name||"T").split(/\s+/).slice(0,2).map((x:string)=>x[0]??"").join("").toUpperCase()}</div><div><h1>{data.public_name}</h1><p>{data.headline||subjects.join(" & ")}</p></div></div><p className="profile-bio">{data.bio||"Tutor profile approved for public discovery."}</p><div className="profile-facts"><div><small>Subjects</small><strong>{subjects.join(", ")||"Not specified"}</strong></div><div><small>Levels</small><strong>{levels.join(", ")||"Ask tutor"}</strong></div><div><small>Areas</small><strong>{(data.service_areas??[]).join(", ")||"Flexible"}</strong></div><div><small>Format</small><strong>{data.lesson_format==="in_person"?"In person":data.lesson_format==="online"?"Online":"Online or in person"}</strong></div><div><small>Experience</small><strong>{data.experience_years} years</strong></div><div><small>Hourly rate</small><strong>{data.hourly_rate_npr? `NPR ${data.hourly_rate_npr.toLocaleString("en-IN")}`:"On request"}</strong></div></div><div className="notice-card"><strong>Interested in lessons?</strong><p>Sign in as a parent or guardian to create a tuition request. TutorSathi will not share learner contact details publicly.</p><a className="button" href="/request">Create a tuition request →</a></div></section><Link className="text-link" href="/#find-tutors">← Back to tutor search</Link></main>;
  }
 }
 const sample=demoTutors.find(item=>item.id===id);
 if(!sample)notFound();
 return <main className="shell"><Link className="brand" href="/">TutorSathi.</Link><section className="profile-panel"><span className="eyebrow">Sample tutor profile · not a real listing</span><div className="profile-heading"><div className="avatar profile-avatar">{sample.initials}</div><div><h1>{sample.name}</h1><p>{sample.focus}</p></div></div><p className="profile-bio">{sample.bio}</p><div className="profile-facts"><div><small>Subjects</small><strong>{sample.subjects.join(", ")}</strong></div><div><small>Levels</small><strong>{sample.levels.join(", ")}</strong></div><div><small>Area</small><strong>{sample.area}</strong></div><div><small>Format</small><strong>{sample.format}</strong></div><div><small>Experience</small><strong>{sample.experience} years</strong></div><div><small>Sample rate</small><strong>NPR {sample.rate.toLocaleString("en-IN")} / hour</strong></div></div><div className="notice-card"><strong>Demonstration profile</strong><p>This is illustrative content, not a real or verified tutor. You can still preview how to submit a tuition request.</p><a className="button secondary" href="/request">Preview a tuition request</a></div></section><Link className="text-link" href="/#find-tutors">← Back to tutor search</Link></main>;
}
