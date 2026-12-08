"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  CartesianGrid,
  Line,
  LineChart,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { PageHeader } from "@/components/common/PageHeader";
import { Button } from "@/components/ui/Button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ChartContainer, ChartTooltipContent } from "@/components/ui/chart";
import { Input } from "@/components/ui/input";
import { DataTable, ErrorPanel, LoadingPanel, MetricCard, chartColors } from "./shared";
import { formatPrice, postIcp } from "./api";

type ForecastPoint = { date: string; value: number };
type ValidationPoint = { date: string; actual: number; predicted: number };
type StatisticalResult = {
  method: string;
  horizon: number;
  test_size: number;
  metrics: { mae: number; rmse: number; mape: number };
  history: ForecastPoint[];
  validation: ValidationPoint[];
  forecast: ForecastPoint[];
};

const methods = [
  "Holt-Winters (Exponential Smoothing)",
  "SARIMA",
  "Moving Average (baseline)",
];

export default function StatisticalForecastPage() {
  const [method, setMethod] = useState(methods[0]);
  const [horizon, setHorizon] = useState(6);
  const [testSize, setTestSize] = useState(6);
  const [result, setResult] = useState<StatisticalResult | null>(null);
  const [busy, setBusy] = useState(true);
  const [error, setError] = useState("");
  const requestId = useRef(0);

  const calculate = useCallback(async () => {
    const currentRequest = ++requestId.current;
    setBusy(true);
    setError("");
    setResult(null);
    try {
      const response = await postIcp<StatisticalResult>("forecast/statistical", {
        method,
        horizon,
        test_size: testSize,
      });
      if (currentRequest === requestId.current) setResult(response);
    } catch (reason) {
      if (currentRequest === requestId.current) {
        setError(reason instanceof Error ? reason.message : "Gagal menghitung prediksi.");
      }
    } finally {
      if (currentRequest === requestId.current) setBusy(false);
    }
  }, [method, horizon, testSize]);

  useEffect(() => {
    const timer = window.setTimeout(() => void calculate(), 250);
    return () => {
      window.clearTimeout(timer);
      requestId.current += 1;
    };
  }, [calculate]);

  const chartData: Array<{ date: string; history?: number; actual?: number; predicted?: number; forecast?: number }> = result?.history.map((point) => {
    const validation = result.validation.find((item) => item.date === point.date);
    return {
      date: point.date.slice(0, 7),
      history: point.value,
      actual: validation?.actual,
      predicted: validation?.predicted,
    };
  }) ?? [];
  if (result) {
    chartData.push(...result.forecast.map((point) => ({
      date: point.date.slice(0, 7),
      history: undefined,
      actual: undefined,
      predicted: undefined,
      forecast: point.value,
    })));
    const lastHistory = chartData.length - result.forecast.length - 1;
    if (lastHistory >= 0) chartData[lastHistory].forecast = result.history[result.history.length - 1]?.value;
  }

  return (
    <div className="space-y-6">
      <PageHeader title="Statistical Forecasting" description="Bandingkan metode statistik untuk memvalidasi dan memproyeksikan harga ICP." className="dashboard-page-header" />
      <Card>
        <CardHeader><CardTitle>Parameter Prediksi</CardTitle><p className="text-sm text-muted-foreground">Hasil dihitung otomatis saat halaman dibuka dan diperbarui ketika parameter diubah.</p></CardHeader>
        <CardContent className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <label className="space-y-1.5 text-sm font-medium">Metode
            <select className="h-9 w-full rounded-md border border-input bg-background px-3 text-sm" value={method} onChange={(event) => setMethod(event.target.value)}>
              {methods.map((item) => <option key={item} value={item}>{item}</option>)}
            </select>
          </label>
          <label className="space-y-1.5 text-sm font-medium">Horizon (bulan)
            <Input type="number" min={1} max={12} value={horizon} onChange={(event) => setHorizon(Number(event.target.value))} />
          </label>
          <label className="space-y-1.5 text-sm font-medium">Data uji (bulan)
            <Input type="number" min={3} max={12} value={testSize} onChange={(event) => setTestSize(Number(event.target.value))} />
          </label>
          <div className="flex items-end"><Button className="w-full" onClick={() => void calculate()} disabled={busy}>{busy ? "Menghitung…" : "Jalankan prediksi"}</Button></div>
        </CardContent>
      </Card>
      {error ? <ErrorPanel message={error} /> : null}
      {busy ? <LoadingPanel label="Model sedang menghitung validasi dan proyeksi…" /> : null}
      {result ? <>
        <div className="grid gap-4 sm:grid-cols-3">
          <MetricCard label="MAE" value={"US$ " + formatPrice(result.metrics.mae)} />
          <MetricCard label="RMSE" value={"US$ " + formatPrice(result.metrics.rmse)} />
          <MetricCard label="MAPE" value={formatPrice(result.metrics.mape) + "%"} />
        </div>
        <Card>
          <CardHeader><CardTitle>Hasil Validasi & Prediksi</CardTitle><p className="text-sm text-muted-foreground">Metode: {result.method}. Bagian proyeksi dimulai setelah data historis.</p></CardHeader>
          <CardContent>
            <ChartContainer config={{ history: { label: "ICP aktual", color: chartColors.brent }, actual: { label: "Aktual data uji", color: chartColors.accent }, predicted: { label: "Prediksi validasi", color: chartColors.violet }, forecast: { label: "Proyeksi", color: chartColors.icp } }} className="h-[360px]">
              <LineChart data={chartData} margin={{ top: 8, right: 12, bottom: 4, left: 4 }}>
                <CartesianGrid vertical={false} /><XAxis dataKey="date" tickLine={false} axisLine={false} minTickGap={28} /><YAxis tickLine={false} axisLine={false} width={58} />
                <Tooltip content={<ChartTooltipContent valueFormatter={(value) => "US$ " + formatPrice(Number(value))} />} />
                <Line dataKey="history" stroke={chartColors.brent} strokeWidth={2} dot={false} connectNulls />
                <Line dataKey="actual" stroke={chartColors.accent} strokeWidth={2} dot={{ r: 2 }} connectNulls />
                <Line dataKey="predicted" stroke={chartColors.violet} strokeWidth={2} strokeDasharray="5 4" dot={{ r: 2 }} connectNulls />
                <Line dataKey="forecast" stroke={chartColors.icp} strokeWidth={2.5} strokeDasharray="5 4" dot={{ r: 3 }} connectNulls />
              </LineChart>
            </ChartContainer>
          </CardContent>
        </Card>
        <Card><CardHeader><CardTitle>Nilai Prediksi ke Depan</CardTitle></CardHeader><CardContent><DataTable columns={["Bulan", "Prediksi ICP"]} rows={result.forecast.map((row) => [row.date.slice(0, 7), "US$ " + formatPrice(row.value)])} /></CardContent></Card>
      </> : null}
    </div>
  );
}
