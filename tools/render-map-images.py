#!/usr/bin/env python3
"""יוצר את תמונות "מיקום על המפה" (images/spots/<id>-map.webp) מתוך המפה של האפליקציה.

שימוש:
  pip install playwright pillow && playwright install chromium
  python3 tools/render-map-images.py            # כל הנקודות
  python3 tools/render-map-images.py crab rainy # רק נקודות מסוימות

הסקריפט מרים שרת מקומי זמני, פותח את האפליקציה במצב ?render, ממרכז כל נקודה,
מצלם את המפה ושומר webp. תמונות "מבט בשטח" (<id>-location.webp) הן צילומי מסך מהמשחק.
"""
import http.server, io, json, os, socketserver, subprocess, sys, threading
from functools import partial
from PIL import Image
from playwright.sync_api import sync_playwright

ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'public')
OUT = os.path.join(ROOT, 'images', 'spots')
W, H = 960, 600

def ids_from_data():
    js = open(os.path.join(ROOT, 'js', 'data.js'), encoding='utf8').read()
    code = js + "\nconsole.log(JSON.stringify([...P,...DEST].filter(p=>(p.images||[]).some(m=>m.type==='map')).map(p=>p.id)))"
    return json.loads(subprocess.check_output(['node', '-e', code]))

def main():
    want = sys.argv[1:] or ids_from_data()
    os.makedirs(OUT, exist_ok=True)
    handler = partial(http.server.SimpleHTTPRequestHandler, directory=ROOT)
    handler.log_message = lambda *a: None
    with socketserver.TCPServer(('127.0.0.1', 0), handler) as srv:
        threading.Thread(target=srv.serve_forever, daemon=True).start()
        url = f'http://127.0.0.1:{srv.server_address[1]}/?render=1'
        exe = os.environ.get('CHROME')
        with sync_playwright() as p:
            b = p.chromium.launch(**({'executable_path': exe} if exe else {}))
            pg = b.new_page(viewport={'width': W, 'height': H}, device_scale_factor=1.5)
            pg.goto(url); pg.wait_for_timeout(800)
            for pid in want:
                pg.evaluate(f"window.__vcsShot({json.dumps(pid)})"); pg.wait_for_timeout(120)
                png = pg.locator('#mapbox').screenshot()
                im = Image.open(io.BytesIO(png)).convert('RGB')
                dst = os.path.join(OUT, f'{pid}-map.webp')
                im.save(dst, 'WEBP', quality=78, method=6)
                print(f'{pid}: {os.path.getsize(dst)//1024}KB')
            b.close()
        srv.shutdown()

if __name__ == '__main__':
    main()
