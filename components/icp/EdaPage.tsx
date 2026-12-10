"use client";

import { useCallback, useEffect, useState } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { PageHeader } from "@/components/common/PageHeader";
import { Button } from "@/components/ui/Button";
import { ChartContainer, ChartTooltipContent } from "@/components/ui/chart";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { TablePagination, type TablePageSize } from "@/components/table/TablePagination";
import { DataTable, ErrorPanel, LoadingPanel, ChartCard, chartColors } from "./shared";
import { fetchIcp, formatPrice } from "./api";

type EdaResult = {
  available_variables: Array<{ key: string; label: string }>;
  stats: Array<{
    variable: string;
    label: string;
    count: number;
    mean: number;
    std: number | null;
    min: number;
    q1: number;
    median: number;
    q3: number;
    max: number;
  }>;
  trend: Array<Record<string, string | number>>;
  histogram: Array<{ label: string; midpoint: number; count: number }>;
  correlations: { labels: string[]; matrix: Array<Array<number | null>> };
  decomposition: Array<{
    month: string;
    observed: number;
    trend: number | null;
    seasonal: number | null;
    residual: number | null;
  }>;
};

const variableColors: Record<string, string> = {
  icp_price: chartColors.icp,
  avg_price: chartColors.accent,
  brent: chartColors.brent,
  difference: chartColors.violet,
  alpha: chartColors.muted,
};

