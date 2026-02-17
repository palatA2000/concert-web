"use client";

import { FormEvent, useCallback, useEffect, useMemo, useState } from "react";
import { CircleUserRound, Save, Trash2, UserRound } from "lucide-react";
import Swal from "sweetalert2";
import { getMe } from "@/app/auth/services/auth.service";
import {
  cancelConcertReservation,
  createConcert,
  deleteConcert,
  getActiveConcerts,
  getConcerts,
  getReservationSummary,
  reserveConcert,
  type ActiveConcert,
  type Concert,
  type ReservationSummary,
} from "@/app/concerts/services/concert.service";

type StatCard = {
  id: string;
  label: string;
  value: string;
  tone: "blue" | "green" | "red";
};

const statToneClass: Record<StatCard["tone"], string> = {
  blue: "bg-cyan-700",
  green: "bg-teal-500",
  red: "bg-red-500",
};

type DashboardTab = "overview" | "create";
const DEFAULT_TOTAL_SEATS = "500";
const PAGE_SIZE = 10;

function isAdminRole(role: string | null): boolean {
  return role?.toLowerCase() === "admin";
}

function isCustomerRole(role: string | null): boolean {
  const normalizedRole = role?.toLowerCase();
  return normalizedRole === "customer" || normalizedRole === "user";
}

