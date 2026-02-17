"use client";

import { useState } from "react";
import { CircleUserRound, Save, Trash2, UserRound } from "lucide-react";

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

type DashboardTab = "overview" | "create";

export default function ConcertsPage() {
  const [activeTab, setActiveTab] = useState<DashboardTab>("overview");

  const isOverviewTab = activeTab === "overview";

  return (
    <>
      <div className="grid gap-4 md:grid-cols-3">
        {stats.map((stat, index) => (
          <article
            key={stat.id}
            className={`animate-fade-up rounded-md px-5 py-4 text-center text-white ${
              statToneClass[stat.tone]
            } ${index > 0 ? "animate-fade-up-delay" : ""}`}
          >
            <div className="mb-2 inline-flex justify-center">
              <CircleUserRound
                className="h-5 w-5"
                strokeWidth={1.8}
                aria-hidden="true"
              />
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
          onClick={() => setActiveTab("overview")}
          aria-pressed={isOverviewTab}
          className={`cursor-pointer pb-2 text-lg transition-colors duration-200 ${
            isOverviewTab
              ? "border-b-2 border-sky-500 font-semibold text-sky-600"
              : "text-slate-600 hover:text-slate-800"
          }`}
        >
          Overview
        </button>
        <button
          type="button"
          onClick={() => setActiveTab("create")}
          aria-pressed={!isOverviewTab}
          className={`cursor-pointer pb-2 text-lg transition-colors duration-200 ${
            !isOverviewTab
              ? "border-b-2 border-sky-500 font-semibold text-sky-600"
              : "text-slate-600 hover:text-slate-800"
          }`}
        >
          Create
        </button>
      </div>

      {isOverviewTab ? (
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
                  <CircleUserRound
                    className="h-5 w-5"
                    strokeWidth={1.8}
                    aria-hidden="true"
                  />
                  {concert.seats}
                </div>
                <button
                  type="button"
                  className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded bg-red-500 px-4 py-2 text-lg font-semibold text-white transition-colors duration-200 hover:bg-red-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-500"
                >
                  <Trash2
                    className="h-4 w-4"
                    strokeWidth={1.8}
                    aria-hidden="true"
                  />
                  Delete
                </button>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <article className="mt-6 animate-fade-up rounded-md border border-slate-300 bg-[#efefef] p-5 sm:p-6">
          <h2 className="text-4xl font-display text-sky-500 sm:text-5xl">
            Create
          </h2>
          <hr className="my-4 border-slate-300" />

          <form className="space-y-4">
            <div className="grid gap-4 md:grid-cols-2">
              <label className="block">
                <span className="mb-2 block text-lg text-slate-900">
                  Concert Name
                </span>
                <input
                  type="text"
                  placeholder="Please input concert name"
                  className="h-11 w-full rounded border border-slate-400 bg-white px-3 text-sm text-slate-900 placeholder:text-slate-400 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-700"
                />
              </label>

              <label className="block">
                <span className="mb-2 block text-lg text-slate-900">
                  Total of seat
                </span>
                <span className="relative block">
                  <input
                    type="number"
                    min={0}
                    defaultValue="500"
                    className="h-11 w-full rounded border border-slate-400 bg-white px-3 pr-10 text-sm text-slate-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-700"
                  />
                  <UserRound
                    className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-700"
                    strokeWidth={1.8}
                    aria-hidden="true"
                  />
                </span>
              </label>
            </div>

            <label className="block">
              <span className="mb-2 block text-lg text-slate-900">
                Description
              </span>
              <textarea
                rows={4}
                placeholder="Please input description"
                className="w-full rounded border border-slate-400 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-700"
              />
            </label>

            <div className="flex justify-end pt-2">
              <button
                type="button"
                className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded bg-sky-600 px-5 py-2 text-lg font-semibold text-white transition-colors duration-200 hover:bg-sky-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-600"
              >
                <Save
                  className="h-4 w-4"
                  strokeWidth={1.8}
                  aria-hidden="true"
                />
                Save
              </button>
            </div>
          </form>
        </article>
      )}
    </>
  );
}
