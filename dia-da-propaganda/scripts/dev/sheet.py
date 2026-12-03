import sys, glob
from PIL import Image
fs = sorted(glob.glob(sys.argv[1] + '/f*.jpg')); ims = [Image.open(f) for f in fs]
w, h = ims[0].size; cols = int(sys.argv[3]) if len(sys.argv) > 3 else len(ims); rows = (len(ims) + cols - 1) // cols
W = Image.new('RGB', (w * cols + 10 * (cols - 1), h * rows + 10 * (rows - 1)), (60, 60, 60))
for i, im in enumerate(ims): W.paste(im, ((i % cols) * (w + 10), (i // cols) * (h + 10)))
W.save(sys.argv[2])
