"use client";

import { useEffect, useState } from "react";
import {
  CartesianGrid,
  Line,
  LineChart,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { PageHeader } from "@/components/common/PageHeader";
import { ChartContainer, ChartTooltipContent } from "@/components/ui/chart";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  DataTable,
  ErrorPanel,
  LoadingPanel,
  MetricCard,
  chartColors,
} from "./shared";
import { fetchIcp, formatPrice, formatPercent } from "./api";

type OverviewData = {
  latest_month: string;
  latest_price: number;
  mom_change: number;
  mom_percent: number;
  average_price: number;
  max_price: number;
  max_month: string;
  min_price: number;
  min_month: string;
  series: Array<{ date: string; month: string; icp_price: number; brent: number }>;
  raw_data: Array<{
    month: string;
    avg_price: number;
    brent: number;
    difference: number;
    alpha: number;
    icp_price: number;
  }>;
};

export default function IcpOverviewPage() {
  const [data, setData] = useState<OverviewData | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    fetchIcp<OverviewData>("overview")
      .then(setData)
      .catch((reason: Error) => setError(reason.message));
  }, []);

  if (error) return <ErrorPanel message={error} />;
  if (!data) return <LoadingPanel label="Memuat ringkasan ICP…" />;

  const momDetail =
    data.latest_month +
    " · " +
    (data.mom_change >= 0 ? "+" : "") +
    formatPrice(data.mom_change) +
    " (" +
    (data.mom_percent >= 0 ? "+" : "") +
    formatPercent(data.mom_percent) +
    "%) MoM";

  return (
    <div className="space-y-6">
      <PageHeader
        title="Dashboard Analisis & Prediksi Indonesian Crude Price (ICP)"
        description="Ringkasan harga ICP bulanan dan perbandingannya dengan Dated Brent."
        className="dashboard-page-header"
      />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <MetricCard
          label="ICP Terbaru"
          value={"US$ " + formatPrice(data.latest_price) + "/bbl"}
          detail={momDetail}
        />
        <MetricCard
          label="Rata-rata Historis"
          value={"US$ " + formatPrice(data.average_price) + "/bbl"}
        />
        <MetricCard
          label="Tertinggi"
          value={"US$ " + formatPrice(data.max_price) + "/bbl"}
          detail={data.max_month}
        />
        <MetricCard
          label="Terendah"
          value={"US$ " + formatPrice(data.min_price) + "/bbl"}
          detail={data.min_month}
        />
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Tren Harga ICP vs Dated Brent</CardTitle>
          <p className="text-sm text-muted-foreground">Data bulanan dari sumber ICP Kementerian ESDM.</p>
        </CardHeader>
        <CardContent>
          <ChartContainer
            config={{
              icp_price: { label: "ICP (Price)", color: chartColors.icp },
              brent: { label: "Dated Brent", color: chartColors.brent },
            }}
            className="h-[360px]"
          >
            <LineChart data={data.series} margin={{ top: 12, right: 12, bottom: 4, left: 4 }}>
              <CartesianGrid vertical={false} />
              <XAxis dataKey="month" tickLine={false} axisLine={false} minTickGap={28} />
              <YAxis
                tickLine={false}
                axisLine={false}
                width={56}
                tickFormatter={(value: number) => formatPrice(value)}
              />
              <Tooltip content={<ChartTooltipContent valueFormatter={(value) => "US$ " + formatPrice(Number(value))} />} />
              <Line
                type="monotone"
                dataKey="icp_price"
                stroke={chartColors.icp}
                strokeWidth={2.5}
                dot={false}
              />
              <Line
                type="monotone"
                dataKey="brent"
                stroke={chartColors.brent}
                strokeWidth={1.8}
                strokeDasharray="4 4"
                dot={false}
              />
            </LineChart>
          </ChartContainer>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Data Historis</CardTitle>
        </CardHeader>
        <CardContent>
          <DataTable
            columns={["Bulan", "Average Price", "Dated Brent", "Difference", "Alpha", "ICP Price"]}
            rows={[...data.raw_data].reverse().map((row) => [
              row.month,
              formatPrice(row.avg_price),
              formatPrice(row.brent),
              formatPrice(row.difference),
              formatPrice(row.alpha),
              <strong key="price">US$ {formatPrice(row.icp_price)}</strong>,
            ])}
          />
        </CardContent>
      </Card>
    </div>
  );
}
