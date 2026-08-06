import os
import sys

# Try to import Pillow. If not found, try to install it.
try:
    from PIL import Image, ImageDraw
except ImportError:
    print("Pillow not found. Installing Pillow package...")
    import subprocess
    subprocess.check_call([sys.executable, "-m", "pip", "install", "Pillow"])
    from PIL import Image, ImageDraw

# Define static/icons path relative to this script
static_dir = os.path.dirname(os.path.abspath(__file__))
icons_dir = os.path.join(static_dir, 'icons')
os.makedirs(icons_dir, exist_ok=True)

def create_icon(size):
    # Create dark background matching Windows 11 fluent theme (--bg-app: #0c0f16)
    img = Image.new("RGBA", (size, size), (12, 15, 22, 255))
    draw = ImageDraw.Draw(img)
    
    padding = size * 0.08
    
    # Draw outer container boundary glow / card back style shadow
    draw.rounded_rectangle(
        [padding, padding, size - padding, size - padding],
        radius=size * 0.1,
        fill=(19, 23, 34, 255),
        outline=(255, 255, 255, 10),
        width=1
    )
    
    center_x = size / 2
    center_y = size / 2
    w = size * 0.32
    h = size * 0.44
    
    # Card colors
    colors = [
        (0, 90, 158, 255),   # accent dark (#005a9e)
        (0, 120, 212, 255),  # accent (#0078d4)
        (0, 183, 195, 255)   # accent light/cyan (#00b7c3)
    ]
    
    # 1. Back-Left Card (Accent Dark)
    card1_x = center_x - w * 0.55
    card1_y = center_y - h * 0.35
    draw.rounded_rectangle(
        [card1_x, card1_y, card1_x + w, card1_y + h],
        radius=size * 0.04,
        fill=colors[0],
        outline=(255, 255, 255, 30),
        width=max(1, int(size * 0.005))
    )
    
    # 2. Back-Right Card (Accent Light/Cyan)
    card2_x = center_x - w * 0.15
    card2_y = center_y - h * 0.55
    draw.rounded_rectangle(
        [card2_x, card2_y, card2_x + w, card2_y + h],
        radius=size * 0.04,
        fill=colors[2],
        outline=(255, 255, 255, 30),
        width=max(1, int(size * 0.005))
    )
    
    # 3. Front-Center Card (Accent Blue)
    card3_x = center_x - w * 0.35
    card3_y = center_y - h * 0.45
    draw.rounded_rectangle(
        [card3_x, card3_y, card3_x + w, card3_y + h],
        radius=size * 0.05,
        fill=colors[1],
        outline=(255, 255, 255, 120),
        width=max(2, int(size * 0.015))
    )
    
    # Stylize Front-Center Card (Add stripes and logo)
    card_draw = ImageDraw.Draw(img)
    # White horizontal text-line placeholder on front card
    stripe_w = w * 0.6
    stripe_h = h * 0.08
    stripe_x = card3_x + (w - stripe_w)/2
    stripe_y = card3_y + h * 0.7
    card_draw.rounded_rectangle(
        [stripe_x, stripe_y, stripe_x + stripe_w, stripe_y + stripe_h],
        radius=stripe_h/2,
        fill=(255, 255, 255, 200)
    )
    
    # Accent shine / white diagonal star on front card
    star_center_x = card3_x + w * 0.5
    star_center_y = card3_y + h * 0.35
    r_star = size * 0.06
    # Vertical line of star
    card_draw.line(
        [(star_center_x, star_center_y - r_star), (star_center_x, star_center_y + r_star)],
        fill=(255, 255, 255, 255),
        width=max(2, int(size * 0.015))
    )
    # Horizontal line of star
    card_draw.line(
        [(star_center_x - r_star, star_center_y), (star_center_x + r_star, star_center_y)],
        fill=(255, 255, 255, 255),
        width=max(2, int(size * 0.015))
    )
    
    # Diagonal lines of star (shorter)
    r_diag = r_star * 0.6
    card_draw.line(
        [(star_center_x - r_diag, star_center_y - r_diag), (star_center_x + r_diag, star_center_y + r_diag)],
        fill=(255, 255, 255, 220),
        width=max(1, int(size * 0.01))
    )
    card_draw.line(
        [(star_center_x - r_diag, star_center_y + r_diag), (star_center_x + r_diag, star_center_y - r_diag)],
        fill=(255, 255, 255, 220),
        width=max(1, int(size * 0.01))
    )

    out_path = os.path.join(icons_dir, f'icon-{size}.png')
    img.save(out_path, "PNG")
    print(f"Generated icon successfully: {out_path}")

if __name__ == '__main__':
    create_icon(192)
    create_icon(512)
