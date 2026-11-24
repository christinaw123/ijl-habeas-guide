import Image from "next/image";
import Link from "next/link";
import Container from "@/components/layout/Container";
import LanguageToggle from "@/components/layout/LanguageToggle";
import { ROUTES } from "@/lib/routes";

export default function Header() {
  return (
    <header className="w-full bg-white border-b border-(--ijl-border)">
      {/* Logo sits at the reading start (left in LTR, right in RTL) */}
      <Container className="h-20 flex items-center justify-between">
        {/* Logo */}
        <Link href={ROUTES.home} className="block w-37.75 h-11 relative">
          <Image
            src="/IJLlogo.png"
            alt="Immigrant Justice Lab"
            fill
            className="object-contain object-left rtl:object-right"
            priority
          />
        </Link>

        {/* Toggle */}
        <div className="ms-auto flex items-center">
          <LanguageToggle />
        </div>
      </Container>
    </header>
  );
}
