import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import Card from "../common/Card";

export default function CommitFrequencyChart({ data }) {
  return (
    <Card className="h-96">
      <div className="mb-4">
        <h3 className="text-lg font-semibold text-white">Commit Activity</h3>
        <p className="text-sm text-slate-400">Recent monthly commit volume across synced repositories</p>
      </div>
      <ResponsiveContainer width="100%" height="85%">
        <AreaChart data={data}>
          <defs>
            <linearGradient id="commitGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#13a289" stopOpacity={0.8} />
              <stop offset="95%" stopColor="#13a289" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid stroke="#1e293b" vertical={false} />
          <XAxis dataKey="name" stroke="#94a3b8" />
          <YAxis stroke="#94a3b8" />
          <Tooltip />
          <Area type="monotone" dataKey="commits" stroke="#34c1a5" fill="url(#commitGradient)" />
        </AreaChart>
      </ResponsiveContainer>
    </Card>
  );
}
