const features = [
  { title: "Find a tutor", text: "Discover tutors by subject, level and location, with clear profiles to help families choose." },
  { title: "Learn with confidence", text: "Keep tuition requests, applications and schedules together in one simple place." },
  { title: "Built for families", text: "Parent-aware account flows and safety checks are part of the foundation, not an afterthought." },
];
export default function Home() {
  return <main className="shell">
    <nav className="nav" aria-label="Main navigation"><a className="brand" href="/">TutorSathi</a><div className="navlinks"><a href="#how">How it works</a><a href="#features">For tutors</a><a href="#safety">Safety</a></div></nav>
    <section className="hero" id="how"><div><span className="eyebrow">A better way to learn in Nepal</span><h1>The right tutor can change everything.</h1><p>Find trusted learning support, connect with tutors and make every lesson count. TutorSathi is being built for students, parents and tutors across Nepal.</p><div className="actions"><a className="button" href="mailto:hello@tutorsathi.app?subject=TutorSathi%20early%20access">Join early access</a><a className="button secondary" href="#features">Explore the platform</a></div></div><aside className="panel" id="safety"><h2>Learning starts with trust.</h2><p>Profiles, clear tuition requests and family-aware safety controls will help make the connection between learners and tutors more transparent.</p><strong>Launching in stages · Nepal first</strong></aside></section>
    <section className="featuregrid" id="features">{features.map(feature => <article className="feature" key={feature.title}><h3>{feature.title}</h3><p>{feature.text}</p></article>)}</section>
    <footer className="footer">TutorSathi · Built to connect learners and great teachers.</footer>
  </main>;
}
