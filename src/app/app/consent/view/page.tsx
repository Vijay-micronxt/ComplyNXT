import { Suspense } from "react";
import { Loading } from "@/components/app/Shell";
import { PurposeView } from "./PurposeView";

export default function PurposePage() {
  return (
    <Suspense fallback={<Loading />}>
      <PurposeView />
    </Suspense>
  );
}
