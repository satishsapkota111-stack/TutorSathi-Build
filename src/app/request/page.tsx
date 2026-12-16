import Link from "next/link";
import TuitionRequestForm from "@/components/tuition-request-form";
import {getCurrentProfile} from "@/lib/marketplace";
export default async function TuitionRequestPage(){
 const profile=await getCurrentProfile();
 return <main className="shell"><Link className="brand" href="/">TutorSathi.</Link><section className="page-hero"><span className="eyebrow">Tuition request</span><h1>Tell us what <em>you need.</em></h1><p>Publish a learning request for approved tutors. Keep learner identity and contact details private.</p></section><TuitionRequestForm role={profile?.role??null}/><p className="demo-disclaimer">TutorSathi does not currently process payments or arrange lesson logistics. Agree lesson terms directly only after reviewing the tutor and keeping guardian oversight.</p></main>;
}
