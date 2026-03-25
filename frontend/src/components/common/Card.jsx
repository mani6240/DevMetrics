import clsx from "clsx";

export default function Card({ className, children }) {
  return (
    <div className={clsx("rounded-3xl border border-slate-800/80 bg-slate-900/70 p-5 shadow-panel backdrop-blur", className)}>
      {children}
    </div>
  );
}
