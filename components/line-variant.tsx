import {
  Tooltip,
  XAxis,
  ResponsiveContainer,
  LineChart,
  Line,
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

export const LineVariant = ({ data }: Props) => {
  const { date } = useFormat();

  return (
    <ResponsiveContainer width="100%" height={350}>
      <LineChart data={data}>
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
        <Line
          dot={false}
          dataKey="income"
          stroke="var(--chart-1)"
          strokeWidth={2}
          
        />
        <Line
          dot={false}
          dataKey="expenses"
          stroke="var(--chart-3)"
          strokeWidth={2}
          
        />
      </LineChart>
    </ResponsiveContainer>
  );
};
