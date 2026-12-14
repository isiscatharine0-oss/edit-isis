"""Rig 2.5D do Capi a partir das imagens 3D enviadas (sem redesenhar o personagem).

Cada imagem vira um conjunto de peças recortadas dos próprios pixels:
  base   — a imagem com cabeça e braço móveis removidos (fundo reconstruído por inpainting)
  cabeça — gira levemente em torno do pescoço; contém rosto com boca, olhos, pupilas e sobrancelhas animáveis
  braço  — gira em torno do ombro (aceno / apresentação)
  gola   — pixels da gola/camisa redesenhados por cima do pescoço

O rosto é animado assim:
  boca      — a abertura original é comprimida/expandida verticalmente a partir do lábio superior,
              conforme os fonemas (lip sync); o rosto por trás vem de inpainting da pele
  pálpebras — a pele (reconstruída) desce sobre o olho com uma linha de cílio fina
  pupilas   — deslocadas dentro do olho (direção do olhar)
  sobrancelhas — deslocadas / inclinadas
"""
import json
import math
import sys

import cv2
import numpy as np
from PIL import Image

ESC = 1080 / 941


def carrega(cfg):
    img = np.array(Image.open(cfg["img"]).convert("RGB")).astype(np.uint8)
    mask = np.array(Image.open(cfg["mask"]).convert("L")) > 110
    return img, mask


def poly_mask(shape, pts):
    m = np.zeros(shape[:2], np.uint8)
    cv2.fillPoly(m, [np.array(pts, np.int32)], 1)
    return m.astype(bool)


def inpaint(img, m, r=9):
    return cv2.inpaint(img, (m.astype(np.uint8) * 255), r, cv2.INPAINT_TELEA)


def maior_componente(m):
    n, lab, st, _ = cv2.connectedComponentsWithStats(m.astype(np.uint8))
    if n <= 1:
        return m
    k = 1 + int(np.argmax(st[1:, cv2.CC_STAT_AREA]))
    return lab == k


def preenche(m):
    cs, _ = cv2.findContours(m.astype(np.uint8), cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_NONE)
    out = np.zeros(m.shape, np.uint8)
    cv2.drawContours(out, cs, -1, 1, -1)
    return out.astype(bool)


