#!/usr/bin/env python3
"""
Pompompurin's Pixel Art Corner — Shared Backend Server
Zero-dependency Python 3 server that serves the static website AND persists
corkboard letters + saved drawings so every visitor sees everyone else's posts!

Usage:
    python server.py
Then open: http://localhost:8000
(Other devices on the same Wi-Fi can open: http://<your-local-ip>:8000)
"""

import json
import os
import socket
import threading
import time
import urllib.parse
from http import HTTPStatus
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer

PORT = int(os.environ.get("PORT", "8000"))
HOST = os.environ.get("HOST", "0.0.0.0")
BASE_DIR = os.path.dirname(os.path.abspath(__file__))
DATA_DIR = os.path.join(BASE_DIR, "data")
NOTES_FILE = os.path.join(DATA_DIR, "corkboard.json")
GALLERY_FILE = os.path.join(DATA_DIR, "gallery.json")

MAX_NOTES = 200
MAX_GALLERY = 60
MAX_BODY_BYTES = 4 * 1024 * 1024  # 4 MB max for PNG data URLs

DATA_LOCK = threading.Lock()


def ensure_data_files():
    os.makedirs(DATA_DIR, exist_ok=True)
    for path in (NOTES_FILE, GALLERY_FILE):
        if not os.path.exists(path):
            with open(path, "w", encoding="utf-8") as f:
                json.dump([], f, indent=2)


def read_json(path):
    try:
        with open(path, "r", encoding="utf-8") as f:
            data = json.load(f)
            return data if isinstance(data, list) else []
    except (OSError, json.JSONDecodeError):
        return []


def write_json(path, data):
    tmp_path = path + ".tmp"
    with open(tmp_path, "w", encoding="utf-8") as f:
        json.dump(data, f, ensure_ascii=False, indent=2)
    os.replace(tmp_path, path)


