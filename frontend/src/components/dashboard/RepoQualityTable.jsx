import Card from "../common/Card";

export default function RepoQualityTable({ rows }) {
  return (
    <Card>
      <div className="mb-4">
        <h3 className="text-lg font-semibold text-white">Repository Quality</h3>
        <p className="text-sm text-slate-400">Top projects ranked by maintainability and impact</p>
      </div>
      <div className="overflow-x-auto">
        <table className="min-w-full text-left text-sm">
          <thead className="text-slate-500">
            <tr>
              <th className="pb-3">Repository</th>
              <th className="pb-3">Language</th>
              <th className="pb-3">Stars</th>
              <th className="pb-3">Forks</th>
              <th className="pb-3">Quality</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.name} className="border-t border-slate-800 text-slate-200">
                <td className="py-3 font-medium">{row.name}</td>
                <td className="py-3">{row.language}</td>
                <td className="py-3">{row.stars}</td>
                <td className="py-3">{row.forks}</td>
                <td className="py-3">
                  <span className="rounded-full bg-accent-500/10 px-3 py-1 text-accent-300">{row.quality}</span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Card>
  );
}
