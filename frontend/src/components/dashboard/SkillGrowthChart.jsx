import { CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import Card from "../common/Card";

export default function SkillGrowthChart({ data }) {
  return (
    <Card className="h-96">
      <div className="mb-4">
        <h3 className="text-lg font-semibold text-white">Skill Growth Timeline</h3>
        <p className="text-sm text-slate-400">Growth in skill score and consistency</p>
      </div>
      <ResponsiveContainer width="100%" height="85%">
        <LineChart data={data}>
          <CartesianGrid stroke="#1e293b" vertical={false} />
          <XAxis dataKey="month" stroke="#94a3b8" />
          <YAxis stroke="#94a3b8" />
          <Tooltip />
          <Line type="monotone" dataKey="skill" stroke="#34c1a5" strokeWidth={3} />
          <Line type="monotone" dataKey="consistency" stroke="#38bdf8" strokeWidth={3} />
        </LineChart>
      </ResponsiveContainer>
    </Card>
  );
}
