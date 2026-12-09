import { GITHUB_USERNAME } from "./profile";

export type Tone = "doppler" | "ice";

/** "in-development" greys the app out: no download, no release details. */
export type AppStatus = "released" | "in-development";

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
  status: AppStatus;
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
    slug: "betterdock",
    status: "released",
    name: "BetterDock",
    monogram: "Bd",
    repo: { owner, name: "BetterDock" },
    category: "Dock & Launcher",
    tone: "doppler",
    tagline: "A Mac dock that changes with what you're doing.",
    description:
      "BetterDock replaces the macOS Dock with one that shows your calendar, tasks, weather and what's playing right in the bar, and previews windows on hover. Modes swap the dock's apps for writing, building or a break, switching on by themselves when it notices what you're working on, and everything can be driven from a terminal or an AI agent.",
    valueProp: "A replacement dock with live widgets, window previews and modes that follow your work.",
    arch: "Universal",
    minMacOS: "macOS 14+",
    license: "GPLv3",
    distribution: "GitHub Releases · Homebrew",
    notarized: false,
    homebrew: "brew install --cask henriqueprodr/tap/betterdock",
    capabilities: [
      { title: "Widgets in the dock", body: "Calendar, Reminders, Weather, Now Playing with lyrics, Notes, World Clock, timers, downloads, Git status and more live in the bar and update on their own." },
      { title: "Modes", body: "Writing, Building, Studying or Break each bring their own apps and notification rules, and can switch on after a couple of minutes of matching activity." },
      { title: "Classified on your Mac", body: "Rules and Apple Intelligence decide what you're working on; Claude through your own Claude Code sign-in is an opt-in extra." },
      { title: "Window previews", body: "Hover a running app to see its windows, or use the live Cmd-Tab-style switcher." },
      { title: "Google Calendar & Tasks", body: "Up Next and Google Tasks widgets with reminders and gentle nags, using your own Google OAuth client." },
      { title: "Scriptable", body: "A betterdock command, an MCP server for agents and betterdock:// links control modes, settings and templates." },
    ],
    underTheHood: {
      summary: "A fork of Docky: the dock is a borderless AppKit panel and every tile inside it is a SwiftUI view.",
      points: [
        "SwiftUI tiles inside an NSPanel that never steals focus from the app you're using",
        "ScreenCaptureKit for window thumbnails, plus private SkyLight calls to place windows and manage the system Dock",
        "EventKit for Calendar and Reminders, Open-Meteo for weather, MediaRemote (via MediaRemoteAdapter) for Now Playing",
        "On-device activity classification with rules and Apple's FoundationModels; optional Claude through the claude CLI",
        "A CLI and MCP server built into the app binary, talking to the running dock over distributed notifications",
      ],
    },
    fallback: {
      version: "0.1.0",
      stars: 0,
      releaseNotes:
        "## 0.1.0: first BetterDock release\n\n- Modes that change the dock's apps and hold notifications, classified on-device\n- Google Calendar and Tasks widgets with reminders\n- New widgets: Notes, World Clock, Quick Timer, Recent Downloads, Git Repo Status, Shortcuts, Quick Links\n- `betterdock` CLI and MCP server\n- Live window previews, start-menu file search, templates",
    },
  },
  {
    slug: "openderive",
    status: "released",
    name: "OpenDerive",
    monogram: "Od",
    repo: { owner, name: "OpenDerive" },
    category: "STEM · Notes",
    tone: "ice",
    tagline: "Handwritten maths notes that check your working as you write.",
    description:
      "OpenDerive reads your handwritten maths one line at a time and checks each step against the line before. When a step goes wrong it underlines it and gives you a hint, not the answer. It also has graphs, curve fitting, search across your notes, practice exams, and import from PDF, OneNote and Goodnotes, and it all works offline on your Mac.",
    valueProp: "Write maths by hand and see exactly which step went wrong, with a hint instead of the answer.",
    arch: "Universal",
    minMacOS: "macOS 11+",
    license: "MIT",
    distribution: "GitHub Releases · Homebrew",
    notarized: false,
    homebrew: "brew install --cask henriqueprodr/tap/openderive",
    capabilities: [
      { title: "Checks every line", body: "Each line of algebra or calculus is checked against the one before it, so you see where a mistake first shows up." },
      { title: "Hints, not answers", body: "A wrong step gets an underline and a hint about what to look at again. The solving stays yours." },
      { title: "Works offline", body: "A built-in handwriting reader and algebra engine run on your Mac. Connect Claude Code, Codex or an API key for sharper reading if you want." },
      { title: "Graphs and curve fitting", body: "Plot curves, polar and parametric plots, inequalities and 3D surfaces, and fit the best curve to a table of data." },
      { title: "Search and practice", body: "Search every note by words or meaning, map related pages, and generate practice exams with worked solutions." },
      { title: "Import and export", body: "Write on PDFs, bring in OneNote and Goodnotes notebooks as real ink, and export to LaTeX, PDF, SVG or PNG." },
    ],
    underTheHood: {
      summary: "A native Rust app built with egui. Every engine runs locally, and an AI model is an optional extra.",
      points: [
        "Rust with egui/eframe, a single binary with no web view",
        "A small computer-algebra engine that checks each step for equivalence",
        "A $P point-cloud handwriting recogniser that you can teach",
        "BM25 plus hashed embeddings for offline hybrid search",
        "Optional Claude Code / Codex CLI or Anthropic API for vision reading and explanations",
        "Notes in one JSON file, saved atomically",
      ],
    },
    fallback: {
      version: "0.1.1",
      stars: 0,
      releaseNotes:
        "## 0.1.1\n\n- New app icon: Graduate on OpenDerive's green.\n\n## 0.1.0\n\nFirst public release.\n\n- Step-by-step checking of handwritten algebra and calculus, with hints and a mistake log\n- Offline handwriting reader; optional Claude Code, Codex or API-key connection\n- Graphs, curve fitting, hybrid search, practice exams\n- Import PDF, OneNote and Goodnotes; export LaTeX, PDF, SVG and PNG",
    },
  },
  {
    slug: "iris",
    status: "in-development",
    name: "Iris",
    monogram: "Ir",
    repo: { owner, name: "Iris" },
    category: "Desktop AI",
    tone: "doppler",
    tagline: "An AI assistant that can see your screen and point at things.",
    description:
      "Press a hotkey and Iris looks at whatever app you have open, with no plugins. It answers by moving a cursor to the right button or drawing on top of the app, and it can run multi-step tasks you can watch and stop. It never saves screenshots.",
    valueProp: "Press a hotkey, ask about what's on screen, and it points at the answer. No screenshots saved.",
    arch: "Apple Silicon",
    minMacOS: "macOS 14.2+",
    license: "MIT",
    distribution: "GitHub Releases · Homebrew",
    notarized: false,
    homebrew: "brew install --cask henriqueprodr/tap/iris",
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
    status: "in-development",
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
    status: "in-development",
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
    status: "in-development",
    name: "Livepane",
    monogram: "Lp",
    repo: { owner, name: "Livepane" },
    category: "Wallpaper",
    tone: "ice",
    tagline: "Live wallpapers with sunlight that follows the real sun.",
    description:
      "Livepane puts a living picture behind your desktop icons: sunlight falling through a window onto a wall, moving and warming with the real sun where you are and softening when it's cloudy. Ambient, scene and pixel-art wallpapers join it, and the same picture can be your screen saver and lock screen.",
    valueProp: "Sunlit-wall wallpapers that follow the real sun, plus ambient and pixel-art scenes.",
    arch: "Universal",
    minMacOS: "macOS 13+",
    license: "MIT",
    distribution: "GitHub Releases · Homebrew",
    notarized: false,
    homebrew: "brew install --cask henriqueprodr/tap/livepane",
    capabilities: [
      { title: "Follows the sun", body: "Sixteen sunlit windows on a wall whose light is placed by the sun's real position for your place and time, from dawn glow to blue hour." },
      { title: "Live overcast", body: "Checks the cloud cover where you are and turns the light soft and diffuse when the sky is grey." },
      { title: "26 wallpapers", body: "Light & Shadow, plus ambient pieces, small moving scenes like a koi pond, and pixel-art rooms and skies." },
      { title: "Screen saver and lock screen", body: "The current picture can be your screen saver, and Lock with wallpaper (⌃⌥⌘L) locks the Mac behind it." },
      { title: "Every display, every Space", body: "A different wallpaper per display, rotation hourly, daily or at login, and macOS's own desktop picture kept in step." },
      { title: "Light on resources", body: "Moving wallpapers draw at 20 fps by default, still ones far less often, and drawing pauses while the Mac sleeps or is locked." },
    ],
    underTheHood: {
      summary: "An Electron menu-bar app that draws each wallpaper in a desktop-level window per display, with a Swift screen saver and helper.",
      points: [
        "One frameless BrowserWindow per display at desktop level, under the Finder icons",
        "The sun's position from NOAA's solar equations; window 'gobos' drawn on canvas and composited onto the wall",
        "Other wallpapers as CSS, SVG, canvas, WebGL and video, all driven by one clock with a shared frame-rate cap",
        "A ScreenSaver.framework bundle and a small Swift helper for desktop pictures and the Wallpaper and Screen Saver stores",
        "Cloud cover from the Open-Meteo API, only when Live overcast is on",
      ],
    },
    fallback: {
      version: "0.1.0",
      stars: 0,
      releaseNotes:
        "## Livepane 0.1.0\n\nFirst public release.\n\n- 26 live wallpapers in four collections, led by Light & Shadow: sunlight that follows the real sun\n- Live overcast from Open-Meteo, per-display wallpapers and rotation\n- Screen saver and Lock with wallpaper (⌃⌥⌘L)\n- Universal app for Apple silicon and Intel; install with Homebrew",
    },
  },
];

export function isInDevelopment(app: AppSpec): boolean {
  return app.status === "in-development";
}

export function getApp(slug: string): AppSpec | undefined {
  return APPS.find((app) => app.slug === slug);
}
