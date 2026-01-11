'use client'

import { Suspense } from "react";
import DiagnosePage from "./DiagnosePage";

export default function Page() {
    return (
        <Suspense fallback={null}>
            <DiagnosePage />
        </Suspense>
    );
}