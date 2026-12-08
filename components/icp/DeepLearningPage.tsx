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

type DeepPoint = { date: string; value: number };
type DeepValidation = { date: string; actual: number; predicted: number };
type DeepResult = {
  window_size: number;
  test_size: number;
  epochs: number;
  units: number;
  horizon: number;
  metrics: { mae: number; rmse: number; mape: number };
  history: DeepPoint[];
  validation: DeepValidation[];
  forecast: DeepPoint[];
};

export default function DeepLearningPage() {
  const [windowSize, setWindowSize] = useState(6);
  const [testSize, setTestSize] = useState(6);
  const [epochs, setEpochs] = useState(100);
  const [units, setUnits] = useState(32);
  const [horizon, setHorizon] = useState(6);
  const [result, setResult] = useState<DeepResult | null>(null);
  const [busy, setBusy] = useState(true);
  const [error, setError] = useState("");
  const requestId = useRef(0);

  const calculate = useCallback(async () => {
    const currentRequest = ++requestId.current;
    setBusy(true);
    setError("");
    setResult(null);
    try {
      const response = await postIcp<DeepResult>("forecast/deep-learning", {
        window_size: windowSize,
        test_size: testSize,
        epochs,
        units,
        horizon,
      });
      if (currentRequest === requestId.current) setResult(response);
    } catch (reason) {
      if (currentRequest === requestId.current) {
        setError(reason instanceof Error ? reason.message : "Gagal menghitung model deep learning.");
      }
    } finally {
      if (currentRequest === requestId.current) setBusy(false);
    }
  }, [windowSize, testSize, epochs, units, horizon]);

  useEffect(() => {
    const timer = window.setTimeout(() => void calculate(), 250);
    return () => {
      window.clearTimeout(timer);
      requestId.current += 1;
    };
  }, [calculate]);

  const chartData: Array<{ date: string; history?: number; actual?: number; predicted?: number; forecast?: number }> = result?.history.map((point) => {
    const validation = result.validation.find((item) => item.date === point.date);
    return { date: point.date.slice(0, 7), history: point.value, actual: validation?.actual, predicted: validation?.predicted };
  }) ?? [];
  if (result) {
    chartData.push(...result.forecast.map((point) => ({ date: point.date.slice(0, 7), forecast: point.value })));
    const lastHistory = result.history.length - 1;
    if (lastHistory >= 0) chartData[lastHistory].forecast = result.history[result.history.length - 1]?.value;
  }

  return (
    <div className="space-y-6">
      <PageHeader title="Deep Learning" description="Prediksi deret waktu ICP menggunakan jaringan LSTM dengan validasi berurutan." className="dashboard-page-header" />
      <Card>
        <CardHeader><CardTitle>Parameter LSTM</CardTitle><p className="text-sm text-muted-foreground">Model otomatis dilatih saat halaman dibuka dan parameter diubah. Pelatihan dapat membutuhkan waktu.</p></CardHeader>
        <CardContent className="grid gap-4 sm:grid-cols-2 xl:grid-cols-6">
          <label className="space-y-1.5 text-sm font-medium">Window
            <Input type="number" min={3} max={12} value={windowSize} onChange={(event) => setWindowSize(Number(event.target.value))} />
          </label>
          <label className="space-y-1.5 text-sm font-medium">Data uji
            <Input type="number" min={3} max={12} value={testSize} onChange={(event) => setTestSize(Number(event.target.value))} />
          </label>
          <label className="space-y-1.5 text-sm font-medium">Epoch
            <Input type="number" min={20} max={300} value={epochs} onChange={(event) => setEpochs(Number(event.target.value))} />
          </label>
          <label className="space-y-1.5 text-sm font-medium">Unit LSTM
            <select className="h-9 w-full rounded-md border border-input bg-background px-3 text-sm" value={units} onChange={(event) => setUnits(Number(event.target.value))}>{[8, 16, 32, 64].map((value) => <option key={value} value={value}>{value}</option>)}</select>
          </label>
          <label className="space-y-1.5 text-sm font-medium">Horizon
            <Input type="number" min={1} max={12} value={horizon} onChange={(event) => setHorizon(Number(event.target.value))} />
          </label>
          <div className="flex items-end"><Button className="w-full" onClick={() => void calculate()} disabled={busy}>{busy ? "Melatih LSTM…" : "Jalankan LSTM"}</Button></div>
        </CardContent>
      </Card>
      {error ? <ErrorPanel message={error} /> : null}
      {busy ? <LoadingPanel label="Melatih LSTM dan menghitung proyeksi…" /> : null}
      {result ? <>
        <div className="grid gap-4 sm:grid-cols-3">
          <MetricCard label="MAE" value={"US$ " + formatPrice(result.metrics.mae)} />
          <MetricCard label="RMSE" value={"US$ " + formatPrice(result.metrics.rmse)} />
          <MetricCard label="MAPE" value={formatPrice(result.metrics.mape) + "%"} />
        </div>
        <Card>
          <CardHeader><CardTitle>Validasi & Proyeksi LSTM</CardTitle><p className="text-sm text-muted-foreground">Window {result.window_size}, {result.units} unit, {result.epochs} epoch.</p></CardHeader>
          <CardContent>
            <ChartContainer config={{ history: { label: "ICP historis", color: chartColors.brent }, actual: { label: "Aktual data uji", color: chartColors.accent }, predicted: { label: "Prediksi validasi", color: chartColors.violet }, forecast: { label: "Proyeksi", color: chartColors.icp } }} className="h-[360px]">
              <LineChart data={chartData}>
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
