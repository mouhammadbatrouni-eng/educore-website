#!/usr/bin/env python3
"""Make a targeted change to an existing character render with Gemini, keeping everything else identical.

usage: edit-character.py <in.png (white background)> <instruction> <out.png> [aspect]
Reads GEMINI_API_KEY from the environment.
"""
import base64, json, os, sys, time, urllib.error, urllib.request

def main():
    src, instruction, out = sys.argv[1:4]
    aspect = sys.argv[4] if len(sys.argv) > 4 else "1:1"
    prompt = (f"Edit this illustration. {instruction} Keep everything else exactly the same: same people, faces, poses, "
              "clothing colours, props, composition, 3D render style, lighting and the plain pure-white background. "
              "No text, no logos.")
    body = {
        "contents": [{"parts": [{"inlineData": {"mimeType": "image/png", "data": base64.b64encode(open(src, "rb").read()).decode()}},
                                {"text": prompt}]}],
        "generationConfig": {"responseModalities": ["IMAGE"], "imageConfig": {"aspectRatio": aspect, "imageSize": "2K"}},
    }
    url = f"https://generativelanguage.googleapis.com/v1beta/models/gemini-3-pro-image:generateContent?key={os.environ['GEMINI_API_KEY']}"
    for attempt in range(4):
        try:
            req = urllib.request.Request(url, json.dumps(body).encode(), {"Content-Type": "application/json"})
            data = json.load(urllib.request.urlopen(req, timeout=300))
            for part in data["candidates"][0]["content"]["parts"]:
                if "inlineData" in part:
                    open(out, "wb").write(base64.b64decode(part["inlineData"]["data"])); print("wrote", out); return
            raise RuntimeError("no image: " + json.dumps(data)[:300])
        except (urllib.error.HTTPError, RuntimeError, KeyError) as e:
            msg = e.read().decode()[:300] if isinstance(e, urllib.error.HTTPError) else str(e)[:300]
            print(f"attempt {attempt + 1} failed: {msg}", file=sys.stderr); time.sleep(8 * (attempt + 1))
    sys.exit(1)

if __name__ == "__main__":
    main()
