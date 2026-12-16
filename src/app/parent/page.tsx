import Link from "next/link";
import {redirect} from "next/navigation";
import {createClient} from "@/lib/supabase/server";
import {getCurrentProfile} from "@/lib/marketplace";
import ParentRequests from "@/components/parent-requests";
import BookingCenter from "@/components/booking-center";
export default async function ParentDashboard(){
 const profile=await getCurrentProfile();
 if(!profile)redirect("/login");
 if(profile.role!=="parent")redirect("/account");
 const supabase=await createClient();
 const {data}=await supabase!.from("tuition_requests").select("id,level,preferred_area,lesson_format,budget_max_npr,status,created_at,subjects(name),request_applications(id,status,proposed_hourly_rate_npr,message,profiles!request_applications_tutor_user_id_fkey(display_name))").order("created_at",{ascending:false}).limit(30);
 const requests=(data??[]) as unknown as Parameters<typeof ParentRequests>[0]["requests"];
 const {data:bookingRows}=await supabase!.from("bookings").select("id,starts_at,status,created_at,profiles!bookings_tutor_user_id_fkey(display_name)").eq("parent_id",profile.id).order("created_at",{ascending:false}).limit(30);
 const bookings=(bookingRows??[]).map(b=>({id:b.id,starts_at:b.starts_at,status:b.status,created_at:b.created_at,other_name:(Array.isArray(b.profiles)?b.profiles[0]?.display_name:b.profiles?.display_name)??"Tutor"}));
 return <main className="shell"><Link className="brand" href="/">TutorSathi.</Link><section className="page-hero"><span className="eyebrow">Family workspace</span><h1>Support their learning, <em>with clarity.</em></h1><p>Manage your published tuition requests and review tutor applications. Learner identity details stay private.</p></section><div className="dashboard-grid"><article className="dashboard-card"><span className="eyebrow">Tuition needs</span><h2>Find the right support</h2><p>Publish a request with the subject, level, area and lesson format.</p><Link className="button" href="/request">Create tuition request →</Link></article><article className="dashboard-card"><span className="eyebrow">Tutor discovery</span><h2>Compare approved profiles</h2><p>Browse approved tutors and see their teaching focus and rates.</p><Link className="text-link" href="/#find-tutors">Find tutors →</Link></article></div><ParentRequests requests={requests}/><BookingCenter bookings={bookings} role="parent"/><p className="form-note">Parents propose lesson times, tutors confirm them, and parents can mark completed lessons and leave a review. Payments are not yet included.</p></main>;
}
