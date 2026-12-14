"""AnatomyLab portable launcher — serves bundled files on loopback only."""
import argparse
import functools
import http.server
import os
from pathlib import Path
import shutil
import subprocess
import tempfile
import threading
import webbrowser

ROOT = Path(__file__).resolve().parent / "web"

class AnatomyHandler(http.server.SimpleHTTPRequestHandler):
    # Never expose arbitrary paths or directory listings.
    def list_directory(self, path):
        self.send_error(404, "No directory listing")
        return None

    def end_headers(self):
        self.send_header("X-Content-Type-Options", "nosniff")
        self.send_header("Referrer-Policy", "no-referrer")
        self.send_header("Cache-Control", "no-cache")
        super().end_headers()

    extensions_map = {
        **http.server.SimpleHTTPRequestHandler.extensions_map,
        ".js": "text/javascript",
        ".css": "text/css",
        ".glb": "model/gltf-binary",
        ".webmanifest": "application/manifest+json",
        ".wasm": "application/wasm",
    }

    def translate_path(self, path):
        translated = Path(super().translate_path(path)).resolve()
        if not translated.is_relative_to(ROOT.resolve()):
            return str(ROOT / "__not_found__")
        return str(translated)

    def log_message(self, format, *args):
        # Suppress routine local asset requests.
        pass

def chromium_path():
    if os.name == "nt":
        candidates = []
        for variable in ("PROGRAMFILES(X86)", "PROGRAMFILES", "LOCALAPPDATA"):
            base = os.environ.get(variable)
            if base:
                candidates += [
                    Path(base) / "Microsoft" / "Edge" / "Application" / "msedge.exe",
                    Path(base) / "Google" / "Chrome" / "Application" / "chrome.exe",
                ]
        for candidate in candidates:
            if candidate.is_file():
                return str(candidate)
    for name in ("msedge", "microsoft-edge", "google-chrome", "chromium", "chromium-browser"):
        result = shutil.which(name)
        if result:
            return result
    return None

def main():
    parser = argparse.ArgumentParser(description="Start AnatomyLab's local desktop edition.")
    parser.add_argument("--serve-only", action="store_true", help="Serve for testing without opening a browser.")
    args = parser.parse_args()
    if not (ROOT / "index.html").is_file():
        parser.error("Bundled web/index.html not found. Extract the entire ZIP first.")
    handler = functools.partial(AnatomyHandler, directory=str(ROOT))
    with http.server.ThreadingHTTPServer(("127.0.0.1", 0), handler) as server:
        server.daemon_threads = True
        url = f"http://127.0.0.1:{server.server_port}/?desktop=1"
        print(f"AnatomyLab is running locally: {url}", flush=True)
        if args.serve_only:
            try:
                server.serve_forever()
            except KeyboardInterrupt:
                pass
            return
        thread = threading.Thread(target=server.serve_forever, daemon=True)
        thread.start()
        try:
            browser = chromium_path()
            if browser:
                # Separate profile avoids taking over the user's existing browser session.
                with tempfile.TemporaryDirectory(prefix="AnatomyLab-") as profile:
                    process = subprocess.Popen([
                        browser, f"--app={url}", f"--user-data-dir={profile}",
                        "--no-first-run", "--no-default-browser-check", "--disable-background-mode"
                    ])
                    try:
                        process.wait()
                    except KeyboardInterrupt:
                        process.terminate()
            else:
                print("Opening the default browser. Keep this console open while studying.")
                webbrowser.open(url)
                input("Press Enter to shut down AnatomyLab. ")
        finally:
            server.shutdown()
            thread.join(timeout=2)

if __name__ == "__main__":
    main()
