import { useEffect, useState } from "react";
import Card from "../common/Card";
import { consumeAuthFlash } from "../../utils/authFlash";

export default function AuthFlashBanner() {
  const [flash, setFlash] = useState(null);

  useEffect(() => {
    setFlash(consumeAuthFlash());
  }, []);

  if (!flash) return null;

  return (
    <Card className="border-accent-500/30 bg-accent-500/10">
      <p className="text-sm font-medium text-accent-200">{flash.title}</p>
      <p className="mt-1 text-sm text-slate-200">{flash.message}</p>
    </Card>
  );
}