class Rig:
    def __init__(self, cfg):
        self.cfg = cfg
        img, mask = carrega(cfg)
        self.img = img
        H, W = img.shape[:2]
        f = img.astype(np.int16)
        r, g, b = f[..., 0], f[..., 1], f[..., 2]
        vermelho = (r - g > 70) & (r > 120)

        # braço móvel
        self.braco = None
        if cfg.get("braco"):
            bc = cfg["braco"]
            m = poly_mask(img.shape, bc["poly"]) & mask
            if bc.get("sem_vermelho_x_menor"):
                m &= ~(vermelho & (np.arange(W)[None, :] < bc["sem_vermelho_x_menor"]))
            if bc.get("vermelho_e_cabeca_acima"):
                m &= ~(vermelho & (np.arange(H)[:, None] < bc["vermelho_e_cabeca_acima"]))
            self.braco = {"m": m, "pivo": bc["pivo"]}

        # cabeça
        cab = cfg["cabeca"]
        mc = poly_mask(img.shape, cab["poly"]) & mask
        if self.braco is not None:
            mc &= ~self.braco["m"]
        mc = maior_componente(mc)
        self.cab_fill = None
        if self.braco is not None:
            # parte da cabeça escondida atrás do braço: reconstruída com os pixels da própria cabeça
            perto = cv2.dilate(mc.astype(np.uint8), np.ones((31, 31), np.uint8)).astype(bool)
            oculto = self.braco["m"] & perto & poly_mask(img.shape, cab["poly"])
            casca = preenche(cv2.morphologyEx((mc | oculto).astype(np.uint8), cv2.MORPH_CLOSE, np.ones((15, 15), np.uint8)).astype(bool))
            oculto = casca & ~mc & poly_mask(img.shape, cab["poly"])
            src = img.copy()
            src[~mc] = 0
            self.cab_fill = cv2.inpaint(src, (oculto | ~mc & cv2.dilate(oculto.astype(np.uint8), np.ones((3, 3), np.uint8)).astype(bool)).astype(np.uint8) * 255, 6, cv2.INPAINT_TELEA)
            self.cab_oculto = oculto
            mc = mc | oculto
        self.cab_m = mc
        self.pivo = cab["pivo"]
        # gola por cima do pescoço
        self.gola_m = poly_mask(img.shape, cfg["gola"]) & mask & ~mc

        # ---- rosto ----
        face_m = np.zeros((H, W), bool)
        # boca
        x0, y0, x1, y1 = cfg["boca_box"]
        sub = img[y0:y1, x0:x1].astype(np.int16)
        br = sub.mean(axis=2)
        nao_pele = (br < 175) | ((sub[..., 0] - sub[..., 1]) > 45)
        bm = np.zeros((H, W), bool)
        bm[y0:y1, x0:x1] = preenche(maior_componente(nao_pele))
        bm = cv2.dilate(bm.astype(np.uint8), np.ones((3, 3), np.uint8)).astype(bool)
        self.boca_m = bm
        ys, xs = np.where(bm)
        self.boca_bb = (xs.min(), ys.min(), xs.max() + 1, ys.max() + 1)
        face_m |= cv2.dilate(bm.astype(np.uint8), np.ones((7, 7), np.uint8)).astype(bool)

        # olhos: elipses medidas na imagem (cx, cy, rx, ry)
        self.olhos = []
        yy, xx = np.mgrid[0:H, 0:W]
        for (cx, cy, rx, ry) in cfg["olhos"]:
            om = ((xx - cx) / (rx + 1.5)) ** 2 + ((yy - cy) / (ry + 1.5)) ** 2 <= 1
            interior = ((xx - cx) / (rx - 1.0)) ** 2 + ((yy - cy) / (ry - 1.0)) ** 2 <= 1
            escuro = img.astype(np.int16).mean(axis=2) < 140
            pm = maior_componente(escuro & interior)
            pm = preenche(cv2.morphologyEx(pm.astype(np.uint8), cv2.MORPH_CLOSE, np.ones((9, 9), np.uint8)).astype(bool))
            pm = cv2.dilate(pm.astype(np.uint8), np.ones((5, 5), np.uint8)).astype(bool) & interior
            self.olhos.append({"m": om, "int": interior, "pup": pm, "c": (cx, cy, rx, ry)})
            face_m |= cv2.dilate(om.astype(np.uint8), np.ones((5, 5), np.uint8)).astype(bool)

        # sobrancelhas
        self.sobr = []
        for (x0, y0, x1, y1) in cfg["sobr_box"]:
            sub = img[y0:y1, x0:x1].astype(np.int16).mean(axis=2)
            sm = np.zeros((H, W), bool)
            sm[y0:y1, x0:x1] = maior_componente(sub < 110)
            sm = cv2.dilate(sm.astype(np.uint8), np.ones((5, 5), np.uint8)).astype(bool)
            ys, xs = np.where(sm)
            self.sobr.append({"m": sm, "c": ((xs.min() + xs.max()) / 2, (ys.min() + ys.max()) / 2)})
            face_m |= cv2.dilate(sm.astype(np.uint8), np.ones((5, 5), np.uint8)).astype(bool)

        # pele limpa: preenchimento suave só com pixels de pele (convolução normalizada)
        fi = img.astype(np.float32)
        brilho = fi.mean(axis=2)
        sat = fi.max(axis=2) - fi.min(axis=2)
        pele_ok = (brilho > 170) & (sat < 40) & ~face_m
        pele_ok &= self.cab_m
        w = pele_ok.astype(np.float32)
        acc = np.zeros_like(fi)
        wacc = np.zeros((H, W), np.float32)
        for sg in (6, 14, 30):
            k = int(sg * 3) | 1
            num = cv2.GaussianBlur(fi * w[..., None], (k, k), sg)
            den = cv2.GaussianBlur(w, (k, k), sg)
            ok = (den > (0.05 if sg < 30 else 1e-6)) & (wacc == 0)
            acc[ok] = num[ok] / den[ok, None]
            wacc[ok] = 1
        pele = img.copy()
        zona = cv2.dilate(face_m.astype(np.uint8), np.ones((5, 5), np.uint8)).astype(bool)
        pele[zona] = np.clip(acc[zona], 0, 255).astype(np.uint8)
        self.pele = pele
        # olho sem pupila (esclera reconstruída com a mesma técnica, só com pixels claros do olho)
        self.esclera = img.copy()
        for o in self.olhos:
            ok = o["int"] & ~cv2.dilate(o["pup"].astype(np.uint8), np.ones((5, 5), np.uint8)).astype(bool) & (brilho > 150)
            w = ok.astype(np.float32)
            z = o["int"] & ~ok
            z |= o["int"] & (brilho < 170)
            z |= o["m"] & (brilho < 170) & cv2.dilate(o["pup"].astype(np.uint8), np.ones((11, 11), np.uint8)).astype(bool)
            feito = np.zeros((H, W), bool)
            for sg in (4, 9, 18, 36):
                k = int(sg * 3) | 1
                num = cv2.GaussianBlur(fi * w[..., None], (k, k), sg)
                den = cv2.GaussianBlur(w, (k, k), sg)
                sel = z & ~feito & (den > (0.08 if sg < 36 else 1e-6))
                self.esclera[sel] = np.clip(num[sel] / den[sel, None], 0, 255).astype(np.uint8)
                feito |= sel
        # cor da pele para tingir as pálpebras
        self.tom = np.median(fi[pele_ok], axis=0) / 255.0

        # base: remove cabeça e braço e reconstrói o fundo
        rem = mc.copy()
        if self.braco is not None:
            rem |= self.braco["m"]
        rem = cv2.dilate(rem.astype(np.uint8), np.ones((9, 9), np.uint8)).astype(bool) & ~self.gola_m
        base = cv2.inpaint(img, rem.astype(np.uint8) * 255, 15, cv2.INPAINT_TELEA)
        self.base = base

    # --------- rosto ---------
    def rosto(self, abre, larg, palp, olhar, sobr_dy, sobr_rot, palp_dir=0.0):
        """Devolve a imagem da cabeça com o rosto no estado pedido (na posição original)."""
        img = self.img.copy()
        if self.cab_fill is not None:
            img[self.cab_oculto] = self.cab_fill[self.cab_oculto]
        H, W = img.shape[:2]
        # sobrancelhas: apaga e recoloca deslocadas
        for s in self.sobr:
            m = s["m"]
            img[m] = self.pele[m]
        for i, s in enumerate(self.sobr):
            cx, cy = s["c"]
            rot = sobr_rot * (1 if i == 0 else -1)
            M = cv2.getRotationMatrix2D((cx, cy), rot, 1.0)
            M[1, 2] -= sobr_dy
            src = self.img
            warped = cv2.warpAffine(src, M, (W, H), flags=cv2.INTER_LINEAR)
            wm = cv2.warpAffine(s["m"].astype(np.float32), M, (W, H)) > 0.5
            # só os pixels escuros da sobrancelha
            dark = warped.astype(np.int16).mean(axis=2) < 140
            sel = wm & dark
            a = np.clip((140 - warped.astype(np.float32).mean(axis=2)) / 60, 0, 1)[..., None]
            img = np.where(sel[..., None], (warped * a + img * (1 - a)).astype(np.uint8), img)

        # olhos: pupilas (olhar) e pálpebras
        for io, o in enumerate(self.olhos):
            m, it, pm = o["m"], o["int"], o["pup"]
            palp_o = max(palp, palp_dir) if io == 1 else palp
            img[it] = self.esclera[it]
            dx, dy = olhar
            M = np.float32([[1, 0, dx], [0, 1, dy]])
            pw = cv2.warpAffine(self.img, M, (W, H))
            pmw = cv2.warpAffine(pm.astype(np.float32), M, (W, H)) > 0.5
            sel = pmw & it
            img[sel] = pw[sel]
            if palp_o > 0.02:
                palp = palp_o
                cx, cy, rx, ry = o["c"]
                yy = np.arange(H)[:, None]
                xx = np.arange(W)[None, :]
                topo, fundo = cy - ry, cy + ry
                encontro = cy + 0.3 * ry
                linha = topo + palp * (encontro - topo)
                curva = linha + 0.16 * ry * palp * (1 - np.clip(((xx - cx) / rx) ** 2, 0, 1))
                baixo = fundo - palp * (fundo - encontro) + 0.5
                coberto = m & ((yy < curva) | (yy > baixo))
                lid = (self.esclera.astype(np.float32) * self.tom[None, None, :] * 1.02)
                # leve sombreamento perto da borda da pálpebra
                dist = np.clip(np.minimum(np.abs(curva - yy), np.abs(yy - baixo)) / (0.5 * ry), 0, 1)
                lid = lid * (0.86 + 0.14 * dist[..., None])
                img[coberto] = np.clip(lid[coberto], 0, 255).astype(np.uint8)
                borda = it & (np.abs(yy - curva) < 1.8 + 0.6 * palp)
                img[borda] = (img[borda] * 0.2 + np.array([30, 26, 26]) * 0.8).astype(np.uint8)

        # boca: escala vertical a partir do lábio superior
        bx0, by0, bx1, by1 = self.boca_bb
        bm = self.boca_m
        img[bm] = self.pele[bm]
        cx = (bx0 + bx1) / 2
        M = np.float32([[larg, 0, cx - larg * cx], [0, abre, by0 - abre * by0]])
        bw = cv2.warpAffine(self.img, M, (W, H), flags=cv2.INTER_LINEAR)
        mw = cv2.warpAffine(bm.astype(np.float32), M, (W, H), flags=cv2.INTER_LINEAR)
        mw = cv2.GaussianBlur(mw, (3, 3), 0)[..., None]
        img = (bw * mw + img * (1 - mw)).astype(np.uint8)
        return img

    def quadro(self, st):
        """st: dict com abre, larg, palp, olhar(dx,dy), sobr_dy, sobr_rot, cab_rot, cab_dy, braco_rot."""
        H, W = self.img.shape[:2]
        face = self.rosto(st["abre"], st["larg"], st["palp"], st["olhar"], st["sobr_dy"], st["sobr_rot"], st.get("palp_dir", 0.0))
        out = self.base.copy().astype(np.float32)
        # cabeça
        px, py = self.pivo
        M = cv2.getRotationMatrix2D((px, py), st["cab_rot"], 1.0)
        M[1, 2] += st["cab_dy"]
        M[0, 2] += st.get("cab_dx", 0)
        cw = cv2.warpAffine(face, M, (W, H), flags=cv2.INTER_LINEAR)
        ca = cv2.warpAffine(self.cab_m.astype(np.float32), M, (W, H), flags=cv2.INTER_LINEAR)[..., None]
        out = cw * ca + out * (1 - ca)
        # gola por cima
        g = self.gola_m[..., None].astype(np.float32)
        out = self.img * g + out * (1 - g)
        # braço
        if self.braco is not None:
            bx, by = self.braco["pivo"]
            M = cv2.getRotationMatrix2D((bx, by), st["braco_rot"], 1.0)
            bw = cv2.warpAffine(self.img, M, (W, H), flags=cv2.INTER_LINEAR)
            ba = cv2.warpAffine(self.braco["m"].astype(np.float32), M, (W, H), flags=cv2.INTER_LINEAR)[..., None]
            out = bw * ba + out * (1 - ba)
        return np.clip(out, 0, 255).astype(np.uint8)


def debug(cfg, path):
    rig = Rig(cfg)
    v = rig.img.copy().astype(np.float32)
    def tinge(m, c):
        v[m] = v[m] * 0.45 + np.array(c) * 0.55
    tinge(rig.cab_m, (0, 120, 255))
    if rig.braco is not None:
        tinge(rig.braco["m"], (255, 200, 0))
    tinge(rig.gola_m, (0, 255, 0))
    tinge(rig.boca_m, (255, 0, 255))
    for o in rig.olhos:
        tinge(o["m"], (0, 255, 255))
        tinge(o["pup"], (255, 0, 0))
    for s in rig.sobr:
        tinge(s["m"], (255, 255, 0))
    Image.fromarray(v.astype(np.uint8)).save(path)
    Image.fromarray(rig.base).save(path.replace(".png", "-base.png"))
    return rig


if __name__ == "__main__":
    cfgs = json.load(open(sys.argv[1]))
    for k, c in cfgs.items():
        debug(c, f"{sys.argv[2]}/{k}-debug.png")
        print(k, "ok")
