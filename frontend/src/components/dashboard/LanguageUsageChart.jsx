import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from "recharts";
import Card from "../common/Card";

const COLORS = ["#13a289", "#38bdf8", "#f59e0b", "#f43f5e", "#a78bfa"];

export default function LanguageUsageChart({ data }) {
  return (
    <Card className="h-96">
      <div className="mb-4">
        <h3 className="text-lg font-semibold text-white">Language Usage</h3>
        <p className="text-sm text-slate-400">Distribution by repository footprint</p>
      </div>
      <ResponsiveContainer width="100%" height="85%">
        <PieChart>
          <Pie data={data} dataKey="value" nameKey="name" innerRadius={70} outerRadius={110}>
            {data.map((entry, index) => (
              <Cell key={entry.name} fill={COLORS[index % COLORS.length]} />
            ))}
          </Pie>
          <Tooltip />
        </PieChart>
      </ResponsiveContainer>
    </Card>
  );
}
