import { apiClient, getApiErrorMessage } from "@/app/lib/axios";

export type ReservationSummary = {
  totalSeats: number;
  reserve: number;
  cancel: number;
};

export type ReservationHistoryRecord = {
  reservedAt: string;
  updateAt: string;
  name: string | null;
  concertTitle: string;
  status: string;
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

export type ActiveConcert = Concert & {
  isReserved: boolean;
  isOutOfSeat: boolean;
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

export type ActiveConcertListResponse = {
  data: ActiveConcert[];
  pagination: ConcertPagination;
};

export type ReservationHistoryResponse = {
  data: ReservationHistoryRecord[];
  pagination: ConcertPagination;
};

export type ReservationActionResponse = {
  concert: Concert;
  createdAt: string;
  updatedAt: string;
  id: number;
  userId: number;
  status: string;
  concertId: number;
  reservedAt: string;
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

function isActiveConcert(value: unknown): value is ActiveConcert {
  if (!isConcert(value)) {
    return false;
  }

  const data = value as Partial<ActiveConcert>;

  return (
    typeof data.isReserved === "boolean" &&
    typeof data.isOutOfSeat === "boolean"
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

function isActiveConcertListResponse(
  value: unknown,
): value is ActiveConcertListResponse {
  if (!value || typeof value !== "object") {
    return false;
  }

  const data = value as Partial<ActiveConcertListResponse>;

  return (
    Array.isArray(data.data) &&
    data.data.every((item) => isActiveConcert(item)) &&
    isConcertPagination(data.pagination)
  );
}

function parseReservationHistoryRecord(
  value: unknown,
): ReservationHistoryRecord {
  if (!value || typeof value !== "object") {
    throw new Error("Invalid reservation history response.");
  }

  const data = value as Partial<ReservationHistoryRecord> & {
    updatedAt?: unknown;
  };
  const updateAt =
    typeof data.updateAt === "string"
      ? data.updateAt
      : typeof data.updatedAt === "string"
        ? data.updatedAt
        : null;

  if (
    typeof data.reservedAt !== "string" ||
    updateAt === null ||
    (data.name !== null && typeof data.name !== "string") ||
    typeof data.concertTitle !== "string" ||
    typeof data.status !== "string"
  ) {
    throw new Error("Invalid reservation history response.");
  }

  return {
    reservedAt: data.reservedAt,
    updateAt,
    name: data.name,
    concertTitle: data.concertTitle,
    status: data.status,
  };
}

function parseReservationSummary(data: unknown): ReservationSummary {
  if (!isReservationSummary(data)) {
    throw new Error("Invalid reservation summary response.");
  }

  return data;
}

function parseReservationHistoryResponse(
  data: unknown,
): ReservationHistoryResponse {
  if (!data || typeof data !== "object") {
    throw new Error("Invalid reservation history response.");
  }

  const payload = data as Partial<ReservationHistoryResponse>;

  if (
    !Array.isArray(payload.data) ||
    !isConcertPagination(payload.pagination)
  ) {
    throw new Error("Invalid reservation history response.");
  }

  return {
    data: payload.data.map((record) => parseReservationHistoryRecord(record)),
    pagination: payload.pagination,
  };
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

function parseActiveConcertListResponse(
  data: unknown,
): ActiveConcertListResponse {
  if (!isActiveConcertListResponse(data)) {
    throw new Error("Invalid active concerts response.");
  }

  return data;
}

function parseReservationActionResponse(
  data: unknown,
): ReservationActionResponse {
  if (!data || typeof data !== "object") {
    throw new Error("Invalid reservation response.");
  }

  const payload = data as Partial<ReservationActionResponse>;

  if (
    !isConcert(payload.concert) ||
    typeof payload.createdAt !== "string" ||
    typeof payload.updatedAt !== "string" ||
    typeof payload.id !== "number" ||
    typeof payload.userId !== "number" ||
    typeof payload.status !== "string" ||
    typeof payload.concertId !== "number" ||
    typeof payload.reservedAt !== "string"
  ) {
    throw new Error("Invalid reservation response.");
  }

  return payload as ReservationActionResponse;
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

export async function getReservationHistory(
  page = 1,
  limit = 10,
): Promise<ReservationHistoryResponse> {
  try {
    const response = await apiClient.get<unknown>("/reservations/history", {
      params: { page, limit },
    });
    return parseReservationHistoryResponse(response.data);
  } catch (error) {
    throw new Error(
      getApiErrorMessage(error, "Unable to load reservation history."),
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

export async function getActiveConcerts(
  page = 1,
  limit = 10,
): Promise<ActiveConcertListResponse> {
  try {
    const response = await apiClient.get<unknown>("/concerts/active", {
      params: { page, limit },
    });
    return parseActiveConcertListResponse(response.data);
  } catch (error) {
    throw new Error(
      getApiErrorMessage(error, "Unable to load active concerts."),
    );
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

export async function reserveConcert(
  concertId: number,
): Promise<ReservationActionResponse> {
  try {
    const response = await apiClient.post<unknown>("/reservations", {
      concertId,
    });
    return parseReservationActionResponse(response.data);
  } catch (error) {
    throw new Error(getApiErrorMessage(error, "Unable to reserve concert."));
  }
}

export async function cancelConcertReservation(
  concertId: number,
): Promise<ReservationActionResponse> {
  try {
    const response = await apiClient.patch<unknown>(
      `/reservations/concerts/${concertId}/cancel`,
    );
    return parseReservationActionResponse(response.data);
  } catch (error) {
    throw new Error(
      getApiErrorMessage(error, "Unable to cancel concert reservation."),
    );
  }
}
