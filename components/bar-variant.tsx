import {
  Tooltip,
  XAxis,
  ResponsiveContainer,
  BarChart,
  Bar,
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

export const BarVariant = ({ data }: Props) => {
  const { date } = useFormat();

  return (
    <ResponsiveContainer width="100%" height={350}>
      <BarChart data={data}>
        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--border)" />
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
        <Bar
          radius={[4, 4, 0, 0]}
          dataKey="income"
          fill="var(--chart-1)"
          
        />
        <Bar
          radius={[4, 4, 0, 0]}
          dataKey="expenses"
          fill="var(--chart-3)"
          
        />
      </BarChart>
    </ResponsiveContainer>
  );
};
