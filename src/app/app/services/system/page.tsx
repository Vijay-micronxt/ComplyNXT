import { Suspense } from "react";
import { Loading } from "@/components/app/Shell";
import { SystemView } from "./SystemView";

export default function Page() {
  return (
    <Suspense fallback={<Loading />}>
      <SystemView />
    </Suspense>
  );
}
