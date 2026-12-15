import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

export default async function AccountPage(){
  const supabase = await createClient();
  if (!supabase) return <main className="shell"><h1>Account setup pending</h1><p>Connect the dedicated TutorSathi Supabase project to enable accounts.</p><Link className="text-link" href="/">Back to marketplace</Link></main>;
  const { data, error } = await supabase.auth.getClaims();
  const claims = data?.claims;
  if (error || !claims?.sub) redirect("/login");
  const { data: profile } = await supabase.from("profiles").select("display_name, role").eq("id", String(claims.sub)).maybeSingle();
  return <main className="shell"><Link className="brand" href="/">TutorSathi.</Link><section className="page-hero"><span className="eyebrow">Your account</span><h1>Welcome{profile?.display_name ? `, ${profile.display_name}` : ""}.</h1><p>Signed in as {String(claims.email ?? "verified account")}. Account type: {profile?.role ?? "profile setup pending"}.</p></section><div className="dashboard-grid"><article className="dashboard-card"><h2>Marketplace</h2><p>Find tutors and explore learning support.</p><Link className="text-link" href="/#find-tutors">Find tutors →</Link></article><article className="dashboard-card"><h2>{profile?.role === "tutor" ? "Tutor profile" : "Family space"}</h2><p>{profile?.role === "tutor" ? "Continue setting up your tutor profile." : "Manage family learning needs and tuition requests."}</p><Link className="text-link" href={profile?.role === "tutor" ? "/tutor" : "/parent"}>Open workspace →</Link></article></div><form action={async()=>{"use server";const client=await createClient();if(client)await client.auth.signOut();redirect("/");}}><button className="button secondary" type="submit">Sign out</button></form></main>;
}
