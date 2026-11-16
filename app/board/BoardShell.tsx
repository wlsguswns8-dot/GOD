import type { ReactNode } from "react";
import Link from "next/link";
import { Footer } from "../_components/Footer";
import { LanguageSwitcher } from "../_components/LanguageSwitcher";
import { Tarp } from "../_components/Tarp";

/** 게시판 화면 틀. 천막 아래 넓은 메뉴판에 글을 놓는다. */
export function BoardShell({ back, children }: { back: { href: string; label: string }; children: ReactNode }) {
  return (
    <main className="relative isolate flex min-h-screen flex-col items-center pb-10">
      <Tarp />
      <LanguageSwitcher dark />
      <section className="relative z-10 mx-4 mt-6 w-[calc(100%-2rem)] max-w-3xl rounded-[28px] border-[6px] border-[#0f2a20] bg-board p-4 text-chalk shadow-[0_30px_60px_rgba(0,0,0,0.45)] sm:p-8">
        <Link href={back.href} className="text-sm text-chalk/60 underline underline-offset-4 hover:text-chalk">
          {back.label}
        </Link>
        {children}
      </section>
      <Footer />
    </main>
  );
}
