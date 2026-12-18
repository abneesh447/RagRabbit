"use client";

import Script from "next/script";
import { RagRabbitSearch } from "@repo/design/components/dashboard/ragrabbit-search";
import Image from "next/image";
import { Button } from "@repo/design/shadcn/button";
import { Github } from "@repo/design/base/icons";

const installSnippet = `<script src="/widget.js"></script>

<script src="/widget.js?type=search"></script>
<ragrabbit-search></ragrabbit-search>`;

export default function WidgetDemo() {
  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      <Script src="/widget.js" strategy="lazyOnload" />

      <header className="border-b bg-background">
        <div className="mx-auto flex max-w-6xl flex-col gap-4 px-4 py-4 sm:flex-row sm:items-center sm:justify-between">
          <a href="https://github.com/abneesh447/RagRabbit" className="flex items-center gap-2">
            <Image src="/logo_small.svg" alt="RagRabbit" width={32} height={32} className="h-8 w-8" />
            <span className="text-xl font-semibold text-[#56A101]">RagRabbit</span>
          </a>
          <nav className="hidden items-center gap-6 text-sm text-muted-foreground md:flex">
            <span>Docs</span>
            <span>Indexing</span>
            <span>Widget</span>
          </nav>
          <div className="w-full sm:w-72">
            <RagRabbitSearch />
          </div>
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-8 px-4 py-10">
        <section className="max-w-3xl space-y-4">
          <p className="text-sm font-medium text-[#56A101]">Embeddable site search</p>
          <h1 className="text-4xl font-semibold tracking-tight">Ask your docs, from any page.</h1>
          <p className="text-lg text-muted-foreground">
            Use the search field in the header, or the chat button in the corner. Both open the same assistant over
            the content you have indexed.
          </p>
        </section>

        <section className="rounded-xl border bg-zinc-950 p-4 text-zinc-100">
          <div className="mb-3 flex items-center justify-between gap-3">
            <h2 className="text-sm font-medium">Add it to a page</h2>
            <Button
              variant="outline"
              size="sm"
              className="border-zinc-700 bg-white text-black"
              onClick={() => window.open("https://github.com/abneesh447/RagRabbit", "_blank")}
            >
              <Github className="mr-2 h-4 w-4" />
              View on GitHub
            </Button>
          </div>
          <pre className="overflow-x-auto text-sm leading-6">
            <code>{installSnippet}</code>
          </pre>
        </section>

        <section className="grid gap-4 md:grid-cols-3">
          <article className="rounded-xl border p-5">
            <h3 className="font-medium">Search</h3>
            <p className="mt-2 text-sm text-muted-foreground">
              Drop in <code>ragrabbit-search</code> wherever a docs search box should live.
            </p>
          </article>
          <article className="rounded-xl border p-5">
            <h3 className="font-medium">Chat</h3>
            <p className="mt-2 text-sm text-muted-foreground">
              The floating button opens a grounded chat with links back to the source pages.
            </p>
          </article>
          <article className="rounded-xl border p-5">
            <h3 className="font-medium">Same index</h3>
            <p className="mt-2 text-sm text-muted-foreground">
              Answers come from the pages you crawl in the dashboard. Index content first for useful replies.
            </p>
          </article>
        </section>
      </main>
    </div>
  );
}
