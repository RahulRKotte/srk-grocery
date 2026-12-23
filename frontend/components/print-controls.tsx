"use client";

import { ArrowLeft, Printer } from "lucide-react";

export default function PrintControls() {
  return (
    <nav className="bill-controls no-print" aria-label="Bill actions">
      <a href="/admin">
        <ArrowLeft /> ఆర్డర్లకు తిరిగి వెళ్ళండి
      </a>
      <button type="button" onClick={() => window.print()}>
        <Printer /> ఈ బిల్లు మాత్రమే ప్రింట్ చేయండి
      </button>
    </nav>
  );
}
