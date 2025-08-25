import Image from "next/image";
import Link from "next/link";

export default function Header() {
  return (
    <header className="flex justify-between w-full py-4 px-10 bg-white/5 backdrop-blur-3xl text-white mb-20">
      <Image src="/logo.png" alt="Logo" width={96} height={96} />
      <div className="flex items-center gap-8 text-2xl font-medium">
        <Link href={"/"}>Cosmo</Link>
        <Link href={"/transfer"}>Transfer</Link>
      </div>
    </header>
  );
}
