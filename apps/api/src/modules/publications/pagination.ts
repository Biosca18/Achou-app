// pagination.ts
import { InvalidLimitError } from "@/modules/publications/errors/invalid-limit.error";
import { InvalidPageError } from "@/modules/publications/errors/invalid-page.error";

export const DEFAULT_PAGE_LIMIT = 20;
export const MAX_PAGE_LIMIT = 50;

export type Pagination = {
  take: number;
  skip: number;
};

export function parsePagination(page?: string, limit?: string): Pagination {
  const currentPage = page === undefined ? 1 : Number(page);
  const requestedLimit =
    limit === undefined ? DEFAULT_PAGE_LIMIT : Number(limit);

  if (!Number.isInteger(currentPage) || currentPage < 1) {
    throw new InvalidPageError();
  }

  if (!Number.isInteger(requestedLimit) || requestedLimit < 1) {
    throw new InvalidLimitError();
  }

  const take = Math.min(requestedLimit, MAX_PAGE_LIMIT);

  return {
    take,
    skip: (currentPage - 1) * take,
  };
}
