import { GITHUB_USERNAME } from "./profile";

export type Tone = "doppler" | "ice";

export interface Capability {
  title: string;
  body: string;
}

export interface AppFallback {
  /** Shown when GitHub has no release (or can't be reached). */
  version: string;
  stars: number;
  /** Markdown, rendered as the "Latest release" section. */
  releaseNotes: string;
}

export interface AppSpec {
  slug: string;
  name: string;
  monogram: string;
  repo: { owner: string; name: string };
  category: string;
  tone: Tone;
  tagline: string;
  /** Two sentences for the app page header. */
  description: string;
  /** One sharp line for the landing-page card. */
  valueProp: string;
  arch: string;
  minMacOS: string;
  license: string;
  distribution: string;
  notarized: boolean;
  homebrew: string;
  capabilities: Capability[];
  underTheHood: { summary: string; points: string[] };
  fallback: AppFallback;
}

const owner = GITHUB_USERNAME;

export const APPS: AppSpec[] = [
  {
    slug: "betterdocky",
    name: "BetterDocky",
    monogram: "Bd",
    repo: { owner, name: "BetterDocky" },
    category: "Dock & Launcher",
    tone: "doppler",
    tagline: "The macOS dock, re-engineered for speed and focus.",
    description:
      "BetterDocky is an open-source custom dock with glanceable live widgets for Calendar, Reminders, Weather and Now Playing, plus Smart Stacks and live window previews. An instant searchable launcher, rich inline folders and AppleScript automation keep everything one keystroke away.",
    valueProp: "A faster, widget-aware dock with live previews, Smart Stacks and an instant launcher.",
    arch: "Universal",
    minMacOS: "macOS 14+",
    license: "MIT",
    distribution: "GitHub Releases · Homebrew",
    notarized: false,
    homebrew: "brew install --cask henriqueprodr/tap/betterdocky",
    capabilities: [
      { title: "Live widgets", body: "Calendar, Reminders, Weather and Now Playing render inline in the dock, updating without opening an app." },
      { title: "Smart Stacks", body: "Stacks reorder by time of day and recent use, so the next thing you need sits under the cursor." },
      { title: "Live window previews", body: "Hover any running app to see its real windows and jump straight to the one you want." },
      { title: "Instant launcher", body: "A fuzzy, keyboard-first launcher for apps, files and folders, summoned from anywhere." },
      { title: "Rich inline folders", body: "Folders expand as grids or lists with Quick Look, drag-out and per-folder sorting." },
      { title: "AppleScript automation", body: "Every dock item and action is scriptable, so layouts can change with your focus mode." },
    ],
    underTheHood: {
      summary: "A borderless AppKit panel at the status-window level, with SwiftUI views hosted for each item.",
      points: [
        "SwiftUI + AppKit (NSPanel, NSHostingView) for a non-activating, always-available dock surface",
        "ScreenCaptureKit for low-overhead live window thumbnails",
        "EventKit and WeatherKit for widget data; MediaRemote bridge for Now Playing",
        "Accessibility API for window focus and per-window actions",
        "OSA scripting dictionary (sdef) exposing items, stacks and layouts",
      ],
    },
    fallback: {
      version: "In development",
      stars: 0,
      releaseNotes:
        "## Initial release in progress\n\nThe first public build is being prepared. Watch the repository for the release that includes:\n\n- Live widgets: Calendar, Reminders, Weather, Now Playing\n- Smart Stacks and live window previews\n- Instant launcher and inline folders\n- AppleScript dictionary",
    },
  },
  {
    slug: "openderive",
    name: "OpenDerive",
    monogram: "Od",
    repo: { owner, name: "OpenDerive" },
    category: "STEM · Verification",
    tone: "ice",
    tagline: "Open-source STEM notebook that verifies your math as you write.",
    description:
      "OpenDerive checks algebra, calculus and physics derivations line by line, flagging the exact step that went wrong with a targeted hint instead of the answer. Inline Python verification, clean LaTeX, PDF and SVG export, and local-first storage keep your work yours.",
    valueProp: "A math notebook that checks every derivation step and hints at mistakes without spoiling answers.",
    arch: "Apple Silicon",
    minMacOS: "macOS 14+",
    license: "MIT",
    distribution: "GitHub Releases · Homebrew",
    notarized: false,
    homebrew: "brew install --cask henriqueprodr/tap/openderive",
    capabilities: [
      { title: "Step-by-step checking", body: "Each line is compared to the one before it, so an error is pinned to the step where it first appears." },
      { title: "Hints, not answers", body: "Flags point at the operation that broke equivalence and suggest what to re-check, leaving the solving to you." },
      { title: "Algebra, calculus, physics", body: "Equivalence, derivatives, integrals and unit-aware physics expressions are all verifiable." },
      { title: "Inline Python", body: "Drop a Python cell next to a derivation to test a claim numerically before you trust it." },
      { title: "LaTeX / PDF / SVG export", body: "Notebooks export to clean LaTeX source, print-ready PDF or crisp SVG figures." },
      { title: "Local-first", body: "Notebooks are plain files on your disk; nothing is uploaded to verify your work." },
    ],
    underTheHood: {
      summary: "A SwiftUI document app whose verifier runs a symbolic engine in a sandboxed helper process.",
      points: [
        "SwiftUI DocumentGroup with a custom text system for math input",
        "Symbolic equivalence via an embedded CAS in an XPC helper, isolated from the UI",
        "Embedded Python runtime for inline numeric checks",
        "Core Text / PDFKit pipeline for LaTeX-faithful PDF and SVG export",
        "Plain-file storage with File Coordination for iCloud-free local sync",
      ],
    },
    fallback: {
      version: "In development",
      stars: 0,
      releaseNotes:
        "## Initial release in progress\n\nThe first public build is being prepared. It focuses on:\n\n- Line-by-line algebra and calculus verification\n- Targeted hints for the failing step\n- LaTeX and PDF export",
    },
  },
  {
    slug: "openclicky",
    name: "OpenClicky",
    monogram: "Oc",
    repo: { owner, name: "OpenClicky" },
    category: "Desktop AI",
    tone: "doppler",
    tagline: "Screen-aware cursor & desktop AI assistant for macOS.",
    description:
      "OpenClicky is summoned on demand with a hotkey and understands whatever app is on screen, with no plugins required. It points, draws guidance directly over the interface and runs transparent desktop workflows, without storing screenshots.",
    valueProp: "A hotkey-summoned assistant that sees your screen, points at the answer and keeps no screenshots.",
    arch: "Apple Silicon",
    minMacOS: "macOS 14.2+",
    license: "MIT",
    distribution: "GitHub Releases · Homebrew",
    notarized: false,
    homebrew: "brew install --cask henriqueprodr/tap/openclicky",
    capabilities: [
      { title: "On-demand only", body: "Nothing runs until you press the hotkey; the assistant sees a single frame, then lets go." },
      { title: "Understands any app", body: "Reads what is visible on screen plus the accessibility tree, so it works without per-app plugins." },
      { title: "Points and draws", body: "Answers appear as a cursor that moves to the right control and annotations drawn over the UI." },
      { title: "Transparent workflows", body: "Multi-step actions are shown as a plan you can read, pause or cancel before anything is clicked." },
      { title: "Zero screenshot storage", body: "Frames live in memory for the duration of a request and are discarded immediately after." },
    ],
    underTheHood: {
      summary: "A menu-bar agent pairing a single-frame capture with the accessibility tree, rendered through a click-through overlay.",
      points: [
        "ScreenCaptureKit single-frame capture (macOS 14.2+ SCScreenshotManager)",
        "Accessibility API (AXUIElement) for element geometry and roles",
        "Transparent, click-through NSWindow overlay for cursor and annotations",
        "Global hotkey via Carbon event taps, permission-gated",
        "Pluggable model backends; no frame is written to disk",
      ],
    },
    fallback: {
      version: "In development",
      stars: 0,
      releaseNotes:
        "## Initial release in progress\n\nThe first public build is being prepared. It focuses on:\n\n- Hotkey summon with single-frame understanding\n- On-screen pointing and annotation\n- Readable, cancellable action plans",
    },
  },
  {
    slug: "commonplace",
    name: "Commonplace",
    monogram: "Cp",
    repo: { owner, name: "Commonplace" },
    category: "Research Capture",
    tone: "ice",
    tagline: "Original macOS sanctuary for every tab and link you actually care about.",
    description:
      "Commonplace captures, tags and instantly searches saved links and whole research tab sessions, all stored locally. Close dozens of browser tabs without losing the threads that matter.",
    valueProp: "Save whole tab sessions and links locally, tag them, and find any of them instantly.",
    arch: "Universal",
    minMacOS: "macOS 14+",
    license: "MIT",
    distribution: "GitHub Releases · Homebrew",
    notarized: false,
    homebrew: "brew install --cask henriqueprodr/tap/commonplace",
    capabilities: [
      { title: "Session capture", body: "Save every open tab in a window as one named research session, restorable in a click." },
      { title: "Quick tagging", body: "Tag links and sessions from a keyboard palette as you capture them." },
      { title: "Instant search", body: "Full-text search across titles, URLs, tags and your own notes, as you type." },
      { title: "Local by default", body: "Your library is a local database on your Mac; no account and no sync server required." },
      { title: "Works with your browsers", body: "Capture from Safari, Chrome and Arc through the share menu or a global shortcut." },
    ],
    underTheHood: {
      summary: "A SwiftUI app over a local SQLite store with FTS5 full-text search.",
      points: [
        "SwiftUI + SwiftData-free SQLite (GRDB) with FTS5 indexes",
        "Share extension and global shortcut for capture",
        "Browser tab enumeration via Apple Events (Safari, Chromium family)",
        "Spotlight (Core Spotlight) donation for system-wide search",
      ],
    },
    fallback: {
      version: "In development",
      stars: 0,
      releaseNotes:
        "## Initial release in progress\n\nThe first public build is being prepared. It focuses on:\n\n- Tab-session capture and restore\n- Tagging and instant full-text search\n- Local-only storage",
    },
  },
  {
    slug: "nudge",
    name: "Nudge",
    monogram: "Nu",
    repo: { owner, name: "Nudge" },
    category: "Calendar HUD",
    tone: "doppler",
    tagline: "Original ambient calendar and task HUD for macOS.",
    description:
      "Nudge connects to Apple Calendar, Google Calendar and Google Tasks to surface calm, unmistakable top-center banners before meetings start and tasks go overdue. It stays in the menu bar, so deadlines stop slipping past without adding another window.",
    valueProp: "Calm top-center banners for upcoming meetings and overdue tasks, before they slip.",
    arch: "Universal",
    minMacOS: "macOS 14+",
    license: "MIT",
    distribution: "GitHub Releases · Homebrew",
    notarized: false,
    homebrew: "brew install --cask henriqueprodr/tap/nudge",
    capabilities: [
      { title: "Top-center banners", body: "Reminders appear where your eyes already are, impossible to miss and never modal." },
      { title: "Apple & Google calendars", body: "Reads Apple Calendar through EventKit and Google Calendar through your own OAuth client." },
      { title: "Google Tasks panel", body: "A persistent corner panel keeps today's tasks and overdue items visible at a glance." },
      { title: "Menu-bar native", body: "Lives in the menu bar with no Dock icon and a tiny footprint." },
      { title: "Your credentials only", body: "The app ships with no OAuth client ID or secret; you import your own Desktop client JSON." },
    ],
    underTheHood: {
      summary: "A Swift menu-bar app with an overlay window controller and local OAuth.",
      points: [
        "SwiftUI + AppKit overlay panels at the status-window level",
        "EventKit for Apple Calendar; Google Calendar & Tasks REST APIs",
        "Loopback OAuth 2.0 flow with tokens kept in the macOS Keychain",
        "Universal binary (arm64 + x86_64), ad-hoc signed",
      ],
    },
    fallback: {
      version: "v0.1.0",
      stars: 0,
      releaseNotes:
        "# Nudge 0.1.0\n\nThe first open-source release of Nudge, a native macOS menu-bar app for direct on-screen Google Calendar reminders and a persistent Google Tasks corner panel.\n\nRequires macOS 14 or later. The app is universal for Apple silicon and Intel Macs.",
    },
  },
  {
    slug: "livepane",
    name: "LivePane",
    monogram: "Lp",
    repo: { owner, name: "LivePane" },
    category: "Wallpaper Engine",
    tone: "ice",
    tagline: "Open-source animated wallpaper engine for macOS.",
    description:
      "LivePane runs fluid ambient projections, cinema loops or generative shaders natively as your desktop wallpaper and screensaver. Multi-display sync and smart pausing on battery or full-screen apps keep it beautiful without costing you performance.",
    valueProp: "Native animated wallpapers and screensavers, with multi-display sync and smart pausing.",
    arch: "Apple Silicon & Intel",
    minMacOS: "macOS 14+",
    license: "MIT",
    distribution: "GitHub Releases · Homebrew",
    notarized: false,
    homebrew: "brew install --cask henriqueprodr/tap/livepane",
    capabilities: [
      { title: "Video, loops & shaders", body: "Play video loops or live Metal shaders as wallpaper, with seamless looping and no visible seams." },
      { title: "Wallpaper + screensaver", body: "The same scene can run behind your icons and as your screensaver." },
      { title: "Multi-display sync", body: "Span one scene across displays or run a different one per screen, frame-synchronised." },
      { title: "Smart pausing", body: "Pauses automatically on battery, under full-screen apps and when the desktop is fully covered." },
      { title: "Low overhead", body: "Hardware-decoded video and display-linked rendering keep CPU use near idle." },
    ],
    underTheHood: {
      summary: "A desktop-level window per display driven by AVFoundation and Metal.",
      points: [
        "Desktop-level NSWindow per screen (kCGDesktopWindowLevel) beneath Finder icons",
        "AVFoundation + VideoToolbox hardware decoding for video loops",
        "Metal + CADisplayLink renderer for generative shaders",
        "IOKit power-source and NSWorkspace occlusion signals for smart pausing",
        "ScreenSaver.framework bundle sharing the same renderer",
      ],
    },
    fallback: {
      version: "In development",
      stars: 0,
      releaseNotes:
        "## Initial release in progress\n\nThe first public build is being prepared. It focuses on:\n\n- Video and shader wallpapers\n- Multi-display sync\n- Battery and full-screen pausing",
    },
  },
];

export const APP_COUNT = APPS.length;

export function getApp(slug: string): AppSpec | undefined {
  return APPS.find((app) => app.slug === slug);
}

export function appIndex(slug: string): string {
  const i = APPS.findIndex((app) => app.slug === slug);
  return String(i + 1).padStart(2, "0");
}
