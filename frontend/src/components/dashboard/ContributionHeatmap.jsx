import HeatMap from "@uiw/react-heat-map";
import Card from "../common/Card";

export default function ContributionHeatmap({ data }) {
  // Calculate responsive width based on data length (120 days = ~17 weeks)
  // Each cell is 12px + 4px space = 16px per cell, plus 16 cells per week = ~256px per week
  // Plus padding for week labels (~30px) + margin
  const viewportWidth = typeof window !== "undefined" ? window.innerWidth : 1200;
  const containerWidth = Math.max(600, viewportWidth - 100);
  const heatmapWidth = Math.min(containerWidth, 1200);

  return (
    <Card>
      <div className="mb-6">
        <h3 className="text-lg font-semibold text-white">Contribution Heatmap</h3>
        <p className="text-sm text-slate-400">Daily activity density — see your consistency patterns over the last 4 months</p>
      </div>
      <div className="overflow-x-auto rounded-xl bg-slate-800/30 p-4">
        <div style={{ minWidth: `${heatmapWidth}px` }} className="flex justify-center">
          <HeatMap
            value={data}
            width={heatmapWidth}
            rectSize={12}
            space={4}
            startDate={new Date(data[0]?.date || Date.now())}
            panelColors={{
              0: "#0f172a",
              1: "#134e4a",
              2: "#0f766e",
              3: "#14b8a6",
              4: "#5eead4"
            }}
          />
        </div>
      </div>
      <div className="mt-4 flex justify-center gap-6 text-xs">
        <div className="flex items-center gap-2">
          <div className="h-3 w-3 rounded" style={{ backgroundColor: "#0f172a" }} />
          <span className="text-slate-400">No activity</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="h-3 w-3 rounded" style={{ backgroundColor: "#134e4a" }} />
          <span className="text-slate-400">Low</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="h-3 w-3 rounded" style={{ backgroundColor: "#14b8a6" }} />
          <span className="text-slate-400">Medium</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="h-3 w-3 rounded" style={{ backgroundColor: "#5eead4" }} />
          <span className="text-slate-400">High</span>
        </div>
      </div>
    </Card>
  );
}
