import Link from "next/link";
import {redirect} from "next/navigation";
import {createClient} from "@/lib/supabase/server";
import {getCurrentProfile} from "@/lib/marketplace";
import TutorWorkspace from "@/components/tutor-workspace";
import BookingCenter from "@/components/booking-center";
export default async function TutorDashboard(){
 const profile=await getCurrentProfile();
 if(!profile)redirect("/login");
 if(profile.role!=="tutor")redirect("/account");
 const supabase=await createClient();
 if(!supabase)redirect("/login");
 const {data:tutor}=await supabase.from("tutor_profiles").select("id,public_name,headline,bio,experience_years,service_areas,lesson_format,hourly_rate_npr,moderation_status,tutor_subjects(level,subjects(name))").eq("user_id",profile.id).maybeSingle();
 const {data:requests}=tutor?.moderation_status==="approved"?await supabase.from("tuition_requests").select("id,level,preferred_area,lesson_format,budget_max_npr,learning_goals,subjects(name)").eq("status","open").order("created_at",{ascending:false}).limit(30):{data:[]};
 const {data:applications}=await supabase.from("request_applications").select("request_id,status").eq("tutor_user_id",profile.id);
 const {data:bookingRows}=await supabase.from("bookings").select("id,starts_at,status,created_at,profiles!bookings_parent_id_fkey(display_name)").eq("tutor_user_id",profile.id).order("created_at",{ascending:false}).limit(30);
 const bookings=(bookingRows??[]).map(b=>({id:b.id,starts_at:b.starts_at,status:b.status,created_at:b.created_at,other_name:(Array.isArray(b.profiles)?b.profiles[0]?.display_name:b.profiles?.display_name)??"Family"}));
 return <main className="shell"><Link className="brand" href="/">TutorSathi.</Link><section className="page-hero"><span className="eyebrow">Tutor workspace</span><h1>Your teaching journey, <em>in one place.</em></h1><p>Submit your public profile for review, then respond to parent tuition requests after approval.</p></section><TutorWorkspace profile={tutor as never} requests={(requests??[]) as never} appliedIds={(applications??[]).map(a=>a.request_id)}/><BookingCenter bookings={bookings} role="tutor"/></main>;
}
