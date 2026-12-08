"use client";

import { useCallback, useEffect, useRef, useState } from "react";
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
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { ChartContainer, ChartTooltipContent } from "@/components/ui/chart";
import { Input } from "@/components/ui/input";
import { DataTable, ErrorPanel, LoadingPanel, MetricCard, chartColors } from "./shared";
import { formatPrice, postIcp } from "./api";

type SupervisedResult = {
  model_name: string;
  n_lags: number;
  test_size: number;
  metrics: { mae: number; rmse: number; r2: number; mape: number };
  next_month: string;
  next_prediction: number;
  validation: Array<{ month: string; actual: number; predicted: number }>;
  importance: Array<{ feature: string; value: number }>;
};

const models = ["Random Forest", "Gradient Boosting", "Linear Regression", "Ridge Regression", "Support Vector Regression"];

export default function SupervisedLearningPage() {
  const [model, setModel] = useState(models[0]);
  const [nLags, setNLags] = useState(6);
  const [testSize, setTestSize] = useState(6);
  const [result, setResult] = useState<SupervisedResult | null>(null);
  const [busy, setBusy] = useState(true);
  const [error, setError] = useState("");
  const requestId = useRef(0);

  const calculate = useCallback(async () => {
    const currentRequest = ++requestId.current;
    setBusy(true);
    setError("");
    setResult(null);
    try {
      const response = await postIcp<SupervisedResult>("forecast/supervised", {
        model_name: model,
        n_lags: nLags,
        test_size: testSize,
      });
      if (currentRequest === requestId.current) setResult(response);
    } catch (reason) {
      if (currentRequest === requestId.current) {
        setError(reason instanceof Error ? reason.message : "Gagal menjalankan model.");
      }
    } finally {
      if (currentRequest === requestId.current) setBusy(false);
    }
  }, [model, nLags, testSize]);

  useEffect(() => {
    const timer = window.setTimeout(() => void calculate(), 250);
    return () => {
      window.clearTimeout(timer);
      requestId.current += 1;
    };
  }, [calculate]);

  return (
    <div className="space-y-6">
      <PageHeader title="Supervised Learning" description="Latih model dengan fitur historis ICP dan Dated Brent untuk memprediksi harga bulan berikutnya." className="dashboard-page-header" />
      <Card>
        <CardHeader><CardTitle>Parameter Model</CardTitle><p className="text-sm text-muted-foreground">Hasil dihitung otomatis saat halaman dibuka dan diperbarui ketika parameter diubah.</p></CardHeader>
        <CardContent className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <label className="space-y-1.5 text-sm font-medium">Algoritma
            <select className="h-9 w-full rounded-md border border-input bg-background px-3 text-sm" value={model} onChange={(event) => setModel(event.target.value)}>
              {models.map((item) => <option key={item} value={item}>{item}</option>)}
            </select>
          </label>
          <label className="space-y-1.5 text-sm font-medium">Jumlah lag
            <Input type="number" min={1} max={12} value={nLags} onChange={(event) => setNLags(Number(event.target.value))} />
          </label>
          <label className="space-y-1.5 text-sm font-medium">Data uji (bulan)
            <Input type="number" min={3} max={12} value={testSize} onChange={(event) => setTestSize(Number(event.target.value))} />
          </label>
          <div className="flex items-end"><Button className="w-full" onClick={() => void calculate()} disabled={busy}>{busy ? "Melatih model…" : "Jalankan model"}</Button></div>
        </CardContent>
      </Card>
      {error ? <ErrorPanel message={error} /> : null}
      {busy ? <LoadingPanel label="Model sedang dilatih dan dievaluasi…" /> : null}
      {result ? <>
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
          <MetricCard label="Prediksi bulan depan" value={"US$ " + formatPrice(result.next_prediction)} detail={result.next_month} />
          <MetricCard label="MAE" value={"US$ " + formatPrice(result.metrics.mae)} />
          <MetricCard label="RMSE" value={"US$ " + formatPrice(result.metrics.rmse)} />
          <MetricCard label="R²" value={formatPrice(result.metrics.r2)} />
          <MetricCard label="MAPE" value={formatPrice(result.metrics.mape) + "%"} />
        </div>
        <Card>
          <CardHeader><CardTitle>Aktual vs Prediksi pada Data Uji</CardTitle><p className="text-sm text-muted-foreground">Algoritma: {result.model_name}</p></CardHeader>
          <CardContent>
            <ChartContainer config={{ actual: { label: "ICP aktual", color: chartColors.brent }, predicted: { label: "ICP prediksi", color: chartColors.icp } }} className="h-[340px]">
              <LineChart data={result.validation}>
                <CartesianGrid vertical={false} /><XAxis dataKey="month" tickLine={false} axisLine={false} minTickGap={24} /><YAxis tickLine={false} axisLine={false} width={58} />
                <Tooltip content={<ChartTooltipContent valueFormatter={(value) => "US$ " + formatPrice(Number(value))} />} />
                <Line dataKey="actual" stroke={chartColors.brent} strokeWidth={2} dot={{ r: 3 }} />
                <Line dataKey="predicted" stroke={chartColors.icp} strokeWidth={2} strokeDasharray="5 4" dot={{ r: 3 }} />
              </LineChart>
            </ChartContainer>
          </CardContent>
        </Card>
        {result.importance.length ? <Card>
          <CardHeader><CardTitle>Feature Importance / Koefisien</CardTitle><p className="text-sm text-muted-foreground">Nilai dari model terlatih; tanda koefisien dipertahankan untuk model linear.</p></CardHeader>
          <CardContent>
            <ChartContainer config={{ value: { label: "Bobot fitur", color: chartColors.accent } }} className="h-[320px]">
              <BarChart data={result.importance} layout="vertical" margin={{ left: 18, right: 20 }}>
                <CartesianGrid horizontal={false} /><XAxis type="number" tickLine={false} axisLine={false} /><YAxis type="category" dataKey="feature" tickLine={false} axisLine={false} width={110} />
                <Tooltip content={<ChartTooltipContent valueFormatter={(value) => Number(value).toFixed(4)} />} />
                <Bar dataKey="value" fill={chartColors.accent} radius={[0, 4, 4, 0]} />
              </BarChart>
            </ChartContainer>
          </CardContent>
        </Card> : null}
        <Card><CardHeader><CardTitle>Detail Evaluasi</CardTitle></CardHeader><CardContent><DataTable columns={["Bulan", "ICP Aktual", "ICP Prediksi", "Selisih"]} rows={result.validation.map((row) => [row.month, formatPrice(row.actual), formatPrice(row.predicted), formatPrice(row.actual - row.predicted)])} /></CardContent></Card>
      </> : null}
    </div>
  );
}
