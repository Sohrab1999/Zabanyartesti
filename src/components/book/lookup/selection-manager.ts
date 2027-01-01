/**
 * مدیر واحد انتخاب متن آزاد (`selection-manager.ts`) — فاز ۱.۲.
 * به‌جای ثبت ۳×N لیسنر تکراری روی `document` به ازای هر نمونهٔ `ClickableEnText`،
 * در کل صفحه حداکثر دقیقاً ۳ لیسنر (`mouseup`, `touchend`, `mousedown`) نصب می‌شود
 * و پس از unmount شدن آخرین میزبان به‌طور کامل پاکسازی می‌گردد.
 */

export interface TextSelectionSnapshot {
  raw: string;
  x: number;
  y: number;
  anchorTop?: number;
}

export type SelectionHostCallback = (snapshot: TextSelectionSnapshot | null) => void;

export interface SelectionEventTargetLike {
  addEventListener: (type: string, listener: (e: Event) => void) => void;
  removeEventListener: (type: string, listener: (e: Event) => void) => void;
}

export interface SelectionManagerEnv {
  doc: SelectionEventTargetLike;
  readSelection: () => { hostNode: Node; snapshot: TextSelectionSnapshot } | null;
  schedule?: (fn: () => void) => ReturnType<typeof setTimeout>;
  cancelSchedule?: (id: ReturnType<typeof setTimeout>) => void;
}

export interface SelectionManager {
  registerHost: (host: Node, onSelection: SelectionHostCallback) => () => void;
  getStats: () => { hostCount: number; attachedListenerCount: number };
}

function readBrowserSelection(): { hostNode: Node; snapshot: TextSelectionSnapshot } | null {
  if (typeof window === "undefined") return null;
  const s = window.getSelection();
  if (!s || s.isCollapsed || s.rangeCount === 0) return null;
  const range = s.getRangeAt(0);
  const raw = s.toString().trim().replace(/\s+/g, " ");
  if (!raw || raw.length > 60 || !/[A-Za-z]/.test(raw)) return null;
  const rect = range.getBoundingClientRect();
  if (!rect || (rect.width === 0 && rect.height === 0)) return null;
  return {
    hostNode: range.commonAncestorContainer,
    snapshot: { raw, x: rect.left + rect.width / 2, y: rect.bottom, anchorTop: rect.top },
  };
}

export function createSelectionManager(env: SelectionManagerEnv): SelectionManager {
  const hosts = new Map<Node, SelectionHostCallback>();
  let activeHost: Node | null = null;
  let attached = false;
  let pendingTimer: ReturnType<typeof setTimeout> | null = null;

  const schedule = env.schedule ?? ((fn) => setTimeout(fn, 0));
  const cancelSchedule = env.cancelSchedule ?? ((id) => clearTimeout(id));

  function clearActiveHost() {
    if (!activeHost) return;
    const prevCb = hosts.get(activeHost);
    activeHost = null;
    prevCb?.(null);
  }

  function evaluateSelection() {
    pendingTimer = null;
    const found = env.readSelection();
    if (!found) {
      clearActiveHost();
      return;
    }

    let matchedHost: Node | null = null;
    for (const host of hosts.keys()) {
      if (host === found.hostNode || host.contains(found.hostNode)) {
        matchedHost = host;
        break;
      }
    }

    if (!matchedHost) {
      clearActiveHost();
      return;
    }

    if (activeHost && activeHost !== matchedHost) {
      hosts.get(activeHost)?.(null);
    }
    activeHost = matchedHost;
    hosts.get(matchedHost)?.(found.snapshot);
  }

  const onPointerUp = () => {
    if (pendingTimer !== null) cancelSchedule(pendingTimer);
    pendingTimer = schedule(evaluateSelection);
  };

  const onMouseDown = (e: Event) => {
    const target = e.target as HTMLElement | null;
    if (target?.closest?.("[data-sel-search]")) return;
    if (pendingTimer !== null) {
      cancelSchedule(pendingTimer);
      pendingTimer = null;
    }
    clearActiveHost();
  };

  function attach() {
    if (attached) return;
    env.doc.addEventListener("mouseup", onPointerUp);
    env.doc.addEventListener("touchend", onPointerUp);
    env.doc.addEventListener("mousedown", onMouseDown);
    attached = true;
  }

  function detach() {
    if (!attached) return;
    if (pendingTimer !== null) {
      cancelSchedule(pendingTimer);
      pendingTimer = null;
    }
    env.doc.removeEventListener("mouseup", onPointerUp);
    env.doc.removeEventListener("touchend", onPointerUp);
    env.doc.removeEventListener("mousedown", onMouseDown);
    attached = false;
  }

  return {
    registerHost(host: Node, onSelection: SelectionHostCallback) {
      hosts.set(host, onSelection);
      if (hosts.size === 1) attach();
      return () => {
        if (activeHost === host) activeHost = null;
        hosts.delete(host);
        if (hosts.size === 0) detach();
      };
    },
    getStats: () => ({
      hostCount: hosts.size,
      attachedListenerCount: attached ? 3 : 0,
    }),
  };
}

let singleton: SelectionManager | null = null;

function getBrowserSelectionManager(): SelectionManager | null {
  if (typeof document === "undefined") return null;
  if (!singleton) {
    singleton = createSelectionManager({
      doc: document,
      readSelection: readBrowserSelection,
    });
  }
  return singleton;
}

export function registerSelectionHost(
  host: HTMLElement,
  onSelection: SelectionHostCallback,
): () => void {
  const mgr = getBrowserSelectionManager();
  if (!mgr) return () => {};
  return mgr.registerHost(host, onSelection);
}

export function getSelectionManagerStats(): { hostCount: number; attachedListenerCount: number } {
  return singleton?.getStats() ?? { hostCount: 0, attachedListenerCount: 0 };
}
