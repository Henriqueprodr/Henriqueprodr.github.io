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
  /** One line for the landing-page card. */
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
    tagline: "A faster Mac dock with widgets built in.",
    description:
      "BetterDocky replaces the macOS Dock with one that shows your calendar, reminders, weather and what's playing right in the bar. Hover an app to see its windows, open a launcher from anywhere, and script the whole thing with AppleScript.",
    valueProp: "A replacement dock with live widgets, window previews and a quick launcher.",
    arch: "Universal",
    minMacOS: "macOS 14+",
    license: "MIT",
    distribution: "GitHub Releases · Homebrew",
    notarized: false,
    homebrew: "brew install --cask henriqueprodr/tap/betterdocky",
    capabilities: [
      { title: "Widgets in the dock", body: "Calendar, Reminders, Weather and Now Playing sit in the dock and update on their own." },
      { title: "Smart Stacks", body: "Stacks reorder themselves based on the time of day and what you've used recently." },
      { title: "Window previews", body: "Hover a running app to see its open windows and click straight into the right one." },
      { title: "Launcher", body: "Type to find any app, file or folder from a shortcut, without reaching for the mouse." },
      { title: "Folders that open in place", body: "Folders expand as a grid or list, with Quick Look and drag-and-drop." },
      { title: "AppleScript", body: "Every item and action is scriptable, so you can swap layouts with a script or a Focus mode." },
    ],
    underTheHood: {
      summary: "The dock is a borderless AppKit panel, and each item inside it is a SwiftUI view.",
      points: [
        "SwiftUI inside an NSPanel that never steals focus from the app you're using",
        "ScreenCaptureKit for the window thumbnails",
        "EventKit and WeatherKit for widget data, and MediaRemote for Now Playing",
        "The Accessibility API to focus and act on individual windows",
        "A scripting dictionary (sdef) for items, stacks and layouts",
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
    tagline: "A math notebook that checks your work as you write it.",
    description:
      "OpenDerive checks algebra, calculus and physics derivations one line at a time. When a step is wrong it tells you which one and gives you a hint, not the answer. You can test claims with Python inline, export to LaTeX, PDF or SVG, and everything stays on your Mac.",
    valueProp: "Checks every step of a derivation and hints at the mistake without giving away the answer.",
    arch: "Apple Silicon",
    minMacOS: "macOS 14+",
    license: "MIT",
    distribution: "GitHub Releases · Homebrew",
    notarized: false,
    homebrew: "brew install --cask henriqueprodr/tap/openderive",
    capabilities: [
      { title: "Line-by-line checking", body: "Each line is checked against the one before it, so you see exactly where a mistake first shows up." },
      { title: "Hints instead of answers", body: "It points at the step that broke and suggests what to look at again. The solving is still yours." },
      { title: "Algebra, calculus and physics", body: "Simplification, derivatives, integrals and physics expressions with units." },
      { title: "Python cells", body: "Put a Python cell next to a derivation to check a result numerically." },
      { title: "Export", body: "Save notebooks as LaTeX, PDF or SVG." },
      { title: "Stays on your Mac", body: "Notebooks are plain files. Nothing gets uploaded to check your work." },
    ],
    underTheHood: {
      summary: "A SwiftUI document app. The checker runs a symbolic math engine in a separate helper process.",
      points: [
        "SwiftUI DocumentGroup with a custom text view for writing math",
        "A computer algebra system in an XPC helper, kept separate from the UI",
        "An embedded Python runtime for the numeric checks",
        "Core Text and PDFKit for PDF and SVG export",
        "Plain files on disk, using File Coordination",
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
    tagline: "An AI assistant that can see your screen and point at things.",
    description:
      "Press a hotkey and OpenClicky looks at whatever app you have open, with no plugins. It answers by moving a cursor to the right button or drawing on top of the app, and it can run multi-step tasks you can watch and stop. It never saves screenshots.",
    valueProp: "Press a hotkey, ask about what's on screen, and it points at the answer. No screenshots saved.",
    arch: "Apple Silicon",
    minMacOS: "macOS 14.2+",
    license: "MIT",
    distribution: "GitHub Releases · Homebrew",
    notarized: false,
    homebrew: "brew install --cask henriqueprodr/tap/openclicky",
    capabilities: [
      { title: "Only when you ask", body: "Nothing runs until you press the hotkey. It looks at one frame and then stops." },
      { title: "Works in any app", body: "It reads the screen and the accessibility tree, so no app needs a plugin." },
      { title: "Shows you where", body: "Answers come as a cursor moving to the right control, or notes drawn over the app." },
      { title: "Tasks you can follow", body: "Multi-step actions show up as a plan you can read, pause or cancel before anything gets clicked." },
      { title: "No saved screenshots", body: "Each frame stays in memory for one request and is thrown away right after." },
    ],
    underTheHood: {
      summary: "A menu-bar app that combines one screen capture with the accessibility tree, and draws through a click-through overlay.",
      points: [
        "ScreenCaptureKit's SCScreenshotManager for single-frame capture (macOS 14.2+)",
        "The Accessibility API (AXUIElement) for where controls are and what they do",
        "A transparent, click-through NSWindow for the cursor and drawings",
        "A global hotkey through an event tap",
        "Swappable model backends; frames are never written to disk",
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
    tagline: "Save your tabs and links so you can close them.",
    description:
      "Commonplace saves links and whole windows of research tabs, lets you tag them, and finds any of them as you type. Everything is stored on your Mac, so you can close forty tabs without losing track of any.",
    valueProp: "Save whole windows of tabs, tag them, and find any link again in seconds.",
    arch: "Universal",
    minMacOS: "macOS 14+",
    license: "MIT",
    distribution: "GitHub Releases · Homebrew",
    notarized: false,
    homebrew: "brew install --cask henriqueprodr/tap/commonplace",
    capabilities: [
      { title: "Save a whole window", body: "Save every tab in a window as one named session and reopen it later in one click." },
      { title: "Tags", body: "Tag links and sessions from the keyboard while you save them." },
      { title: "Search", body: "Search titles, URLs, tags and your notes as you type." },
      { title: "No account", body: "Your library is a database on your Mac. No sign-up, no sync server." },
      { title: "Your browsers", body: "Save from Safari, Chrome or Arc with the share menu or a keyboard shortcut." },
    ],
    underTheHood: {
      summary: "A SwiftUI app on top of a local SQLite database with full-text search.",
      points: [
        "SQLite through GRDB, with FTS5 for search",
        "A share extension and a global shortcut for saving",
        "Apple Events to read open tabs in Safari and Chromium browsers",
        "Core Spotlight, so saved links show up in Spotlight too",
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
    tagline: "Meeting and task reminders you can't miss.",
    description:
      "Nudge shows a banner at the top of your screen before a meeting starts or a task is due, pulled from Google Calendar and Google Tasks. It lives in the menu bar and keeps today's tasks in a small corner panel, so nothing slips by.",
    valueProp: "A banner at the top of your screen before meetings start and tasks are due.",
    arch: "Universal",
    minMacOS: "macOS 14+",
    license: "MIT",
    distribution: "GitHub Releases · Homebrew",
    notarized: false,
    homebrew: "brew install --cask henriqueprodr/tap/nudge",
    capabilities: [
      { title: "Banners at the top", body: "Reminders show up where you're already looking. Hard to miss, and they never block what you're doing." },
      { title: "Google Calendar", body: "Reads your calendar through your own Google OAuth client." },
      { title: "Google Tasks panel", body: "A small corner panel keeps today's and overdue tasks in view." },
      { title: "Menu bar only", body: "No Dock icon, no extra window." },
      { title: "Your own credentials", body: "The app ships without an OAuth client ID or secret. You import your own desktop client JSON." },
    ],
    underTheHood: {
      summary: "A Swift menu-bar app with overlay windows and a local OAuth sign-in.",
      points: [
        "SwiftUI and AppKit overlay panels above normal windows",
        "The Google Calendar and Google Tasks REST APIs",
        "OAuth 2.0 with a loopback redirect, with tokens stored in the Keychain",
        "Universal binary (arm64 and x86_64), ad-hoc signed",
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
    tagline: "Animated wallpapers for your Mac.",
    description:
      "LivePane plays video loops or live shaders as your wallpaper and screensaver. It can sync one scene across all your displays, and it pauses itself on battery or when a full-screen app covers the desktop, so it doesn't slow anything down.",
    valueProp: "Video and shader wallpapers that sync across displays and pause when you need the power.",
    arch: "Apple Silicon & Intel",
    minMacOS: "macOS 14+",
    license: "MIT",
    distribution: "GitHub Releases · Homebrew",
    notarized: false,
    homebrew: "brew install --cask henriqueprodr/tap/livepane",
    capabilities: [
      { title: "Videos and shaders", body: "Use a video loop or a live Metal shader as your wallpaper, looping without a visible cut." },
      { title: "Wallpaper and screensaver", body: "The same scene can play behind your icons and as your screensaver." },
      { title: "Multiple displays", body: "Stretch one scene across every screen, or give each screen its own, kept in sync." },
      { title: "Pauses itself", body: "Stops on battery, behind full-screen apps, and when windows cover the whole desktop." },
      { title: "Light on resources", body: "Hardware video decoding and rendering tied to the display's refresh keep CPU use low." },
    ],
    underTheHood: {
      summary: "One desktop-level window per display, drawn with AVFoundation and Metal.",
      points: [
        "An NSWindow per screen at the desktop level, under the Finder icons",
        "AVFoundation and VideoToolbox for hardware video decoding",
        "Metal with CADisplayLink for the shaders",
        "IOKit power-source and window-occlusion signals to decide when to pause",
        "A ScreenSaver.framework bundle that reuses the same renderer",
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

export function getApp(slug: string): AppSpec | undefined {
  return APPS.find((app) => app.slug === slug);
}