export default function EdaPage() {
  const [result, setResult] = useState<EdaResult | null>(null);
  const [selected, setSelected] = useState(["icp_price", "brent"]);
  const [start, setStart] = useState("");
  const [end, setEnd] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [correlationPage, setCorrelationPage] = useState(1);
  const [correlationPageSize, setCorrelationPageSize] = useState<TablePageSize>(10);

  const correlationRows = result?.correlations.matrix ?? [];
  const correlationPageCount = Math.max(
    1,
    correlationPageSize === "all" ? 1 : Math.ceil(correlationRows.length / correlationPageSize),
  );
  const currentCorrelationPage = Math.min(correlationPage, correlationPageCount);
  const visibleCorrelationRows = correlationPageSize === "all"
    ? correlationRows
    : correlationRows.slice(
        (currentCorrelationPage - 1) * correlationPageSize,
        currentCorrelationPage * correlationPageSize,
      );

  const load = useCallback(async () => {
    setLoading(true);
    setError("");
    const query = new URLSearchParams({ variables: selected.join(",") });
    if (start) query.set("start", start);
    if (end) query.set("end", end);
    try {
      const response = await fetchIcp<EdaResult>("eda?" + query.toString());
      setResult(response);
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Gagal memuat analisis.");
    } finally {
      setLoading(false);
    }
  }, [selected, start, end]);

  useEffect(() => {
    void load();
  }, [load]);

  function toggleVariable(key: string) {
    setSelected((current) =>
      current.includes(key)
        ? current.length > 1 ? current.filter((item) => item !== key) : current
        : [...current, key],
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Exploratory Data Analysis"
        description="Statistik deskriptif, distribusi, korelasi antar variabel, dan pola musiman ICP."
        className="dashboard-page-header"
      />
      <Card>
        <CardHeader><CardTitle>Filter</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-3 sm:grid-cols-[1fr_1fr_auto] sm:items-end">
            <label className="space-y-1.5 text-sm font-medium">
              Mulai
              <Input type="date" value={start} onChange={(event) => setStart(event.target.value)} />
            </label>
            <label className="space-y-1.5 text-sm font-medium">
              Sampai
              <Input type="date" value={end} onChange={(event) => setEnd(event.target.value)} />
            </label>
            <Button onClick={() => void load()} disabled={loading}>
              Terapkan filter
            </Button>
          </div>
          <div className="flex flex-wrap gap-x-5 gap-y-2">
            {(result?.available_variables ?? [
              { key: "icp_price", label: "ICP Price" },
              { key: "avg_price", label: "Average Price" },
              { key: "brent", label: "Dated Brent" },
              { key: "difference", label: "Difference" },
              { key: "alpha", label: "Alpha" },
            ]).map((item) => (
              <label key={item.key} className="inline-flex items-center gap-2 text-sm text-muted-foreground">
                <input
                  type="checkbox"
                  className="size-4 accent-primary"
                  checked={selected.includes(item.key)}
                  onChange={() => toggleVariable(item.key)}
                />
                {item.label}
              </label>
            ))}
          </div>
        </CardContent>
      </Card>

      {error ? <ErrorPanel message={error} /> : null}
      {loading && !result ? <LoadingPanel label="Menghitung statistik…" /> : null}
      {result ? (
        <>
          <Card>
            <CardHeader><CardTitle>Statistik Deskriptif</CardTitle></CardHeader>
            <CardContent>
              <DataTable
                columns={["Variabel", "Jumlah Data", "Rata-rata", "Std Dev", "Min", "Q1", "Median", "Q3", "Maks"]}
                rows={result.stats.map((row) => [
                  row.label,
                  row.count,
                  formatPrice(row.mean),
                  row.std === null ? "—" : formatPrice(row.std),
                  formatPrice(row.min),
                  formatPrice(row.q1),
                  formatPrice(row.median),
                  formatPrice(row.q3),
                  formatPrice(row.max),
                ])}
              />
            </CardContent>
          </Card>

          <ChartCard title="Tren Deret Waktu">
            <ChartContainer
              config={Object.fromEntries(
                selected.map((key) => [
                  key,
                  {
                    label: result.available_variables.find((item) => item.key === key)?.label ?? key,
                    color: variableColors[key] ?? chartColors.icp,
                  },
                ]),
              )}
              className="h-[340px]"
            >
              <LineChart data={result.trend}>
                <CartesianGrid vertical={false} />
                <XAxis dataKey="month" tickLine={false} axisLine={false} minTickGap={28} />
                <YAxis tickLine={false} axisLine={false} width={58} />
                <Tooltip content={<ChartTooltipContent valueFormatter={(value) => formatPrice(Number(value))} />} />
                {selected.map((key) => (
                  <Line key={key} type="monotone" dataKey={key} stroke={variableColors[key] ?? chartColors.icp} strokeWidth={2} dot={false} />
                ))}
              </LineChart>
            </ChartContainer>
          </ChartCard>

          <div className="grid gap-4 xl:grid-cols-2">
            <ChartCard title="Distribusi Harga ICP">
              <ChartContainer
                config={{ count: { label: "Frekuensi", color: chartColors.icp } }}
                className="h-[300px]"
              >
                <BarChart data={result.histogram}>
                  <CartesianGrid vertical={false} />
                  <XAxis dataKey="label" tickLine={false} axisLine={false} interval="preserveStartEnd" />
                  <YAxis tickLine={false} axisLine={false} allowDecimals={false} />
                  <Tooltip content={<ChartTooltipContent />} />
                  <Bar dataKey="count" fill={chartColors.icp} radius={[4, 4, 0, 0]} />
                </BarChart>
              </ChartContainer>
            </ChartCard>
            <ChartCard title="Matriks Korelasi">
              <div className="overflow-x-auto">
                <table className="w-full text-center text-xs">
                  <thead>
                    <tr><th className="p-2" />{result.correlations.labels.map((label) => <th key={label} className="p-2 font-medium">{label}</th>)}</tr>
                  </thead>
                  <tbody>
                    {visibleCorrelationRows.map((row, rowIndex) => {
                      const labelIndex = correlationPageSize === "all"
                        ? rowIndex
                        : (currentCorrelationPage - 1) * correlationPageSize + rowIndex;
                      return (
                      <tr key={result.correlations.labels[labelIndex]}>
                        <th className="p-2 text-left font-medium">{result.correlations.labels[labelIndex]}</th>
                        {row.map((value, columnIndex) => (
                          <td
                            key={columnIndex}
                            className="p-2 tabular-nums"
                            style={{
                              backgroundColor:
                                value === null
                                  ? undefined
                                  : "rgba(14, 35, 71, " + Math.min(Math.abs(value), 1) * 0.22 + ")",
                            }}
                          >
                            {value === null ? "—" : value.toFixed(2)}
                          </td>
                        ))}
                      </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
              <TablePagination
                page={currentCorrelationPage}
                pageSize={correlationPageSize}
                totalItems={correlationRows.length}
                onPageChange={setCorrelationPage}
                onPageSizeChange={(value) => { setCorrelationPageSize(value); setCorrelationPage(1); }}
              />
            </ChartCard>
          </div>

          <ChartCard
            title="Dekomposisi Tren & Musiman (ICP Price)"
            description="Trend = rata-rata bergerak 12 bulan · Musiman = rata-rata deviasi per bulan kalender."
          >
            <ChartContainer
              config={{
                observed: { label: "Observed", color: chartColors.icp },
                trend: { label: "Trend", color: chartColors.brent },
                seasonal: { label: "Seasonal", color: chartColors.accent },
                residual: { label: "Residual", color: chartColors.violet },
              }}
              className="h-[340px]"
            >
              <LineChart data={result.decomposition}>
                <CartesianGrid vertical={false} />
                <XAxis dataKey="month" tickLine={false} axisLine={false} minTickGap={28} />
                <YAxis tickLine={false} axisLine={false} width={58} />
                <Tooltip content={<ChartTooltipContent valueFormatter={(value) => formatPrice(Number(value))} />} />
                <Line dataKey="observed" stroke={chartColors.icp} strokeWidth={1.5} dot={false} />
                <Line dataKey="trend" stroke={chartColors.brent} strokeWidth={2} dot={false} />
                <Line dataKey="seasonal" stroke={chartColors.accent} strokeWidth={1.5} dot={false} />
                <Line dataKey="residual" stroke={chartColors.violet} strokeWidth={1} dot={false} />
              </LineChart>
            </ChartContainer>
          </ChartCard>
        </>
      ) : null}
    </div>
  );
}
