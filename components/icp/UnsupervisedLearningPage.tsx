"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  CartesianGrid,
  Scatter,
  ScatterChart,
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

type ClusterPoint = {
  month: string;
  date: string;
  icp_price: number;
  cluster: number;
  pc1: number;
  pc2: number;
  is_anomaly: boolean;
};
type ClusterProfile = { cluster: number; months: number; avg_price: number; brent: number; difference: number; alpha: number; icp_price: number };
type Anomaly = { month: string; avg_price: number; brent: number; difference: number; alpha: number; icp_price: number };
type UnsupervisedResult = {
  k: number;
  contamination: number;
  silhouette_score: number;
  explained_variance_percent: number;
  points: ClusterPoint[];
  profiles: ClusterProfile[];
  anomalies: Anomaly[];
};

const clusterPalette = [chartColors.icp, chartColors.brent, chartColors.accent, chartColors.violet, "#d97706", "#64748b"];

export default function UnsupervisedLearningPage() {
  const [k, setK] = useState(3);
  const [contamination, setContamination] = useState(0.08);
  const [result, setResult] = useState<UnsupervisedResult | null>(null);
  const [busy, setBusy] = useState(true);
  const [error, setError] = useState("");
  const requestId = useRef(0);

  const calculate = useCallback(async () => {
    const currentRequest = ++requestId.current;
    setBusy(true);
    setError("");
    setResult(null);
    try {
      const response = await postIcp<UnsupervisedResult>("analysis/unsupervised", { k, contamination });
      if (currentRequest === requestId.current) setResult(response);
    } catch (reason) {
      if (currentRequest === requestId.current) {
        setError(reason instanceof Error ? reason.message : "Gagal menjalankan analisis.");
      }
    } finally {
      if (currentRequest === requestId.current) setBusy(false);
    }
  }, [k, contamination]);

  useEffect(() => {
    const timer = window.setTimeout(() => void calculate(), 250);
    return () => {
      window.clearTimeout(timer);
      requestId.current += 1;
    };
  }, [calculate]);

  return (
    <div className="space-y-6">
      <PageHeader title="Unsupervised Learning" description="Kelompokkan pola bulanan ICP dengan K-Means dan identifikasi anomali harga." className="dashboard-page-header" />
      <Card>
        <CardHeader><CardTitle>Parameter Analisis</CardTitle><p className="text-sm text-muted-foreground">Analisis otomatis berjalan saat halaman dibuka dan parameter diubah.</p></CardHeader>
        <CardContent className="grid gap-4 sm:grid-cols-3">
          <label className="space-y-1.5 text-sm font-medium">Jumlah cluster (K)
            <Input type="number" min={2} max={6} value={k} onChange={(event) => setK(Number(event.target.value))} />
          </label>
          <label className="space-y-1.5 text-sm font-medium">Proporsi anomali
            <Input type="number" min={0.02} max={0.2} step={0.01} value={contamination} onChange={(event) => setContamination(Number(event.target.value))} />
          </label>
          <div className="flex items-end"><Button className="w-full" onClick={() => void calculate()} disabled={busy}>{busy ? "Menganalisis…" : "Jalankan analisis"}</Button></div>
        </CardContent>
      </Card>
      {error ? <ErrorPanel message={error} /> : null}
      {busy ? <LoadingPanel label="Menghitung cluster, PCA, dan anomali…" /> : null}
      {result ? <>
        <div className="grid gap-4 sm:grid-cols-3">
          <MetricCard label="Silhouette Score" value={result.silhouette_score.toFixed(3)} detail="Kualitas pemisahan cluster" />
          <MetricCard label="Variansi PCA" value={formatPrice(result.explained_variance_percent) + "%"} detail="Informasi pada dua komponen utama" />
          <MetricCard label="Bulan Anomali" value={String(result.anomalies.length)} detail="Teridentifikasi oleh Isolation Forest" />
        </div>
        <Card>
          <CardHeader><CardTitle>Pemetaan Cluster (PCA)</CardTitle><p className="text-sm text-muted-foreground">Setiap titik mewakili satu bulan; warna menandai cluster dan merah menandai anomali.</p></CardHeader>
          <CardContent>
            <ChartContainer config={{ icp_price: { label: "ICP Price", color: chartColors.icp } }} className="h-[380px]">
              <ScatterChart margin={{ top: 12, right: 18, bottom: 12, left: 4 }}>
                <CartesianGrid />
                <XAxis type="number" dataKey="pc1" name="Komponen 1" tickLine={false} axisLine={false} />
                <YAxis type="number" dataKey="pc2" name="Komponen 2" tickLine={false} axisLine={false} width={52} />
                <Tooltip cursor={{ strokeDasharray: "3 3" }} content={<ChartTooltipContent valueFormatter={(value) => Number(value).toFixed(3)} />} />
                {Array.from({ length: result.k }, (_, cluster) => (
                  <Scatter key={cluster} name={"Cluster " + (cluster + 1)} data={result.points.filter((point) => point.cluster === cluster && !point.is_anomaly)} fill={clusterPalette[cluster]} fillOpacity={0.8} />
                ))}
                <Scatter name="Anomali" data={result.points.filter((point) => point.is_anomaly)} fill={chartColors.alert} shape="diamond" />
              </ScatterChart>
            </ChartContainer>
            <div className="mt-3 flex flex-wrap gap-x-4 gap-y-2 text-xs text-muted-foreground">
              {Array.from({ length: result.k }, (_, cluster) => <span key={cluster} className="inline-flex items-center gap-2"><i className="size-2.5 rounded-full" style={{ backgroundColor: clusterPalette[cluster] }} />Cluster {cluster + 1}</span>)}
              <span className="inline-flex items-center gap-2"><i className="size-2.5 rotate-45 bg-destructive" />Anomali</span>
            </div>
          </CardContent>
        </Card>
        <Card><CardHeader><CardTitle>Profil Cluster</CardTitle></CardHeader><CardContent><DataTable columns={["Cluster", "Jumlah Bulan", "ICP Price", "Average Price", "Dated Brent", "Difference", "Alpha"]} rows={result.profiles.map((row) => ["Cluster " + (row.cluster + 1), row.months, formatPrice(row.icp_price), formatPrice(row.avg_price), formatPrice(row.brent), formatPrice(row.difference), formatPrice(row.alpha)])} /></CardContent></Card>
        <Card><CardHeader><CardTitle>Data Anomali</CardTitle></CardHeader><CardContent>{result.anomalies.length ? <DataTable columns={["Bulan", "ICP Price", "Average Price", "Dated Brent", "Difference", "Alpha"]} rows={result.anomalies.map((row) => [row.month, formatPrice(row.icp_price), formatPrice(row.avg_price), formatPrice(row.brent), formatPrice(row.difference), formatPrice(row.alpha)])} /> : <p className="text-sm text-muted-foreground">Tidak ada anomali pada parameter ini.</p>}</CardContent></Card>
      </> : null}
    </div>
  );
}
