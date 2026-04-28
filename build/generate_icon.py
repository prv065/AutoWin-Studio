import argparse
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont


def main() -> None:
    parser = argparse.ArgumentParser()
    parser.add_argument("--out", default="build/icon.ico")
    args = parser.parse_args()
    out = Path(args.out)
    out.parent.mkdir(parents=True, exist_ok=True)
    images = [draw_icon(size) for size in (16, 24, 32, 48, 64, 128, 256)]
    images[-1].save(out, sizes=[(image.width, image.height) for image in images], append_images=images[:-1])


def draw_icon(size: int) -> Image.Image:
    scale = size / 256
    img = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    draw = ImageDraw.Draw(img)

    def xy(values):
        return tuple(int(v * scale) for v in values)

    draw.rounded_rectangle(xy((18, 18, 238, 238)), radius=int(54 * scale), fill=(17, 32, 42, 255))
    draw.rounded_rectangle(xy((34, 34, 222, 222)), radius=int(42 * scale), outline=(38, 198, 181, 255), width=max(2, int(8 * scale)))
    draw.polygon([xy((58, 166)), xy((104, 70)), xy((150, 166))], fill=(232, 246, 243, 255))
    draw.rectangle(xy((80, 128, 128, 148)), fill=(17, 32, 42, 255))
    draw.rounded_rectangle(xy((152, 74, 196, 166)), radius=int(16 * scale), outline=(232, 246, 243, 255), width=max(2, int(12 * scale)))
    draw.line([xy((56, 190)), xy((200, 190))], fill=(198, 77, 46, 255), width=max(2, int(12 * scale)))
    draw.ellipse(xy((184, 178, 212, 206)), fill=(38, 198, 181, 255))
    return img


if __name__ == "__main__":
    main()
