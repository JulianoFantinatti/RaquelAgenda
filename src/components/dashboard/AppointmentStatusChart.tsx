// src/components/dashboard/AppointmentStatusChart.tsx
"use client";

import * as React from "react";
import { Pie, PieChart, Cell, Tooltip, Legend } from "recharts";
import { ChartContainer, ChartTooltipContent, ChartLegendContent, type ChartConfig } from "@/components/ui/chart";

interface AppointmentStatusChartProps {
  data: { name: string; value: number; fill: string }[];
}

// Function to create a safe key for CSS variables
const toSafeCssKey = (name: string) => name.replace(/[^a-zA-Z0-9]/g, '_');


export function AppointmentStatusChart({ data }: AppointmentStatusChartProps) {
    if (!data || data.length === 0) {
        return (
            <div className="flex items-center justify-center h-full text-muted-foreground">
                <p>Nenhum dado de agendamento para este mês.</p>
            </div>
        );
    }
    
    // Dynamically generate chartConfig from data
    const chartConfig = React.useMemo(() => {
        const config: ChartConfig = {};
        data.forEach(item => {
            const key = toSafeCssKey(item.name);
            config[key] = {
                label: item.name, // Use original name for label
                color: item.fill,
            };
        });
        return config;
    }, [data]);

    // Transform data to use the safe key
    const transformedData = React.useMemo(() => 
        data.map(item => ({
            ...item,
            name: toSafeCssKey(item.name), // Use safe key for dataKey/nameKey in chart
        }))
    , [data]);

    return (
        <ChartContainer
            config={chartConfig}
            className="mx-auto aspect-square h-full"
        >
            <PieChart accessibilityLayer>
                <Tooltip
                    cursor={false}
                    content={<ChartTooltipContent hideLabel nameKey="name" />}
                />
                <Pie
                    data={transformedData}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    outerRadius="80%"
                    strokeWidth={1}
                >
                    {transformedData.map((entry) => (
                        <Cell key={`cell-${entry.name}`} fill={`var(--color-${entry.name})`} />
                    ))}
                </Pie>
                <Legend content={<ChartLegendContent nameKey="name" />} />
            </PieChart>
        </ChartContainer>
    );
}
