import Link from "next/link";

export default function Home() {
  const highlights = [
    {
      title: "Live Acoustic Set",
      description: "Two-hour sunset session with local headline artists.",
    },
    {
      title: "Zero Ticket Cost",
      description: "Reservation required, but entry is completely free.",
    },
    {
      title: "City-Center Venue",
      description: "Easy transit access and indoor seating available.",
    },
  ];

  return (
    <div className="min-h-screen px-6 py-8 sm:px-10">
      <main className="mx-auto max-w-7xl">
        <header className="animate-fade-up mb-10 flex items-center justify-between rounded-2xl border border-border/90 bg-surface/85 px-5 py-4 backdrop-blur-sm">
          <p className="font-display text-2xl text-accent-strong">
            Free Concert
          </p>
          <div className="flex items-center gap-3">
            <Link
              href="/concerts"
              className="cursor-pointer rounded-xl bg-accent px-5 py-3 text-sm font-semibold text-white transition-colors duration-200 hover:bg-accent-strong focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
            >
              Reserve Seat
            </Link>
          </div>
        </header>

        <section className="mb-8 grid gap-8 lg:grid-cols-[1.1fr_0.9fr]">
          <div className="animate-fade-up-delay rounded-3xl border border-border bg-surface/95 p-7">
            <p className="mb-4 inline-flex rounded-full bg-surface-soft px-3 py-1 text-sm font-medium text-accent-strong">
              This Friday • 7:00 PM
            </p>
            <h1 className="mb-4 font-display text-4xl leading-tight text-accent-strong sm:text-5xl">
              Reserve Your Spot Before Seats Run Out
            </h1>
            <p className="max-w-xl text-lg leading-8 text-slate-700">
              Entry is free for everyone, but the venue has limited seating.
              Lock in your place now and jump into the reservation page in one
              click.
            </p>
            <div className="mt-8 flex flex-wrap gap-4">
              <Link
                href="/concerts"
                className="cursor-pointer rounded-xl bg-warm px-6 py-3 font-semibold text-white transition-transform duration-200 hover:-translate-y-0.5 hover:bg-orange-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-warm motion-reduce:hover:translate-y-0"
              >
                Enter Reservation
              </Link>
            </div>
          </div>

          <aside className="animate-fade-up rounded-3xl border border-border bg-surface/90 p-6">
            <p className="mb-6 text-sm font-semibold uppercase tracking-[0.12em] text-sky-700">
              Event Snapshot
            </p>
            <div className="space-y-5">
              <div>
                <p className="text-sm text-slate-600">Current Reservations</p>
                <p className="text-3xl font-bold text-accent-strong">2,500+</p>
              </div>
              <div>
                <p className="text-sm text-slate-600">Venue</p>
                <p className="text-xl font-semibold text-slate-800">
                  Riverfront Hall
                </p>
              </div>
              <div>
                <p className="text-sm text-slate-600">Doors Open</p>
                <p className="text-xl font-semibold text-slate-800">6:15 PM</p>
              </div>
            </div>
          </aside>
        </section>

        <section
          id="event-highlights"
          className="animate-fade-up-delay-2 grid gap-4 rounded-3xl border border-border bg-surface/95 p-6 sm:grid-cols-2 lg:grid-cols-3"
        >
          {highlights.map((highlight) => (
            <article
              key={highlight.title}
              className="rounded-2xl border border-sky-100 bg-sky-50/65 p-5"
            >
              <h2 className="mb-2 text-lg font-semibold text-accent-strong">
                {highlight.title}
              </h2>
              <p className="leading-7 text-slate-700">
                {highlight.description}
              </p>
            </article>
          ))}
        </section>
      </main>
    </div>
  );
}