export default function ConcertsPage() {
  const [userRole, setUserRole] = useState<string | null>(null);
  const [isRoleLoading, setIsRoleLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<DashboardTab>("overview");
  const [summary, setSummary] = useState<ReservationSummary | null>(null);
  const [concerts, setConcerts] = useState<Concert[]>([]);
  const [activeConcerts, setActiveConcerts] = useState<ActiveConcert[]>([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [isLoading, setIsLoading] = useState(true);
  const [loadErrorMessage, setLoadErrorMessage] = useState<string | null>(null);
  const [deletingConcertId, setDeletingConcertId] = useState<number | null>(
    null,
  );
  const [updatingReservationConcertId, setUpdatingReservationConcertId] =
    useState<number | null>(null);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [totalSeats, setTotalSeats] = useState(DEFAULT_TOTAL_SEATS);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formErrorMessage, setFormErrorMessage] = useState<string | null>(null);

  const isAdmin = isAdminRole(userRole);
  const isCustomer = isCustomerRole(userRole);
  const isOverviewTab = activeTab === "overview";
  const stats = useMemo<StatCard[]>(
    () => [
      {
        id: "total",
        label: "Total of seats",
        value: summary ? String(summary.totalSeats) : "-",
        tone: "blue",
      },
      {
        id: "reserve",
        label: "Reserve",
        value: summary ? String(summary.reserve) : "-",
        tone: "green",
      },
      {
        id: "cancel",
        label: "Cancel",
        value: summary ? String(summary.cancel) : "-",
        tone: "red",
      },
    ],
    [summary],
  );

  const loadUserRole = useCallback(async () => {
    setLoadErrorMessage(null);
    setIsRoleLoading(true);

    try {
      const user = await getMe();
      setUserRole(user.role);
    } catch (error) {
      setUserRole(null);
      setLoadErrorMessage(
        error instanceof Error ? error.message : "Unable to load user data.",
      );
    } finally {
      setIsRoleLoading(false);
    }
  }, []);

  const loadDashboardData = useCallback(async (page: number) => {
    setLoadErrorMessage(null);

    try {
      const [summaryResponse, concertsResponse] = await Promise.all([
        getReservationSummary(),
        getConcerts(page, PAGE_SIZE),
      ]);
      const nextTotalPages = Math.max(
        1,
        concertsResponse.pagination.totalPages,
      );

      setSummary(summaryResponse);
      setTotalPages(nextTotalPages);

      if (page > nextTotalPages) {
        setCurrentPage(nextTotalPages);
        return;
      }

      setConcerts(concertsResponse.data.filter((concert) => !concert.isDelete));
    } catch (error) {
      setLoadErrorMessage(
        error instanceof Error ? error.message : "Unable to load dashboard.",
      );
    } finally {
      setIsLoading(false);
    }
  }, []);

  const loadActiveConcertData = useCallback(async (page: number) => {
    setLoadErrorMessage(null);

    try {
      const activeConcertResponse = await getActiveConcerts(page, PAGE_SIZE);
      const nextTotalPages = Math.max(
        1,
        activeConcertResponse.pagination.totalPages,
      );

      setTotalPages(nextTotalPages);

      if (page > nextTotalPages) {
        setCurrentPage(nextTotalPages);
        return;
      }

      setActiveConcerts(
        activeConcertResponse.data.filter((concert) => !concert.isDelete),
      );
    } catch (error) {
      setLoadErrorMessage(
        error instanceof Error
          ? error.message
          : "Unable to load active concerts.",
      );
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadUserRole();
  }, [loadUserRole]);

  useEffect(() => {
    if (isRoleLoading || userRole === null) {
      return;
    }

    if (!isAdmin && !isCustomer) {
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    if (isAdmin) {
      void loadDashboardData(currentPage);
      return;
    }

    void loadActiveConcertData(currentPage);
  }, [
    currentPage,
    isAdmin,
    isCustomer,
    isRoleLoading,
    loadActiveConcertData,
    loadDashboardData,
    userRole,
  ]);

  const retryLoad = () => {
    if (isRoleLoading) {
      return;
    }

    if (userRole === null) {
      void loadUserRole();
      return;
    }

    setIsLoading(true);
    if (isAdmin) {
      void loadDashboardData(currentPage);
      return;
    }

    void loadActiveConcertData(currentPage);
  };

  const handleDeleteConcert = async (
    concertId: number,
    concertTitle: string,
  ) => {
    if (deletingConcertId !== null) {
      return;
    }

    const confirmation = await Swal.fire({
      icon: "error",
      iconHtml: "✕",
      titleText: "Are you sure to delete?",
      text: `"${concertTitle}"`,
      showCancelButton: true,
      confirmButtonText: "Yes, Delete",
      cancelButtonText: "Cancel",
      buttonsStyling: false,
      reverseButtons: true,
      focusCancel: true,
      customClass: {
        popup: "concert-delete-popup",
        title: "concert-delete-title",
        htmlContainer: "concert-delete-subtitle",
        icon: "concert-delete-icon",
        actions: "concert-delete-actions",
        confirmButton: "concert-delete-confirm",
        cancelButton: "concert-delete-cancel",
      },
    });

    if (!confirmation.isConfirmed) {
      return;
    }

    setDeletingConcertId(concertId);

    try {
      await deleteConcert(concertId);
      setIsLoading(true);
      await loadDashboardData(currentPage);
      await Swal.fire({
        toast: true,
        position: "top-right",
        icon: "success",
        title: "Delete successfully",
        showConfirmButton: false,
        timer: 2200,
        timerProgressBar: false,
        showCloseButton: true,
        customClass: {
          popup: "concert-toast-success",
          title: "concert-toast-title",
          closeButton: "concert-toast-close",
          icon: "concert-toast-icon",
        },
      });
    } catch (error) {
      await Swal.fire({
        toast: true,
        position: "top-right",
        icon: "error",
        title:
          error instanceof Error ? error.message : "Unable to delete concert.",
        showConfirmButton: false,
        timer: 2600,
        timerProgressBar: false,
        showCloseButton: true,
        customClass: {
          popup: "concert-toast-error",
          title: "concert-toast-title",
          closeButton: "concert-toast-close",
          icon: "concert-toast-icon",
        },
      });
    } finally {
      setDeletingConcertId(null);
    }
  };

  const handleCreateConcert = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (isSubmitting) {
      return;
    }

    const trimmedTitle = title.trim();
    const trimmedDescription = description.trim();
    const trimmedTotalSeats = totalSeats.trim();
    const parsedTotalSeats = Number(trimmedTotalSeats);

    if (!trimmedTitle) {
      setFormErrorMessage("Please input concert name.");
      return;
    }

    if (
      !trimmedTotalSeats ||
      !Number.isInteger(parsedTotalSeats) ||
      parsedTotalSeats < 0
    ) {
      setFormErrorMessage("Please input valid total seats.");
      return;
    }

    setIsSubmitting(true);
    setFormErrorMessage(null);

    try {
      await createConcert({
        title: trimmedTitle,
        description: trimmedDescription || undefined,
        totalSeats: parsedTotalSeats,
      });

      setTitle("");
      setDescription("");
      setTotalSeats(DEFAULT_TOTAL_SEATS);
      setActiveTab("overview");
      if (currentPage === 1) {
        setIsLoading(true);
        await loadDashboardData(1);
      } else {
        setCurrentPage(1);
      }

      await Swal.fire({
        toast: true,
        position: "top-right",
        icon: "success",
        title: "Concert created successfully",
        showConfirmButton: false,
        timer: 2200,
        timerProgressBar: false,
        showCloseButton: true,
        customClass: {
          popup: "concert-toast-success",
          title: "concert-toast-title",
          closeButton: "concert-toast-close",
          icon: "concert-toast-icon",
        },
      });
    } catch (error) {
      await Swal.fire({
        toast: true,
        position: "top-right",
        icon: "error",
        title:
          error instanceof Error ? error.message : "Unable to create concert.",
        showConfirmButton: false,
        timer: 2600,
        timerProgressBar: false,
        showCloseButton: true,
        customClass: {
          popup: "concert-toast-error",
          title: "concert-toast-title",
          closeButton: "concert-toast-close",
          icon: "concert-toast-icon",
        },
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleToggleReservation = async (concert: ActiveConcert) => {
    if (updatingReservationConcertId !== null) {
      return;
    }

    if (!concert.isReserved && concert.isOutOfSeat) {
      return;
    }

    setUpdatingReservationConcertId(concert.id);

    try {
      if (concert.isReserved) {
        await cancelConcertReservation(concert.id);
      } else {
        await reserveConcert(concert.id);
      }

      setIsLoading(true);
      await loadActiveConcertData(currentPage);

      Swal.fire({
        toast: true,
        position: "top-right",
        icon: "success",
        title: concert.isReserved
          ? "Cancel successfully"
          : "Reserve successfully",
        showConfirmButton: false,
        timer: 2200,
        timerProgressBar: false,
        showCloseButton: true,
        customClass: {
          popup: "concert-toast-success",
          title: "concert-toast-title",
          closeButton: "concert-toast-close",
          icon: "concert-toast-icon",
        },
      });
    } catch (error) {
      await Swal.fire({
        toast: true,
        position: "top-right",
        icon: "error",
        title:
          error instanceof Error
            ? error.message
            : "Unable to update reservation.",
        showConfirmButton: false,
        timer: 2600,
        timerProgressBar: false,
        showCloseButton: true,
        customClass: {
          popup: "concert-toast-error",
          title: "concert-toast-title",
          closeButton: "concert-toast-close",
          icon: "concert-toast-icon",
        },
      });
    } finally {
      setUpdatingReservationConcertId(null);
    }
  };

  if (isRoleLoading) {
    return (
      <article className="animate-fade-up rounded-md border border-slate-300 bg-white p-5">
        <p className="text-base text-slate-700">Loading user data...</p>
      </article>
    );
  }

  if (userRole === null || (!isAdmin && !isCustomer)) {
    return (
      <article className="animate-fade-up rounded-md border border-slate-300 bg-white p-5">
        <p className="text-base text-red-600">
          {loadErrorMessage ?? "Unable to identify current user role."}
        </p>
        <button
          type="button"
          onClick={retryLoad}
          className="mt-3 inline-flex min-h-11 cursor-pointer items-center rounded bg-sky-600 px-4 py-2 text-sm font-semibold text-white transition-colors duration-200 hover:bg-sky-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-600"
        >
          Retry
        </button>
      </article>
    );
  }

  if (!isAdmin) {
    return (
      <div className="mt-4 space-y-6">
        {isLoading ? (
          <article className="animate-fade-up rounded-md border border-slate-300 bg-white p-5">
            <p className="text-base text-slate-700">
              Loading active concerts...
            </p>
          </article>
        ) : loadErrorMessage ? (
          <article className="animate-fade-up rounded-md border border-slate-300 bg-white p-5">
            <p className="text-base text-red-600">{loadErrorMessage}</p>
            <button
              type="button"
              onClick={retryLoad}
              className="mt-3 inline-flex min-h-11 cursor-pointer items-center rounded bg-sky-600 px-4 py-2 text-sm font-semibold text-white transition-colors duration-200 hover:bg-sky-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-600"
            >
              Retry
            </button>
          </article>
        ) : activeConcerts.length === 0 ? (
          <article className="animate-fade-up rounded-md border border-slate-300 bg-white p-5">
            <p className="text-base text-slate-700">
              No active concerts found.
            </p>
          </article>
        ) : (
          activeConcerts.map((concert, index) => {
            const isUpdatingReservation =
              updatingReservationConcertId === concert.id;
            const isReserveDisabled =
              !concert.isReserved && concert.isOutOfSeat;
            const isButtonDisabled =
              updatingReservationConcertId !== null || isReserveDisabled;

            return (
              <article
                key={concert.id}
                className={`rounded-md border border-slate-300 bg-white p-5 ${
                  index > 0 ? "animate-fade-up-delay" : "animate-fade-up"
                }`}
              >
                <h2 className="mb-3 text-4xl font-display text-sky-500 sm:text-3xl">
                  {concert.title}
                </h2>
                <hr className="mb-4 border-slate-300" />
                <p className="mb-6 max-w-4xl text-base leading-7 text-slate-800 sm:text-lg">
                  {concert.description ?? "-"}
                </p>
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="inline-flex items-center gap-2 text-xl text-slate-800">
                    <CircleUserRound
                      className="h-5 w-5"
                      strokeWidth={1.8}
                      aria-hidden="true"
                    />
                    {concert.availableSeats}
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      void handleToggleReservation(concert);
                    }}
                    disabled={isButtonDisabled}
                    className={`inline-flex min-h-11 min-w-28 cursor-pointer items-center justify-center rounded px-4 py-2 text-lg font-semibold text-white transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 disabled:cursor-not-allowed disabled:opacity-70 ${
                      concert.isReserved
                        ? "bg-red-500 hover:bg-red-600 focus-visible:outline-red-500"
                        : "bg-sky-600 hover:bg-sky-700 focus-visible:outline-sky-600"
                    } ${isReserveDisabled ? "bg-slate-500 hover:bg-slate-500" : ""}`}
                  >
                    {isUpdatingReservation
                      ? concert.isReserved
                        ? "Canceling..."
                        : "Reserving..."
                      : isReserveDisabled
                        ? "Out of seats"
                        : concert.isReserved
                          ? "Cancel"
                          : "Reserve"}
                  </button>
                </div>
              </article>
            );
          })
        )}

        {!isLoading && !loadErrorMessage && totalPages > 1 && (
          <div className="flex items-center justify-between rounded-md border border-slate-300 bg-white px-4 py-3">
            <p className="text-sm font-medium text-slate-700">
              Page {currentPage} of {totalPages}
            </p>
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={currentPage === 1}
                onClick={() => setCurrentPage((previous) => previous - 1)}
                className="inline-flex min-h-10 cursor-pointer items-center rounded border border-slate-300 px-3 py-1 text-sm font-semibold text-slate-700 transition-colors duration-200 hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-50"
              >
                Previous
              </button>
              <button
                type="button"
                disabled={currentPage === totalPages}
                onClick={() => setCurrentPage((previous) => previous + 1)}
                className="inline-flex min-h-10 cursor-pointer items-center rounded border border-slate-300 px-3 py-1 text-sm font-semibold text-slate-700 transition-colors duration-200 hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-50"
              >
                Next
              </button>
            </div>
          </div>
        )}
      </div>
    );
  }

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
          onClick={() => {
            setActiveTab("overview");
            setFormErrorMessage(null);
          }}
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
          onClick={() => {
            setActiveTab("create");
            setFormErrorMessage(null);
          }}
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
          {isLoading ? (
            <article className="animate-fade-up rounded-md border border-slate-300 bg-white p-5">
              <p className="text-base text-slate-700">Loading concerts...</p>
            </article>
          ) : loadErrorMessage ? (
            <article className="animate-fade-up rounded-md border border-slate-300 bg-white p-5">
              <p className="text-base text-red-600">{loadErrorMessage}</p>
              <button
                type="button"
                onClick={retryLoad}
                className="mt-3 inline-flex min-h-11 cursor-pointer items-center rounded bg-sky-600 px-4 py-2 text-sm font-semibold text-white transition-colors duration-200 hover:bg-sky-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-600"
              >
                Retry
              </button>
            </article>
          ) : concerts.length === 0 ? (
            <article className="animate-fade-up rounded-md border border-slate-300 bg-white p-5">
              <p className="text-base text-slate-700">No concerts found.</p>
            </article>
          ) : (
            concerts.map((concert, index) => (
              <article
                key={concert.id}
                className={`rounded-md border border-slate-300 bg-white p-5 ${
                  index > 0 ? "animate-fade-up-delay" : "animate-fade-up"
                }`}
              >
                <h2 className="mb-3 text-4xl font-display text-sky-500 sm:text-3xl">
                  {concert.title}
                </h2>
                <hr className="mb-4 border-slate-300" />
                <p className="mb-6 max-w-4xl text-base leading-7 text-slate-800 sm:text-lg">
                  {concert.description ?? "-"}
                </p>
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="inline-flex items-center gap-2 text-xl text-slate-800">
                    <CircleUserRound
                      className="h-5 w-5"
                      strokeWidth={1.8}
                      aria-hidden="true"
                    />
                    {concert.totalSeats}
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      void handleDeleteConcert(concert.id, concert.title);
                    }}
                    disabled={deletingConcertId !== null}
                    className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded bg-red-500 px-4 py-2 text-lg font-semibold text-white transition-colors duration-200 hover:bg-red-600 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-500 disabled:cursor-not-allowed disabled:opacity-70"
                  >
                    <Trash2
                      className="h-4 w-4"
                      strokeWidth={1.8}
                      aria-hidden="true"
                    />
                    {deletingConcertId === concert.id
                      ? "Deleting..."
                      : "Delete"}
                  </button>
                </div>
              </article>
            ))
          )}

          {!isLoading && !loadErrorMessage && totalPages > 1 && (
            <div className="flex items-center justify-between rounded-md border border-slate-300 bg-white px-4 py-3">
              <p className="text-sm font-medium text-slate-700">
                Page {currentPage} of {totalPages}
              </p>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={currentPage === 1}
                  onClick={() => setCurrentPage((previous) => previous - 1)}
                  className="inline-flex min-h-10 cursor-pointer items-center rounded border border-slate-300 px-3 py-1 text-sm font-semibold text-slate-700 transition-colors duration-200 hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  Previous
                </button>
                <button
                  type="button"
                  disabled={currentPage === totalPages}
                  onClick={() => setCurrentPage((previous) => previous + 1)}
                  className="inline-flex min-h-10 cursor-pointer items-center rounded border border-slate-300 px-3 py-1 text-sm font-semibold text-slate-700 transition-colors duration-200 hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  Next
                </button>
              </div>
            </div>
          )}
        </div>
      ) : (
        <article className="mt-6 animate-fade-up rounded-md border border-slate-300 bg-[#efefef] p-5 sm:p-6">
          <h2 className="text-4xl font-display text-sky-500 sm:text-5xl">
            Create
          </h2>
          <hr className="my-4 border-slate-300" />

          <form className="space-y-4" onSubmit={handleCreateConcert}>
            <div className="grid gap-4 md:grid-cols-2">
              <label className="block">
                <span className="mb-2 block text-lg text-slate-900">
                  Concert Name
                </span>
                <input
                  type="text"
                  placeholder="Please input concert name"
                  value={title}
                  onChange={(event) => setTitle(event.target.value)}
                  disabled={isSubmitting}
                  required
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
                    value={totalSeats}
                    onChange={(event) => setTotalSeats(event.target.value)}
                    disabled={isSubmitting}
                    required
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
                value={description}
                onChange={(event) => setDescription(event.target.value)}
                disabled={isSubmitting}
                className="w-full rounded border border-slate-400 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan-700"
              />
            </label>

            {formErrorMessage && (
              <p className="text-sm font-medium text-red-600" role="alert">
                {formErrorMessage}
              </p>
            )}

            <div className="flex justify-end pt-2">
              <button
                type="submit"
                disabled={isSubmitting}
                className="inline-flex min-h-11 cursor-pointer items-center gap-2 rounded bg-sky-600 px-5 py-2 text-lg font-semibold text-white transition-colors duration-200 hover:bg-sky-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-600"
              >
                <Save
                  className="h-4 w-4"
                  strokeWidth={1.8}
                  aria-hidden="true"
                />
                {isSubmitting ? "Saving..." : "Save"}
              </button>
            </div>
          </form>
        </article>
      )}
    </>
  );
}
