#!/usr/bin/env python3
"""Dev server for the portfolio.

Identical to `python3 -m http.server` except that it tells the browser never
to cache anything. Without this, edits to js/data.js or a swapped image keep
showing the old version until you hard-reload.

    python3 serve.py [port]        # default 8992
"""
import sys
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer


class NoCacheHandler(SimpleHTTPRequestHandler):
    def end_headers(self):
        self.send_header("Cache-Control", "no-store, no-cache, must-revalidate, max-age=0")
        self.send_header("Pragma", "no-cache")
        self.send_header("Expires", "0")
        super().end_headers()

    def send_header(self, keyword, value):
        # Drop the validators that let a browser serve from cache anyway.
        if keyword.lower() in ("last-modified", "etag"):
            return
        super().send_header(keyword, value)


if __name__ == "__main__":
    port = int(sys.argv[1]) if len(sys.argv) > 1 else 8992
    server = ThreadingHTTPServer(("127.0.0.1", port), partial(NoCacheHandler, directory="."))
    print(f"portfolio: http://localhost:{port}  (no-cache)")
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        pass
