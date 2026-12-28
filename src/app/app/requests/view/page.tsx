import { Suspense } from "react";
import { Loading } from "@/components/app/Shell";
import { RequestView } from "./RequestView";

export default function RequestPage() {
  return (
    <Suspense fallback={<Loading />}>
      <RequestView />
    </Suspense>
  );
}
