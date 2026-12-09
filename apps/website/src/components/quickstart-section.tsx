import Link from "next/link";
import { SiteIcon } from "./site-icon";
import { SITE_CONFIG } from "../config/site";
import { DocsCodeBlock } from "./docs/docs-code-block";

interface QuickstartItem {
  readonly id: string;
  readonly label: string;
  readonly href: string;
  readonly title: string;
  readonly language: string;
  readonly code: string;
}

const QUICKSTARTS: readonly QuickstartItem[] = [
  {
    id: "react",
    label: "React & Next.js",
    href: "/docs/react",
    title: "Terminal + App.tsx",
    language: "tsx",
    code: `npm install @slatico/react

import { BellIcon } from "@slatico/react/icons/bell";

<BellIcon variant="duotone" size={24} />`
  },
  {
    id: "flutter",
    label: "Flutter",
    href: "/docs/flutter",
    title: "Terminal + main.dart",
    language: "dart",
    code: `flutter pub add slatico_icons

import 'package:slatico_icons/slatico_icons.dart';

SlaticoIcon(name: SlaticoIconName.bell, style: SlaticoStyle.duotone, size: 24)`
  },
  {
    id: "android",
    label: "Android",
    href: "/docs/android",
    title: "build.gradle.kts + Compose",
    language: "kotlin",
    code: `implementation("dev.slatico:slatico-android:${SITE_CONFIG.version}")

SlaticoIcon(name = SlaticoIconName.BELL, style = SlaticoStyle.DUOTONE)`
  },
  {
    id: "swift",
    label: "Swift & Apple",
    href: "/docs/swift",
    title: "Package.swift + SwiftUI",
    language: "swift",
    code: `.package(url: "https://github.com/infitusofficial/slatico-swift.git", from: "${SITE_CONFIG.version}")

SlaticoIcon(.bell, style: .duotone, size: 24)`
  }
];

/** Copy-ready install + first-icon snippets; each links to the full platform guide. */
export function QuickstartSection() {
  return (
    <section aria-labelledby="quickstart-heading" className="mt-16">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div>
          <span className="font-mono text-xs font-semibold text-primary uppercase">Quickstart</span>
          <h2 id="quickstart-heading" className="mt-1 text-2xl font-bold text-foreground">
            From install to first icon in a minute
          </h2>
        </div>
        <Link
          href="/docs"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-primary transition-opacity hover:opacity-75"
        >
          Web, Vue, React Native &amp; HTML guides
          <SiteIcon icon="arrow-up-right:regular" size={18} className="shrink-0" />
        </Link>
      </div>

      <div className="mt-4 grid grid-cols-1 gap-x-4 md:grid-cols-2">
        {QUICKSTARTS.map((item) => (
          <div key={item.id} className="flex min-w-0 flex-col">
            <div className="flex-1 [&>div]:my-0 [&>div]:h-full">
              <DocsCodeBlock title={item.title} language={item.language} code={item.code} />
            </div>
            <Link
              href={item.href}
              className="mt-1 mb-3 inline-flex min-h-9 items-center gap-1.5 text-sm font-semibold text-primary transition-opacity hover:opacity-75"
            >
              {item.label} guide
              <SiteIcon icon="arrow-up-right:regular" size={18} className="shrink-0" />
            </Link>
          </div>
        ))}
      </div>
    </section>
  );
}
