import { Suspense } from "react";
import { Loading } from "@/components/app/Shell";
import { ServiceView } from "./ServiceView";

export default function Page() {
  return (
    <Suspense fallback={<Loading />}>
      <ServiceView />
    </Suspense>
  );
}
