import Link from "next/link";

type StatCard = {
  id: string;
  label: string;
  value: string;
  tone: "blue" | "green" | "red";
};

type Concert = {
  title: string;
  description: string;
  seats: string;
};

const stats: StatCard[] = [
  { id: "total", label: "Total of seats", value: "500", tone: "blue" },
  { id: "reserve", label: "Reserve", value: "120", tone: "green" },
  { id: "cancel", label: "Cancel", value: "12", tone: "red" },
];

const concerts: Concert[] = [
  {
    title: "Concert Name 1",
    description:
      "Lorem ipsum dolor sit amet consectetur. Elit purus nam gravida porttitor nibh urna sit ornare a. Proin dolor morbi id ornare aenean non. Fusce dignissim turpis sed non est orci sed in. Blandit ut purus nunc sed donec commodo morbi diam scelerisque.",
    seats: "500",
  },
  {
    title: "Concert Name 2",
    description:
      "Lorem ipsum dolor sit amet consectetur. Elit purus nam gravida porttitor nibh urna sit ornare a.",
    seats: "200",
  },
];

const statToneClass: Record<StatCard["tone"], string> = {
  blue: "bg-cyan-700",
  green: "bg-teal-500",
  red: "bg-red-500",
};

function UserIcon() {
  return (
    <svg
      className="h-5 w-5"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      aria-hidden="true"
    >
      <path
        d="M16 19a4 4 0 00-8 0M12 12a4 4 0 100-8 4 4 0 000 8z"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function HomeIcon() {
  return (
    <svg
      className="h-4 w-4"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      aria-hidden="true"
    >
      <path
        d="M4 10.5L12 4l8 6.5V20H4v-9.5zM9 20v-5h6v5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function HistoryIcon() {
  return (
    <svg
      className="h-4 w-4"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      aria-hidden="true"
    >
      <path
        d="M6 6h12v12H6zM8.5 9h7M8.5 12h7M8.5 15h4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function SwitchIcon() {
  return (
    <svg
      className="h-4 w-4"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      aria-hidden="true"
    >
      <path
        d="M8 7h11M8 17h11M5 9l3-2-3-2M19 15l-3 2 3 2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function LogoutIcon() {
  return (
    <svg
      className="h-4 w-4"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      aria-hidden="true"
    >
      <path
        d="M15 7l4 5-4 5M19 12H9M11 4H7a3 3 0 00-3 3v10a3 3 0 003 3h4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function DeleteIcon() {
  return (
    <svg
      className="h-4 w-4"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      aria-hidden="true"
    >
      <path
        d="M9 8V6h6v2M7 8h10M9 11v6M12 11v6M15 11v6M8 8l.7 11h6.6L16 8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export default function ConcertsPage() {
  return (
    <div className="min-h-screen bg-transparent">
      <main className="grid min-h-screen border-x border-slate-300 bg-[#ededed] md:grid-cols-[190px_1fr]">
        <aside className="flex flex-col border-b border-slate-300 px-3 py-5 md:border-r md:border-b-0">
          <div>
            <p className="mb-4 px-2 text-4xl font-bold text-slate-900">Admin</p>
            <nav className="space-y-2 text-base">
              <Link
                href="#"
                className="flex min-h-11 cursor-pointer items-center gap-2 rounded-md bg-slate-300/40 px-2 text-slate-800 transition-colors duration-200 hover:bg-slate-300/60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-700"
              >
                <HomeIcon />
                Home
              </Link>
              <Link
                href="#"
                className="flex min-h-11 cursor-pointer items-center gap-2 rounded-md px-2 text-slate-800 transition-colors duration-200 hover:bg-slate-300/40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-700"
              >
                <HistoryIcon />
                History
              </Link>
              <Link
                href="/"
                className="flex min-h-11 cursor-pointer items-center gap-2 rounded-md px-2 text-slate-800 transition-colors duration-200 hover:bg-slate-300/40 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-700"
              >
                <SwitchIcon />
                Switch to user
              </Link>
            </nav>
          </div>

          <Link
            href="/"
            className="mt-8 flex min-h-11 cursor-pointer items-center gap-2 px-2 text-base text-slate-800 transition-colors duration-200 hover:text-cyan-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-700 md:mt-auto"
          >
            <LogoutIcon />
            Logout
          </Link>
        </aside>

        <section className="p-4 sm:p-5">
          <div className="grid gap-4 md:grid-cols-3">
            {stats.map((stat, index) => (
              <article
                key={stat.id}
                className={`animate-fade-up rounded-md px-5 py-4 text-center text-white ${
                  statToneClass[stat.tone]
                } ${index > 0 ? "animate-fade-up-delay" : ""}`}
              >
                <div className="mb-2 inline-flex justify-center">
                  <UserIcon />
                </div>
                <p className="text-lg">{stat.label}</p>
                <p className="mt-2 text-5xl font-medium sm:text-[42px]">
                  {stat.value}
                </p>
              </article>
            ))}
          </div>

          <div className="mt-5 flex items-center gap-8 border-b border-slate-300">
            <button
              type="button"
              className="cursor-pointer border-b-2 border-sky-500 pb-2 text-lg font-semibold text-sky-600"
            >
              Overview
            </button>
            <button
              type="button"
              className="cursor-pointer pb-2 text-lg text-slate-600 transition-colors duration-200 hover:text-slate-800"
            >
              Create
            </button>
          </div>

          <div className="mt-4 space-y-6">
            {concerts.map((concert, index) => (
              <article
                key={concert.title}
                className={`rounded-md border border-slate-300 bg-white p-5 ${
                  index > 0 ? "animate-fade-up-delay" : "animate-fade-up"
                }`}
              >
                <h2 className="mb-3 text-4xl font-display text-sky-500 sm:text-3xl">
                  {concert.title}
                </h2>
                <hr className="mb-4 border-slate-300" />
                <p className="mb-6 max-w-4xl text-base leading-7 text-slate-800 sm:text-lg">
                  {concert.description}
                </p>
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="inline-flex items-center gap-2 text-xl text-slate-800">
                    <UserIcon />
                    {concert.seats}
                  </div>
                  <button
                    type="button"
                    className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded bg-red-500 px-4 py-2 text-lg font-semibold text-white transition-colors duration-200 hover:bg-red-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-500"
                  >
                    <DeleteIcon />
                    Delete
                  </button>
                </div>
              </article>
            ))}
          </div>
        </section>
      </main>
    </div>
  );
}