class PurinRequestHandler(SimpleHTTPRequestHandler):
    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=BASE_DIR, **kwargs)

    def end_headers(self):
        # Prevent stale caching on API responses
        if self.path.startswith("/api/"):
            self.send_header("Cache-Control", "no-store")
        super().end_headers()

    def _send_json(self, payload, status=HTTPStatus.OK):
        body = json.dumps(payload, ensure_ascii=False).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(body)))
        self.end_headers()
        self.wfile.write(body)

    def _read_json_body(self):
        try:
            length = int(self.headers.get("Content-Length", "0"))
        except ValueError:
            return None, "Invalid Content-Length"
        if length <= 0 or length > MAX_BODY_BYTES:
            return None, "Payload too large or empty"
        raw = self.rfile.read(length)
        try:
            return json.loads(raw.decode("utf-8")), None
        except (UnicodeDecodeError, json.JSONDecodeError):
            return None, "Invalid JSON"

    def do_GET(self):
        parsed = urllib.parse.urlparse(self.path)
        path = parsed.path

        if path == "/api/health":
            self._send_json({"ok": True, "shared": True})
            return

        if path == "/api/notes":
            with DATA_LOCK:
                notes = read_json(NOTES_FILE)
            self._send_json({"notes": notes})
            return

        if path == "/api/gallery":
            with DATA_LOCK:
                items = read_json(GALLERY_FILE)
            self._send_json({"items": items})
            return

        # Block direct access to server.py or raw data/ files
        if path.startswith("/data/") or path in ("/server.py", "/supabase-setup.sql"):
            self.send_error(HTTPStatus.FORBIDDEN, "Forbidden")
            return

        super().do_GET()

    def do_POST(self):
        parsed = urllib.parse.urlparse(self.path)
        path = parsed.path

        if path == "/api/notes":
            body, err = self._read_json_body()
            if err or not isinstance(body, dict):
                self._send_json({"error": err or "Bad request"}, HTTPStatus.BAD_REQUEST)
                return

            name = str(body.get("name", "")).strip()[:24]
            message = str(body.get("message", "")).strip()[:240]
            sticker = str(body.get("sticker", "🍮")).strip()[:8] or "🍮"
            date = str(body.get("date", "")).strip()[:32] or time.strftime("%b %d")

            if not name or not message:
                self._send_json({"error": "Name and message are required"}, HTTPStatus.BAD_REQUEST)
                return

            note = {
                "id": f"note-{int(time.time() * 1000)}",
                "name": name,
                "sticker": sticker,
                "message": message,
                "date": date,
            }
            with DATA_LOCK:
                notes = read_json(NOTES_FILE)
                notes.insert(0, note)
                notes = notes[:MAX_NOTES]
                write_json(NOTES_FILE, notes)

            self._send_json({"note": note, "notes": notes}, HTTPStatus.CREATED)
            return

        if path == "/api/gallery":
            body, err = self._read_json_body()
            if err or not isinstance(body, dict):
                self._send_json({"error": err or "Bad request"}, HTTPStatus.BAD_REQUEST)
                return

            src = str(body.get("src", "")).strip()
            caption = str(body.get("caption", "my drawing")).strip()[:60] or "my drawing"
            date = str(body.get("date", "")).strip()[:32] or time.strftime("%B %d, %Y").lower()
            is_pixel = bool(body.get("isPixel", False))

            if not src.startswith("data:image/"):
                self._send_json({"error": "Invalid image data"}, HTTPStatus.BAD_REQUEST)
                return

            item = {
                "id": f"draw-{int(time.time() * 1000)}",
                "src": src,
                "caption": caption,
                "date": date,
                "isPixel": is_pixel,
                "pinned": False,
            }
            with DATA_LOCK:
                items = read_json(GALLERY_FILE)
                items.insert(0, item)
                items = items[:MAX_GALLERY]
                write_json(GALLERY_FILE, items)

            self._send_json({"item": item, "items": items}, HTTPStatus.CREATED)
            return

        self._send_json({"error": "Not found"}, HTTPStatus.NOT_FOUND)

    def do_DELETE(self):
        parsed = urllib.parse.urlparse(self.path)
        path = parsed.path

        if path == "/api/notes":
            with DATA_LOCK:
                write_json(NOTES_FILE, [])
            self._send_json({"notes": []})
            return

        if path.startswith("/api/notes/"):
            note_id = urllib.parse.unquote(path[len("/api/notes/"):])
            with DATA_LOCK:
                notes = [n for n in read_json(NOTES_FILE) if n.get("id") != note_id]
                write_json(NOTES_FILE, notes)
            self._send_json({"notes": notes})
            return

        if path.startswith("/api/gallery/"):
            item_id = urllib.parse.unquote(path[len("/api/gallery/"):])
            with DATA_LOCK:
                items = [i for i in read_json(GALLERY_FILE) if i.get("id") != item_id]
                write_json(GALLERY_FILE, items)
            self._send_json({"items": items})
            return

        self._send_json({"error": "Not found"}, HTTPStatus.NOT_FOUND)


def get_local_ip():
    try:
        with socket.socket(socket.AF_INET, socket.SOCK_DGRAM) as s:
            s.settimeout(0.3)
            s.connect(("8.8.8.8", 80))
            return s.getsockname()[0]
    except OSError:
        return "127.0.0.1"


def main():
    ensure_data_files()
    server = ThreadingHTTPServer((HOST, PORT), PurinRequestHandler)
    local_ip = get_local_ip()
    print("===========================================================")
    print("  Pompompurin's Pixel Art Corner — Shared Server Running!")
    print(f"  Local:   http://localhost:{PORT}")
    print(f"  Network: http://{local_ip}:{PORT}")
    print("  Press Ctrl+C to stop.")
    print("===========================================================")
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        print("\nShutting down server...")
    finally:
        server.server_close()


if __name__ == "__main__":
    main()
