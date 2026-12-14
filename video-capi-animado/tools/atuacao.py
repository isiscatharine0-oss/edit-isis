"""Gera data/atuacao.json (direção de atuação do Capi em cada cena), sincronizada com as palavras da fala.

Cada cena recebe gestos diferentes (olhar, cabeça, sobrancelhas, toques/acenos do braço), escolhidos pelo
que está sendo dito: olha para a câmera ao dizer o nome, olha e gesticula para o painel nos horários,
comemora no fim.
"""
import json
import re

R = json.load(open("data/roteiro.json"))["cenas"]
LEAD = 0.5


def limpa(w):
    return re.sub(r"[^a-záéíóúâêôãõçà0-9-]", "", w.lower())


def fala(cid):
    return json.load(open(f"data/fala-{cid}.json"))


def W(F, palavra, n=0, depois=0.0):
    ws = [p for p in F["palavras"] if limpa(p["w"]) == limpa(palavra) and p["s"] >= depois]
    return ws[min(n, len(ws) - 1)]["s"] if ws else None


def cauda(c):
    if c["id"] == "c19":
        return 2.6
    return 1.6 if "painel" in c else 1.1


ATU = {}
for idx, c in enumerate(R):
    cid = c["id"]
    F = fala(cid)
    D = F["duracao"]
    t0, t1 = -LEAD, D + cauda(c)
    fim = F["palavras"][-1]["e"]

    if cid == "c01":
        corte = W(F, "A", 0, 5.0) - 0.25
        ATU[cid] = {"planos": {
            "a": {"img": "img00", "t0": t0 - 0.1, "t1": corte, "aceno": [[t0, 2.0]],
                  "olhar": [[t0, 0, 0], [3.5, 0, 0], [3.75, 3, -3], [4.3, 3, -3], [4.6, 0, 0]],
                  "sobr": [[t0, 0], [0.0, 5], [1.3, 5], [1.7, 0], [W(F, "novidade") - 0.2, 0], [W(F, "novidade") + 0.1, 7], [W(F, "compartilhar.") + 0.3, 7], [corte, 0]],
                  "cabeca": [[t0, 0], [1.9, 0], [2.3, -3], [3.2, -3], [3.6, 0], [4.3, 2], [corte, 1]]},
            "b": {"img": "img01", "t0": corte, "t1": t1,
                  "olhar": [[corte, 0, 0], [W(F, "dezesseis") - 0.3, 0, 0], [W(F, "dezesseis"), 7, -1], [W(F, "teremos") - 0.2, 7, -1], [W(F, "teremos") + 0.1, 0, 0]],
                  "sobr": [[corte, 0], [W(F, "nova") - 0.3, 0], [W(F, "nova"), 6], [fim + 0.4, 6], [t1, 0]],
                  "cabeca": [[corte, 0], [W(F, "dezesseis") - 0.3, 0], [W(F, "dezesseis"), -3], [W(F, "teremos") - 0.2, -3], [W(F, "teremos") + 0.2, 1.5], [t1, 0]]},
        }}
        continue

    if cid in ("c02", "c16"):
        tc = W(F, "cinco") or W(F, "segunda")
        td = W(F, "dois") or W(F, "terça")
        pl = {"img": "img02", "t0": t0, "t1": t1,
              "olhar": [[t0, 0, 0], [tc - 0.3, 0, 0], [tc, 7, -3], [td + 1.0, 7, -3], [td + 1.3, 0, 0]],
              "sobr": [[t0, 0], [tc - 0.2, 0], [tc + 0.1, 6], [tc + 1.2, 2], [fim - 1.5, 2], [fim - 1.2, 7], [t1, 0]],
              "cabeca": [[t0, 0], [tc - 0.2, 0], [tc + 0.2, -3], [td + 1.0, -3], [td + 1.4, 1.5], [t1, 0]],
              "aceno": [[tc - 0.1, tc + 0.9]] if cid == "c02" else [],
              "toques": [tc, td] if cid == "c16" else [td],
              "toque_amp": 6}
        if cid == "c02":
            pl["aceno"] = [[tc - 0.1, tc + 0.8]]
        ATU[cid] = {"planos": {"a": pl}}
        continue

    if "painel" in c:
        painel_esq = c["img"] == "03"
        dx = -7 if painel_esq else 7
        rot = 3 if painel_esq else -3
        nome = c["painel"]["nome"].capitalize()
        tn = None
        for p in F["palavras"]:
            if limpa(p["w"]).startswith(limpa(nome)[:4]):
                tn = p["s"]
                break
        das = [p["s"] for p in F["palavras"] if limpa(p["w"]) == "das"]
        aos = W(F, "Aos")
        v = idx % 3
        olhar = [[t0, 0, 0], [tn + 0.5, 0, 0], [tn + 0.75, dx, -1]]
        cab = [[t0, 0], [tn - 0.2, 1.5 * (-1 if v == 1 else 1)], [tn + 0.5, 0], [tn + 0.8, rot]]
        for i, d in enumerate(das):
            olhar += [[d, dx, -1 + (i % 2) * 2]]
        olhar += [[fim - 0.2, dx, 0], [fim + 0.15, 0, 0]]
        cab += [[fim - 0.2, rot * (0.7 if v else 1)], [fim + 0.3, -rot * 0.3], [t1, 0]]
        sobr = [[t0, 0], [tn - 0.25, 0], [tn, 6], [tn + 0.7, 1]]
        if aos:
            sobr += [[aos - 0.2, 1], [aos + 0.1, 7], [aos + 0.9, 1]]
        sobr += [[fim - 0.1, 1], [fim + 0.3, 6], [t1, 2]]
        toques = das[:]
        if aos:
            toques.append(aos + 0.1)
        if v == 2:
            toques = toques[::2]
        ATU[cid] = {"planos": {"a": {"img": "img" + c["img"], "t0": t0, "t1": t1, "olhar": olhar, "cabeca": cab, "sobr": sobr,
                                     "toques": toques, "toque_amp": (-6 if painel_esq else 6) * (1 + 0.25 * v)}}}
        continue

    if cid == "c17":
        ta = W(F, "atenção,")
        tq = W(F, "quinze")
        ATU[cid] = {"planos": {"a": {"img": "img05", "t0": t0, "t1": t1,
                                     "olhar": [[t0, 0, 0], [tq - 0.4, 0, 0], [tq - 0.1, 7, -4], [tq + 1.6, 7, -4], [tq + 1.9, 0, 0]],
                                     "sobr": [[t0, 0], [ta - 0.2, 0], [ta + 0.1, 8], [ta + 1.2, 8], [ta + 1.6, 2], [fim, 2], [fim + 0.4, 5], [t1, 0]],
                                     "sobr_rot": [[t0, 0], [ta, 6], [ta + 1.4, 6], [ta + 1.8, 0]],
                                     "cabeca": [[t0, 0], [ta, 2], [tq - 0.2, 0], [tq, -3], [tq + 1.6, -3], [tq + 2.0, 1], [t1, 0]],
                                     "aceno": [[ta - 0.1, ta + 0.7]], "toques": [tq], "toque_amp": 5}}}
        continue

    if cid == "c18":
        ATU[cid] = {"planos": {"a": {"img": "img06", "t0": t0, "t1": t1,
                                     "olhar": [[t0, 0, 0], [W(F, "descansar,") - 0.2, 0, 0], [W(F, "descansar,"), -6, 1], [W(F, "família") + 0.6, -6, 1], [W(F, "viver"), 0, 0]],
                                     "sobr": [[t0, 2], [W(F, "olhar") - 0.2, 2], [W(F, "olhar"), 6], [W(F, "Queremos"), 2], [fim, 4], [t1, 2]],
                                     "cabeca": [[t0, 0], [W(F, "descansar,"), 3], [W(F, "família") + 0.6, 3], [W(F, "viver"), -1.5], [t1, 0]],
                                     "aceno": [[W(F, "Queremos") - 0.1, W(F, "Queremos") + 0.9]],
                                     "toques": [W(F, "descansar,"), W(F, "saúde,"), W(F, "família")], "toque_amp": 6}}}
        continue

    if cid == "c19":
        ta = W(F, "abraço")
        ATU[cid] = {"planos": {"a": {"img": "img07", "t0": t0, "t1": t1,
                                     "olhar": [[t0, 0, 0], [t1, 0, 0]],
                                     "sobr": [[t0, 2], [W(F, "sucesso.") - 0.3, 2], [W(F, "sucesso."), 6], [W(F, "Afinal,"), 2], [ta, 6], [t1, 3]],
                                     "cabeca": [[t0, 0], [W(F, "Afinal,"), 2], [W(F, "sonhos."), -2], [ta, 0], [t1, 0]],
                                     "aceno": [[ta - 0.2, fim + 1.4]],
                                     "piscadela": [fim + 1.6],
                                     "piscadas": [1.8, 5.2, 8.4]}}}
        continue

json.dump(ATU, open("data/atuacao.json", "w"), indent=1)
print(len(ATU), "cenas")
