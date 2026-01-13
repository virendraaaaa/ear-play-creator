// Anti-debugging and protection utilities

// Obfuscated console methods
const _c = console;

// Clear console on load
export const clearConsole = () => {
  _c.clear();
  _c.log(
    "%c⚠️ STOP!",
    "color: red; font-size: 50px; font-weight: bold; text-shadow: 2px 2px 0 black;"
  );
  _c.log(
    "%cThis browser feature is intended for developers. Do not paste any code here.",
    "font-size: 16px; color: #ff6600;"
  );
};

// Detect DevTools
let devToolsOpen = false;
const threshold = 160;

const checkDevTools = () => {
  const widthThreshold = window.outerWidth - window.innerWidth > threshold;
  const heightThreshold = window.outerHeight - window.innerHeight > threshold;
  
  if (widthThreshold || heightThreshold) {
    if (!devToolsOpen) {
      devToolsOpen = true;
      clearConsole();
    }
  } else {
    devToolsOpen = false;
  }
};

// Debugger trap
const debuggerTrap = () => {
  const start = performance.now();
  // This will pause if devtools is open with debugger enabled
  (function () {})["constructor"]("debugger")();
  const end = performance.now();
  
  if (end - start > 100) {
    clearConsole();
  }
};

// Disable right-click context menu
const disableContextMenu = (e: MouseEvent) => {
  e.preventDefault();
  return false;
};

// Disable common dev tools shortcuts
const disableDevToolsShortcuts = (e: KeyboardEvent) => {
  // F12
  if (e.key === "F12") {
    e.preventDefault();
    return false;
  }
  
  // Ctrl+Shift+I (Dev Tools)
  if (e.ctrlKey && e.shiftKey && e.key === "I") {
    e.preventDefault();
    return false;
  }
  
  // Ctrl+Shift+J (Console)
  if (e.ctrlKey && e.shiftKey && e.key === "J") {
    e.preventDefault();
    return false;
  }
  
  // Ctrl+Shift+C (Inspect Element)
  if (e.ctrlKey && e.shiftKey && e.key === "C") {
    e.preventDefault();
    return false;
  }
  
  // Ctrl+U (View Source)
  if (e.ctrlKey && e.key === "u") {
    e.preventDefault();
    return false;
  }
  
  // Cmd+Option+I (Mac Dev Tools)
  if (e.metaKey && e.altKey && e.key === "i") {
    e.preventDefault();
    return false;
  }
  
  return true;
};

// Disable text selection
const disableSelection = () => {
  document.body.style.userSelect = "none";
  document.body.style.webkitUserSelect = "none";
};

// Initialize all protections
export const initProtection = () => {
  // Only enable in production
  if (import.meta.env.PROD) {
    // Clear console on load
    clearConsole();
    
    // Check for devtools periodically
    setInterval(checkDevTools, 1000);
    
    // Debugger trap (runs less frequently to not impact performance)
    setInterval(debuggerTrap, 2000);
    
    // Disable right-click
    document.addEventListener("contextmenu", disableContextMenu);
    
    // Disable dev tools shortcuts
    document.addEventListener("keydown", disableDevToolsShortcuts);
    
    // Disable selection
    disableSelection();
    
    // Override console methods in production
    const noop = () => {};
    _c.log = noop;
    _c.info = noop;
    _c.warn = noop;
    _c.error = noop;
    _c.debug = noop;
    _c.trace = noop;
    _c.table = noop;
  }
};

// Encode/decode helpers for request obfuscation
const _k = "mCgN3r4t0r";

export const encode = (data: string): string => {
  return btoa(
    data
      .split("")
      .map((c, i) => String.fromCharCode(c.charCodeAt(0) ^ _k.charCodeAt(i % _k.length)))
      .join("")
  );
};

export const decode = (encoded: string): string => {
  const decoded = atob(encoded);
  return decoded
    .split("")
    .map((c, i) => String.fromCharCode(c.charCodeAt(0) ^ _k.charCodeAt(i % _k.length)))
    .join("");
};
