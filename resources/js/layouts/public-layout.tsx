import { Moon, Sun } from "lucide-react";
import icons from "@/assets/icons";
import { useAppearance } from "@/hooks/use-appearance";

const legalLinks = [
    { label: "Privacy", href: "/privacy" },
    { label: "Terms", href: "/terms" },
];

export default function PublicLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    const { resolvedAppearance, updateAppearance } = useAppearance();
    const isDark = resolvedAppearance === "dark";

    return (
        <div className="flex min-h-screen flex-col bg-zui-bg text-zui-text">
            <header className="sticky top-0 z-30 border-b border-zui-border bg-zui-bg">
                <div className="mx-auto flex h-16 w-full max-w-3xl items-center justify-between px-5 sm:px-8">
                    <a
                        href="/"
                        className="inline-flex items-center gap-2 rounded text-[15px] font-semibold tracking-tight text-zui-text transition-colors hover:text-zui-link focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-zui-link"
                    >
                        <img
                            src={icons.exchange}
                            alt=""
                            aria-hidden="true"
                            className="h-5 w-5 rounded-sm"
                        />
                        <span>zui-shrink</span>
                    </a>
                    <div className="flex items-center gap-4 sm:gap-6">
                        <nav
                            aria-label="Legal"
                            className="flex items-center gap-4 text-sm text-zui-muted sm:gap-6"
                        >
                            {legalLinks.map((link) => (
                                <a
                                    key={link.href}
                                    href={link.href}
                                    className="rounded transition-colors hover:text-zui-text focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-zui-link"
                                >
                                    {link.label}
                                </a>
                            ))}
                        </nav>
                        <button
                            type="button"
                            onClick={() =>
                                updateAppearance(isDark ? "light" : "dark")
                            }
                            aria-label={
                                isDark
                                    ? "Switch to light theme"
                                    : "Switch to dark theme"
                            }
                            title={
                                isDark
                                    ? "Switch to light theme"
                                    : "Switch to dark theme"
                            }
                            className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-zui-border bg-zui-surface text-zui-muted transition-colors hover:border-zui-border-strong hover:bg-zui-surface-hover hover:text-zui-text focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-zui-link"
                        >
                            {isDark ? (
                                <Sun aria-hidden="true" className="h-4 w-4" />
                            ) : (
                                <Moon aria-hidden="true" className="h-4 w-4" />
                            )}
                        </button>
                    </div>
                </div>
            </header>

            <main className="flex-1">{children}</main>

            <footer className="px-5 py-8 text-center text-xs text-zui-muted sm:px-8">
                <nav
                    aria-label="Footer legal"
                    className="inline-flex items-center gap-5"
                >
                    {legalLinks.map((link) => (
                        <a
                            key={link.href}
                            href={link.href}
                            className="rounded transition-colors hover:text-zui-text focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-zui-link"
                        >
                            {link.label}
                        </a>
                    ))}
                </nav>
            </footer>
        </div>
    );
}
