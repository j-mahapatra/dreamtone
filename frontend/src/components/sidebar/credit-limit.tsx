import { getSession } from "@/actions/auth";
import { db } from "@/lib/db";
import { cn } from "@/lib/utils";

export async function CreditLimit() {
  const session = await getSession();

  if (!session) {
    return null;
  }

  const user = await db.user.findUnique({
    where: {
      id: session.user.id,
    },
    select: {
      credits: true,
    },
  });

  return (
    <>
      <p className={cn("font-semibold", user?.credits === 0 && "text-red-500")}>
        {user?.credits}
      </p>
      <p className="text-muted-foreground">Credits Left</p>
    </>
  );
}
