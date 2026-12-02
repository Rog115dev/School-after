from PIL import Image
import collections

path = r"C:\outschool\mobile\assets\top-tips-media.png"
im = Image.open(path).convert("RGBA")
w, h = im.size
px = im.load()

seeds = [
    px[0, 0][:3],
    px[w - 1, 0][:3],
    px[0, h - 1][:3],
    px[w - 1, h - 1][:3],
    px[w // 2, 0][:3],
    px[w // 2, h - 1][:3],
    px[0, h // 2][:3],
    px[w - 1, h // 2][:3],
]


def near_seed(c, tol=26):
    r, g, b = c
    for sr, sg, sb in seeds:
        if abs(r - sr) <= tol and abs(g - sg) <= tol and abs(b - sb) <= tol:
            return True
    return False


def is_pastel_bg(c):
    r, g, b = c
    chroma = max(r, g, b) - min(r, g, b)
    # Keep white border, photo, and richer teal accent/glow
    if chroma > 42:
        return False
    # Keep near-white frame pixels
    if min(r, g, b) > 235:
        return False
    return near_seed(c, tol=28)


visited = [[False] * h for _ in range(w)]
q = collections.deque()
for x in range(w):
    for y in (0, h - 1):
        if is_pastel_bg(px[x, y][:3]):
            q.append((x, y))
            visited[x][y] = True
for y in range(h):
    for x in (0, w - 1):
        if not visited[x][y] and is_pastel_bg(px[x, y][:3]):
            q.append((x, y))
            visited[x][y] = True

dirs = ((1, 0), (-1, 0), (0, 1), (0, -1), (1, 1), (-1, -1), (1, -1), (-1, 1))
while q:
    x, y = q.popleft()
    r, g, b, _a = px[x, y]
    px[x, y] = (r, g, b, 0)
    for dx, dy in dirs:
        nx, ny = x + dx, y + dy
        if 0 <= nx < w and 0 <= ny < h and not visited[nx][ny]:
            if is_pastel_bg(px[nx, ny][:3]):
                visited[nx][ny] = True
                q.append((nx, ny))

im.save(path)
print("saved", Image.open(path).mode, "corners", [Image.open(path).getpixel(p)[3] for p in [(0, 0), (w - 1, 0)]])
