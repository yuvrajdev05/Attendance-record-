import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  PointElement,
  LineElement,
  ArcElement,
  Tooltip,
  Legend,
  Filler,
  type ChartData,
  type ChartOptions,
} from "chart.js";
import { Bar, Doughnut, Line } from "react-chartjs-2";
import type { DailyTrend } from "@/types";

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  PointElement,
  LineElement,
  ArcElement,
  Tooltip,
  Legend,
  Filler
);

function baseOptions(dark: boolean): ChartOptions<"line"> {
  return {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      legend: {
        labels: { color: dark ? "#cbd5e1" : "#334155" },
      },
    },
    scales: {
      x: {
        ticks: { color: dark ? "#94a3b8" : "#64748b" },
        grid: { color: dark ? "rgba(148,163,184,0.1)" : "rgba(100,116,139,0.1)" },
      },
      y: {
        beginAtZero: true,
        ticks: { color: dark ? "#94a3b8" : "#64748b" },
        grid: { color: dark ? "rgba(148,163,184,0.1)" : "rgba(100,116,139,0.1)" },
      },
    },
  };
}

export function TrendLineChart({ data, dark }: { data: DailyTrend[]; dark: boolean }) {
  const chartData: ChartData<"line"> = {
    labels: data.map((d) => d.date),
    datasets: [
      {
        label: "Attended",
        data: data.map((d) => d.attended),
        borderColor: "#22c55e",
        backgroundColor: "rgba(34,197,94,0.15)",
        fill: true,
        tension: 0.4,
      },
      {
        label: "Missed",
        data: data.map((d) => d.missed),
        borderColor: "#ef4444",
        backgroundColor: "rgba(239,68,68,0.15)",
        fill: true,
        tension: 0.4,
      },
    ],
  };

  return (
    <div className="h-72">
      <Line data={chartData} options={baseOptions(dark)} />
    </div>
  );
}

export function SubjectBarChart({
  data,
  dark,
}: {
  data: { label: string; percentage: number; color: string }[];
  dark: boolean;
}) {
  const chartData: ChartData<"bar"> = {
    labels: data.map((d) => d.label),
    datasets: [
      {
        label: "Attendance %",
        data: data.map((d) => d.percentage),
        backgroundColor: data.map((d) => d.color),
        borderRadius: 8,
      },
    ],
  };

  return (
    <div className="h-72">
      <Bar
        data={chartData}
        options={baseOptions(dark) as unknown as ChartOptions<"bar">}
      />
    </div>
  );
}

export function DoughnutChart({
  attended,
  missed,
  dark,
}: {
  attended: number;
  missed: number;
  dark: boolean;
}) {
  const chartData: ChartData<"doughnut"> = {
    labels: ["Attended", "Missed"],
    datasets: [
      {
        data: [attended, missed],
        backgroundColor: ["#22c55e", "#ef4444"],
        borderWidth: 0,
      },
    ],
  };

  const options: ChartOptions<"doughnut"> = {
    responsive: true,
    maintainAspectRatio: false,
    cutout: "70%",
    plugins: {
      legend: {
        position: "bottom",
        labels: { color: dark ? "#cbd5e1" : "#334155" },
      },
    },
  };

  return (
    <div className="h-56">
      <Doughnut data={chartData} options={options} />
    </div>
  );
}

