"use client";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import Container from "@/components/layout/Container";

interface BackButtonProps {
  href: string;
  label: string;
}

export default function BackButton({ href, label }: BackButtonProps) {
  return (
    <div className="border-b border-(--ijl-border)">
      {/* No horizontal padding on the link, so the arrow lines up with the header logo */}
      <Container className="py-3">
        <Link
          href={href}
          className="inline-flex items-center gap-2 py-2 font-proxima text-[16px] font-medium text-(--ijl-light-blue-800) hover:underline"
        >
          <ArrowLeft className="h-4 w-4 rtl:-scale-x-100" aria-hidden />
          {label}
        </Link>
      </Container>
    </div>
  );
}
