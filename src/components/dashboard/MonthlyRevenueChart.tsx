// src/components/dashboard/MonthlyRevenueChart.tsx
"use client";

import { Bar, BarChart, CartesianGrid, Tooltip, XAxis, YAxis } from "recharts";
import { ChartContainer, ChartTooltipContent, type ChartConfig } from "@/components/ui/chart";

interface MonthlyRevenueChartProps {
  data: { name: string; receita: number }[];
}

const chartConfig = {
  receita: {
    label: "Receita",
    color: "hsl(var(--primary))",
  },
} satisfies ChartConfig;


export function MonthlyRevenueChart({ data }: MonthlyRevenueChartProps) {
  return (
    <ChartContainer config={chartConfig} className="h-full w-full">
      <BarChart 
        accessibilityLayer 
        data={data} 
        margin={{ top: 10, right: 10, left: -10, bottom: 0 }}
      >
        <CartesianGrid strokeDasharray="3 3" vertical={false} />
        <XAxis
          dataKey="name"
          stroke="#888888"
          fontSize={12}
          tickLine={false}
          axisLine={false}
        />
        <YAxis
          stroke="#888888"
          fontSize={12}
          tickLine={false}
          axisLine={false}
          tickFormatter={(value) => `R$${value}`}
        />
        <Tooltip
          cursor={{ fill: 'hsl(var(--muted))' }}
          content={<ChartTooltipContent 
            formatter={(value) => new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value as number)}
            labelClassName="font-bold text-lg"
            indicator="dot"
          />}
        />
        <Bar dataKey="receita" fill="var(--color-receita)" radius={[4, 4, 0, 0]} />
      </BarChart>
    </ChartContainer>
  );
}
