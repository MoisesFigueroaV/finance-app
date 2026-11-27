import {
  Tooltip,
  XAxis,
  AreaChart,
  Area,
  ResponsiveContainer,
  CartesianGrid
} from "recharts";

import { CustomTooltip } from "@/components/custom-tooltip";
import { useFormat } from "@/features/settings/hooks/use-format";

type Props = {
  data: {
    date: string;
    income: number;
    expenses: number;
  }[];
};

export const AreaVariant = ({ data }: Props) => {
  const { date } = useFormat();

  return (
    <ResponsiveContainer width="100%" height={350}>
      <AreaChart data={data}>
        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--border)" />
        <defs>
          <linearGradient id="income" x1="0" y1="0" x2="0" y2="1">
            <stop offset="2%" stopColor="var(--chart-1)" stopOpacity={0.25} />
            <stop offset="98%" stopColor="var(--chart-1)" stopOpacity={0} />
          </linearGradient>
          <linearGradient id="expenses" x1="0" y1="0" x2="0" y2="1">
            <stop offset="2%" stopColor="var(--chart-3)" stopOpacity={0.25} />
            <stop offset="98%" stopColor="var(--chart-3)" stopOpacity={0} />
          </linearGradient>
        </defs>
        <XAxis
          axisLine={false}
          tickLine={false}
          dataKey="date"
          tickFormatter={(value) => date(value, "d MMM")}
          style={{ fontSize: "12px" }}
          tick={{ fill: "var(--muted-foreground)" }}
          tickMargin={16}
        />
        <Tooltip content={<CustomTooltip />} />
        <Area
          type="monotone"
          dataKey="income"
          stackId="income"
          strokeWidth={2}
          stroke="var(--chart-1)"
          fill="url(#income)"
          
        />
        <Area
          type="monotone"
          dataKey="expenses"
          stackId="expenses"
          strokeWidth={2}
          stroke="var(--chart-3)"
          fill="url(#expenses)"
          
        />
      </AreaChart>
    </ResponsiveContainer>
  );
};
