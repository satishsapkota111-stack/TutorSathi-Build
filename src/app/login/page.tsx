import AuthForm from "@/components/auth-form";
import Link from "next/link";
export default function LoginPage(){return <main className="shell auth-shell"><Link className="brand" href="/">TutorSathi.</Link><section className="auth-intro"><span className="eyebrow">Welcome back</span><h1>Your learning space, <em>ready when you are.</em></h1><p>Sign in to continue to your TutorSathi account.</p></section><AuthForm mode="signin"/><Link className="text-link" href="/">← Back to marketplace</Link></main>}
