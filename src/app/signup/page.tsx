import AuthForm from "@/components/auth-form";
import Link from "next/link";
export default function SignupPage(){return <main className="shell auth-shell"><Link className="brand" href="/">TutorSathi.</Link><section className="auth-intro"><span className="eyebrow">Join TutorSathi</span><h1>Start with the right <em>learning connection.</em></h1><p>Create an adult account as a parent/guardian or tutor. Email verification will be required.</p></section><AuthForm mode="signup"/><Link className="text-link" href="/">← Back to marketplace</Link></main>}
