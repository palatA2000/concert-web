"use client";

import { useCallback, useEffect, useState } from "react";
import {
  getReservationHistory,
  type ReservationHistoryRecord,
} from "@/app/concerts/services/concert.service";

const PAGE_SIZE = 10;

function formatDateTime(value: string): string {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "-";
  }

  return new Intl.DateTimeFormat("en-GB", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: false,
  })
    .format(date)
    .replace(",", "");
}

function formatStatus(value: string): string {
  const normalizedStatus = value.trim().toLowerCase();

  if (normalizedStatus === "reserve") {
    return "Reserve";
  }

  if (normalizedStatus === "cancel") {
    return "Cancel";
  }

  return value;
}

export default function ConcertsHistoryPage() {
  const [historyRecords, setHistoryRecords] = useState<
    ReservationHistoryRecord[]
  >([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [isLoading, setIsLoading] = useState(true);
  const [loadErrorMessage, setLoadErrorMessage] = useState<string | null>(null);

  const loadHistory = useCallback(async (page: number) => {
    setLoadErrorMessage(null);

    try {
      const historyResponse = await getReservationHistory(page, PAGE_SIZE);
      const nextTotalPages = Math.max(1, historyResponse.pagination.totalPages);

      setTotalPages(nextTotalPages);

      if (page > nextTotalPages) {
        setCurrentPage(nextTotalPages);
        return;
      }

      setHistoryRecords(historyResponse.data);
    } catch (error) {
      setLoadErrorMessage(
        error instanceof Error ? error.message : "Unable to load history.",
      );
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    setIsLoading(true);
    void loadHistory(currentPage);
  }, [currentPage, loadHistory]);

  return (
    <div className="space-y-4">
      {isLoading ? (
        <article className="animate-fade-up rounded-md border border-slate-300 bg-white p-5">
          <p className="text-base text-slate-700">Loading history...</p>
        </article>
      ) : loadErrorMessage ? (
        <article className="animate-fade-up rounded-md border border-slate-300 bg-white p-5">
          <p className="text-base text-red-600">{loadErrorMessage}</p>
          <button
            type="button"
            onClick={() => {
              setIsLoading(true);
              loadHistory(currentPage);
            }}
            className="mt-3 inline-flex min-h-11 cursor-pointer items-center rounded bg-sky-600 px-4 py-2 text-sm font-semibold text-white transition-colors duration-200 hover:bg-sky-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-600"
          >
            Retry
          </button>
        </article>
      ) : historyRecords.length === 0 ? (
        <article className="animate-fade-up rounded-md border border-slate-300 bg-white p-5">
          <p className="text-base text-slate-700">No history found.</p>
        </article>
      ) : (
        <div className="overflow-x-auto animate-fade-up">
          <table className="w-full min-w-[560px] border border-slate-400 bg-white text-left text-sm text-slate-800">
            <thead className="bg-slate-200 text-slate-900">
              <tr>
                <th className="border border-slate-400 px-2 py-1 font-semibold">
                  Date time
                </th>
                <th className="border border-slate-400 px-2 py-1 font-semibold">
                  Username
                </th>
                <th className="border border-slate-400 px-2 py-1 font-semibold">
                  Concert name
                </th>
                <th className="border border-slate-400 px-2 py-1 font-semibold">
                  Action
                </th>
              </tr>
            </thead>
            <tbody>
              {historyRecords.map((record, index) => (
                <tr
                  key={`${record.updateAt}-${record.concertTitle}-${record.status}-${index}`}
                >
                  <td className="border border-slate-400 px-2 py-1">
                    {formatDateTime(record.updateAt)}
                  </td>
                  <td className="border border-slate-400 px-2 py-1">
                    {record.name?.trim() || "-"}
                  </td>
                  <td className="border border-slate-400 px-2 py-1">
                    {record.concertTitle}
                  </td>
                  <td className="border border-slate-400 px-2 py-1">
                    {formatStatus(record.status)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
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
