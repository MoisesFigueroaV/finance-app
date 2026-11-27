import {
  RadialBar,
  RadialBarChart,
  Legend,
  ResponsiveContainer,
} from "recharts";

import { useFormat } from "@/features/settings/hooks/use-format";

const COLORS = ["var(--chart-1)", "var(--chart-2)", "var(--chart-3)", "var(--chart-4)", "var(--chart-5)"];

type Props = {
  data: {
    name: string;
    value: number;
  }[];
};

type RadialLegendPayloadItem = {
  value?: string;
  color?: string;
  payload?: {
    value?: number;
  };
};

const RadialLegend = ({ payload }: { payload?: ReadonlyArray<unknown> }) => {
  const { money } = useFormat();

  if (!payload || payload.length === 0) return null;

  return (
    <ul className="flex flex-col space-y-2">
      {payload.map((entry, index) => {
        const item = entry as RadialLegendPayloadItem;
        const itemValue = Number(item.payload?.value ?? 0);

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
                {money(itemValue)}
              </span>
            </div>
          </li>
        );
      })}
    </ul>
  );
};

export const RadialVariant = ({ data }: Props) => {
  return (
    <ResponsiveContainer width="100%" height={350}>
      <RadialBarChart
        cx="50%"
        cy="30%"
        barSize={10}
        innerRadius="90%"
        outerRadius="40%"
        data={data.map((item, index) => ({
          ...item,
          fill: COLORS[index % COLORS.length],
        }))}
      >
        <RadialBar
          label={{
            position: "insideStart",
            fill: "var(--muted)",
            fontSize: "12px",
          }}
          background
          dataKey="value"
        />
        <Legend
          layout="horizontal"
          verticalAlign="bottom"
          align="right"
          iconType="circle"
          content={<RadialLegend />}
        />
      </RadialBarChart>
    </ResponsiveContainer>
  );
};
