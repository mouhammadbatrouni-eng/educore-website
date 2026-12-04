#!/usr/bin/env python3
"""Redraw one character illustration in the Educore house style with Gemini.

usage: regen-character.py <source image> <scene note> <out.png> [aspect]
Reads GEMINI_API_KEY from the environment. Output is on a plain white background;
run hyperframes remove-background afterwards for transparency.
"""
import base64, json, sys, time, urllib.request, urllib.error

STYLE = (
    "Premium 3D character illustration for an education-software website. Soft clay / designer-vinyl render with "
    "smooth matte materials and subtle subsurface scattering, gentle studio key light from the top-left, soft contact "
    "shadows, crisp clean edges. Slightly stylised but grown-up proportions (not chibi, not bobble-head), friendly "
    "confident expressions, natural relaxed poses, detailed hands. Colour palette led by deep navy #0B2240, electric "
    "blue #007AFF, cyan #00C0FE and violet #B43BEF, with warm natural skin tones and white / light-grey accents. "
    "People reflect a Gulf-region school community: Arab, South-Asian, African and European faces; modest, "
    "professional, school-appropriate clothing (some women wear a hijab). Isolated subject on a plain flat pure-white "
    "background (#FFFFFF): no backdrop circle, no floor, no scenery. No text, no letters, no logos, no watermark."
)
MODEL = "gemini-3-pro-image"

def main():
    src, note, out = sys.argv[1:4]
    aspect = sys.argv[4] if len(sys.argv) > 4 else "1:1"
    import os
    key = os.environ["GEMINI_API_KEY"]
    img = base64.b64encode(open(src, "rb").read()).decode()
    prompt = (f"Redraw the scene in the reference image as a brand-new, higher-quality illustration. Keep the same idea, "
              f"subjects and props, but improve anatomy, faces and materials. Scene: {note}. Style: {STYLE}")
    body = {
        "contents": [{"parts": [{"inlineData": {"mimeType": "image/png", "data": img}}, {"text": prompt}]}],
        "generationConfig": {"responseModalities": ["IMAGE"], "imageConfig": {"aspectRatio": aspect, "imageSize": "2K"}},
    }
    url = f"https://generativelanguage.googleapis.com/v1beta/models/{MODEL}:generateContent?key={key}"
    for attempt in range(4):
        try:
            req = urllib.request.Request(url, json.dumps(body).encode(), {"Content-Type": "application/json"})
            data = json.load(urllib.request.urlopen(req, timeout=300))
            for part in data["candidates"][0]["content"]["parts"]:
                if "inlineData" in part:
                    open(out, "wb").write(base64.b64decode(part["inlineData"]["data"]))
                    print("wrote", out); return
            raise RuntimeError("no image in response: " + json.dumps(data)[:300])
        except (urllib.error.HTTPError, RuntimeError, KeyError) as e:
            msg = e.read().decode()[:300] if isinstance(e, urllib.error.HTTPError) else str(e)[:300]
            print(f"attempt {attempt + 1} failed: {msg}", file=sys.stderr); time.sleep(8 * (attempt + 1))
    sys.exit(1)

if __name__ == "__main__":
    main()
