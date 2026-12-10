"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { Button } from "@/components/ui/Button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export type TablePageSize = number | "all";

type TablePaginationProps = {
  page: number;
  pageSize: TablePageSize;
  totalItems: number;
  totalPages?: number;
  pageSizeOptions?: number[];
  allowAll?: boolean;
  onPageChange: (page: number) => void;
  onPageSizeChange: (pageSize: TablePageSize) => void;
};

export function TablePagination({
  page,
  pageSize,
  totalItems,
  totalPages,
  pageSizeOptions = [5, 10, 25],
  allowAll = true,
  onPageChange,
  onPageSizeChange,
}: TablePaginationProps) {
  const pageCount = Math.max(
    1,
    totalPages ?? (pageSize === "all" ? 1 : Math.ceil(totalItems / pageSize)),
  );
  const currentPage = Math.min(Math.max(1, page), pageCount);
  const effectivePageSize = pageSize === "all" ? totalItems : pageSize;
  const startItem = totalItems ? (currentPage - 1) * effectivePageSize + 1 : 0;
  const endItem = Math.min(currentPage * effectivePageSize, totalItems);

  return (
    <div className="flex flex-col gap-3 border-t border-border bg-muted/20 px-4 py-3 text-sm text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
      <div className="flex items-center gap-2">
        <span>Baris per halaman</span>
        <Select
          value={String(pageSize)}
          onValueChange={(value) => {
            if (value === "all") onPageSizeChange("all");
            else if (value) onPageSizeChange(Number(value));
          }}
        >
          <SelectTrigger size="sm" aria-label="Jumlah baris per halaman" className="w-[5.5rem] bg-background">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            {[...new Set([...pageSizeOptions, ...(typeof pageSize === "number" ? [pageSize] : [])])]
              .sort((left, right) => left - right)
              .map((size) => (
                <SelectItem key={size} value={String(size)}>{size}</SelectItem>
              ))}
            {allowAll ? <SelectItem value="all">Semua</SelectItem> : null}
          </SelectContent>
        </Select>
      </div>
      <div className="flex items-center justify-between gap-3 sm:justify-end">
        <span>{startItem}–{endItem} dari {totalItems}</span>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="icon-sm"
            type="button"
            disabled={currentPage <= 1}
            onClick={() => onPageChange(currentPage - 1)}
            aria-label="Halaman sebelumnya"
          >
            <ChevronLeft size={16} aria-hidden="true" />
          </Button>
          <span className="min-w-11 text-center" aria-live="polite">{currentPage} / {pageCount}</span>
          <Button
            variant="outline"
            size="icon-sm"
            type="button"
            disabled={currentPage >= pageCount}
            onClick={() => onPageChange(currentPage + 1)}
            aria-label="Halaman berikutnya"
          >
            <ChevronRight size={16} aria-hidden="true" />
          </Button>
        </div>
      </div>
    </div>
  );
}
