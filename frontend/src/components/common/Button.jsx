import clsx from "clsx";

export default function Button({ className, variant = "primary", ...props }) {
  const variants = {
    primary: "bg-accent-500 text-white hover:bg-accent-400",
    secondary: "bg-white/10 text-white hover:bg-white/20",
    ghost: "bg-transparent text-slate-200 hover:bg-white/10"
  };

  return (
    <button
      className={clsx(
        "inline-flex items-center justify-center rounded-2xl px-4 py-2 text-sm font-medium transition disabled:cursor-not-allowed disabled:opacity-60",
        variants[variant],
        className
      )}
      {...props}
    />
  );
}
