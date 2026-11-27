import {
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
} from "recharts";

import { useFormat } from "@/features/settings/hooks/use-format";
import { CategoryTooltip } from "@/components/category-tooltip";

const COLORS = ["var(--chart-1)", "var(--chart-2)", "var(--chart-3)", "var(--chart-4)", "var(--chart-5)"];

type Props = {
  data: {
    name: string;
    value: number;
  }[];
};

type PieLegendPayloadItem = {
  value?: string;
  color?: string;
  payload?: {
    percent?: number;
  };
};

const PieLegend = ({ payload }: { payload?: ReadonlyArray<unknown> }) => {
  const { percent: formatPercent } = useFormat();

  if (!payload || payload.length === 0) return null;

  return (
    <ul className="flex flex-col space-y-2">
      {payload.map((entry, index) => {
        const item = entry as PieLegendPayloadItem;
        const percent = Number(item.payload?.percent ?? 0) * 100;

        return (
          <li
            key={`item-${index}`}
            className="flex items-center space-x-2"
          >
            <span
              className="size-2 rounded-full"
              style={{ backgroundColor: item.color }}
            />
            <div className="space-x-1">
              <span className="text-sm text-muted-foreground">
                {item.value}
              </span>
              <span className="text-sm">
                {formatPercent(percent)}
              </span>
            </div>
          </li>
        );
      })}
    </ul>
  );
};

export const PieVariant = ({ data }: Props) => {
  return (
    <ResponsiveContainer width="100%" height={350}>
      <PieChart>
        <Legend
          layout="horizontal"
          verticalAlign="bottom"
          align="right"
          iconType="circle"
          content={<PieLegend />}
        />
        <Tooltip content={<CategoryTooltip />} />
        <Pie
          data={data}
          cx="50%"
          cy="50%"
          outerRadius={90}
          innerRadius={60}
          paddingAngle={2}
          fill="#8884d8"
          dataKey="value"
          labelLine={false}
        >
          {data.map((_entry, index) => (
            <Cell
              key={`cell-${index}`}
              fill={COLORS[index % COLORS.length]}
            />
          ))}
        </Pie>
      </PieChart>
    </ResponsiveContainer>
  );
};
