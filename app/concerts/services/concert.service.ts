import { apiClient, getApiErrorMessage } from "@/app/lib/axios";

export type ReservationSummary = {
  totalSeats: number;
  reserve: number;
  cancel: number;
};

export type Concert = {
  createdAt: string;
  updatedAt: string;
  id: number;
  title: string;
  description: string | null;
  totalSeats: number;
  availableSeats: number;
  isDelete: boolean;
};

export type ConcertPagination = {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
};

export type ConcertListResponse = {
  data: Concert[];
  pagination: ConcertPagination;
};

export type CreateConcertPayload = {
  title: string;
  description?: string;
  totalSeats: number;
};

function isReservationSummary(value: unknown): value is ReservationSummary {
  if (!value || typeof value !== "object") {
    return false;
  }

  const data = value as Partial<ReservationSummary>;

  return (
    typeof data.totalSeats === "number" &&
    typeof data.reserve === "number" &&
    typeof data.cancel === "number"
  );
}

function isConcert(value: unknown): value is Concert {
  if (!value || typeof value !== "object") {
    return false;
  }

  const data = value as Partial<Concert>;

  return (
    typeof data.createdAt === "string" &&
    typeof data.updatedAt === "string" &&
    typeof data.id === "number" &&
    typeof data.title === "string" &&
    (data.description === null || typeof data.description === "string") &&
    typeof data.totalSeats === "number" &&
    typeof data.availableSeats === "number" &&
    typeof data.isDelete === "boolean"
  );
}

function isConcertPagination(value: unknown): value is ConcertPagination {
  if (!value || typeof value !== "object") {
    return false;
  }

  const data = value as Partial<ConcertPagination>;

  return (
    typeof data.page === "number" &&
    typeof data.limit === "number" &&
    typeof data.total === "number" &&
    typeof data.totalPages === "number"
  );
}

function isConcertListResponse(value: unknown): value is ConcertListResponse {
  if (!value || typeof value !== "object") {
    return false;
  }

  const data = value as Partial<ConcertListResponse>;

  return (
    Array.isArray(data.data) &&
    data.data.every((item) => isConcert(item)) &&
    isConcertPagination(data.pagination)
  );
}

function parseReservationSummary(data: unknown): ReservationSummary {
  if (!isReservationSummary(data)) {
    throw new Error("Invalid reservation summary response.");
  }

  return data;
}

function parseConcert(data: unknown): Concert {
  if (!isConcert(data)) {
    throw new Error("Invalid concert response.");
  }

  return data;
}

function parseConcertListResponse(data: unknown): ConcertListResponse {
  if (!isConcertListResponse(data)) {
    throw new Error("Invalid concerts response.");
  }

  return data;
}

export async function getReservationSummary(): Promise<ReservationSummary> {
  try {
    const response = await apiClient.get<unknown>("/reservations/summary");
    return parseReservationSummary(response.data);
  } catch (error) {
    throw new Error(
      getApiErrorMessage(error, "Unable to load reservation summary."),
    );
  }
}

export async function getConcerts(
  page = 1,
  limit = 10,
): Promise<ConcertListResponse> {
  try {
    const response = await apiClient.get<unknown>("/concerts", {
      params: { page, limit },
    });
    return parseConcertListResponse(response.data);
  } catch (error) {
    throw new Error(getApiErrorMessage(error, "Unable to load concerts."));
  }
}

export async function createConcert(
  payload: CreateConcertPayload,
): Promise<Concert> {
  try {
    const response = await apiClient.post<unknown>("/concerts", payload);
    return parseConcert(response.data);
  } catch (error) {
    throw new Error(getApiErrorMessage(error, "Unable to create concert."));
  }
}

export async function deleteConcert(id: number): Promise<void> {
  try {
    await apiClient.delete(`/concerts/${id}`);
  } catch (error) {
    throw new Error(getApiErrorMessage(error, "Unable to delete concert."));
  }
}
