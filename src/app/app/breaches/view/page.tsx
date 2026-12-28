import { Suspense } from "react";
import { Loading } from "@/components/app/Shell";
import { BreachView } from "./BreachView";

export default function Page() {
  return (
    <Suspense fallback={<Loading />}>
      <BreachView />
    </Suspense>
  );
}
