"""Validação obrigatória (item 12 do briefing). Uso: python3 tools/valida.py
- narração de cada cena == texto do briefing (palavra por palavra)
- 13 colaboradores, nomes, horários, dias e sábados
- carga semanal = 42h (com a pausa de 15 min aos sábados)
- nenhuma menção a "equipe A/B"
"""
import json
import re
import sys

R = json.load(open("data/roteiro.json"))

BRIEFING = {
    "abertura": "Alô, time Cápua! Capi passando por aqui para contar uma novidade. A partir do dia 16 de dezembro, teremos uma nova jornada de trabalho: a escala 5 por 2, com 42 horas semanais, cinco dias de trabalho e dois dias de descanso. Bora conferir como ficou o horário de cada um?",
    "thierry": "Começando pelo nosso time de vendas! Thierry, você fica responsável pela abertura, de segunda a sexta, das oito da manhã ao meio-dia e das treze horas às dezessete e vinte e quatro. Suas folgas serão aos sábados e domingos.",
    "taina": "Tainá, seu horário será de segunda a sexta, das nove da manhã às treze horas e das quatorze horas às dezoito e vinte e quatro, com folgas aos sábados e domingos.",
    "diego": "Diego, o fechamento fica com você! De segunda a sexta, das nove e trinta e seis às quatorze horas e das quinze às dezenove horas. Suas folgas também serão aos sábados e domingos.",
    "jorge": "Jorge, seu horário será de terça a sexta, das oito da manhã ao meio-dia e das treze às dezoito horas. Aos sábados, das sete e quarenta e cinco às quatorze horas. Seus dias de descanso serão domingo e segunda-feira.",
    "vinicius": "Vinicius, você vai trabalhar de terça a sexta, das nove da manhã às treze horas e das quatorze às dezenove horas. Aos sábados, das sete e quarenta e cinco às quatorze horas, com folgas aos domingos e às segundas-feiras.",
    "adrielly": "Agora, vamos ao nosso time administrativo! Adrielly, seu horário será de segunda a sexta, das oito da manhã às treze horas e das quatorze horas às dezessete e vinte e quatro, com folgas aos sábados e domingos.",
    "thaylane": "Thaylane, você vai trabalhar de segunda a sexta, das oito da manhã ao meio-dia e das treze horas às dezessete e vinte e quatro. Sábado e domingo são seus dias de descanso!",
    "andressa": "Andressa, seu horário será de segunda a sexta, das nove e trinta e seis às quatorze horas e das quinze às dezenove horas, com folgas aos sábados e domingos.",
    "isabela": "Isabela, você vai trabalhar de terça a sexta, das oito da manhã ao meio-dia e das treze às dezoito horas. Aos sábados, das sete e quarenta e cinco às quatorze horas. Suas folgas serão aos domingos e às segundas-feiras.",
    "bruna": "Bruna, seu horário será de terça a sexta, das nove da manhã às treze horas e das quatorze às dezenove horas. Aos sábados, das sete e quarenta e cinco às quatorze horas, com folgas aos domingos e às segundas-feiras.",
    "graciara": "Graciara, lá do nosso financeiro, seu horário será de segunda a sexta, das nove da manhã às treze horas e das quatorze horas às dezoito e vinte e quatro. Suas folgas serão aos sábados e domingos.",
    "iago": "Iago, responsável pela supervisão das nossas motos, você vai trabalhar de segunda a sexta, das oito da manhã ao meio-dia e das treze horas às dezessete e vinte e quatro, com folgas aos sábados e domingos.",
    "claudia": "Claudia, seu horário será de segunda a sexta, das nove da manhã às treze horas e das quatorze horas às dezoito e vinte e quatro. Sábado e domingo serão seus dias de descanso!",
    "sabados": "Ah, Jorge, Vinicius, Isabela e Bruna, atenção a um detalhe importante! Aos sábados, vocês terão uma pausa de quinze minutos, em horários alternados, para mantermos o atendimento funcionando normalmente.",
    "encerramento": "Gostaram da novidade? Com essa nova jornada, vocês terão mais tempo para descansar, aproveitar a família e cuidar de vocês mesmos. Que essa mudança seja o início de uma etapa ainda melhor para todos nós. Conto com vocês, time Cápua! Um abraço do Capi!",
}

# Dados de tela do briefing: nome → (função, dias trabalhados SEG..DOM, entrada, intervalo, saída, sábado, folgas)
SEG_SEX = [1, 1, 1, 1, 1, 0, 0]
TER_SAB = [0, 1, 1, 1, 1, 1, 0]
TELA = {
    "THIERRY": ("Vendas — Abertura", SEG_SEX, "08h", ["12h", "13h"], "17h24", None),
    "TAINÁ": ("Vendas — Intermediário", SEG_SEX, "09h", ["13h", "14h"], "18h24", None),
    "DIEGO": ("Vendas — Fechamento", SEG_SEX, "09h36", ["14h", "15h"], "19h", None),
    "JORGE": ("Vendas — Abertura", TER_SAB, "08h", ["12h", "13h"], "18h", ["07h45", "14h"]),
    "VINICIUS": ("Vendas — Fechamento", TER_SAB, "09h", ["13h", "14h"], "19h", ["07h45", "14h"]),
    "ADRIELLY": ("Administrativo — Abertura", SEG_SEX, "08h", ["13h", "14h"], "17h24", None),
    "THAYLANE": ("Administrativo — Abertura", SEG_SEX, "08h", ["12h", "13h"], "17h24", None),
    "ANDRESSA": ("Administrativo — Fechamento", SEG_SEX, "09h36", ["14h", "15h"], "19h", None),
    "ISABELA": ("Administrativo — Abertura", TER_SAB, "08h", ["12h", "13h"], "18h", ["07h45", "14h"]),
    "BRUNA": ("Administrativo — Fechamento", TER_SAB, "09h", ["13h", "14h"], "19h", ["07h45", "14h"]),
    "GRACIARA": ("Financeiro", SEG_SEX, "09h", ["13h", "14h"], "18h24", None),
    "IAGO": ("Supervisão das motos", SEG_SEX, "08h", ["12h", "13h"], "17h24", None),
    "CLAUDIA": ("Serviços gerais", SEG_SEX, "09h", ["13h", "14h"], "18h24", None),
}

erros = []


def minutos(h):
    m = re.fullmatch(r"(\d\d)h(\d\d)?", h)
    return int(m.group(1)) * 60 + int(m.group(2) or 0)


ids = [c["id"] for c in R["cenas"]]
if ids != list(BRIEFING):
    erros.append(f"ordem/ids das cenas: {ids}")
for c in R["cenas"]:
    texto = " ".join(t["texto"] for t in c["trechos"])
    if texto != BRIEFING.get(c["id"]):
        erros.append(f"narração diferente do briefing na cena {c['id']}:\n  {texto}\n  {BRIEFING.get(c['id'])}")
    if re.search(r"equipe\s+[AB]\b|time\s+[AB]\b", json.dumps(c, ensure_ascii=False), re.I):
        erros.append(f"menção a equipe A/B em {c['id']}")

cols = [c for c in R["cenas"] if c["tipo"] == "colaborador"]
if len(cols) != 13:
    erros.append(f"{len(cols)} colaboradores (esperado 13)")
for c in cols:
    ref = TELA.get(c["nome"])
    if not ref:
        erros.append(f"nome inesperado: {c['nome']}")
        continue
    got = (c["funcao"], c["dias"], c["entrada"], c["intervalo"], c["saida"], c["sabado"])
    if got != ref:
        erros.append(f"{c['nome']}: dados de tela {got} ≠ briefing {ref}")
    uteis = sum(c["dias"][:5])
    dia = (minutos(c["intervalo"][0]) - minutos(c["entrada"])) + (minutos(c["saida"]) - minutos(c["intervalo"][1]))
    sab = (minutos(c["sabado"][1]) - minutos(c["sabado"][0]) - 15) if c["sabado"] else 0
    total = uteis * dia + sab
    status = "ok" if total == 42 * 60 else "DIVERGENTE"
    print(f"{c['nome']:9s} {c['funcao']:28s} {uteis} dias x {dia/60:.2f}h" + (f" + sábado {sab/60:.2f}h" if sab else "") + f" = {total/60:.2f}h  {status}")
    if total != 42 * 60:
        erros.append(f"{c['nome']}: {total/60:.2f}h semanais")
    if bool(c["sabado"]) != bool(c["dias"][5]):
        erros.append(f"{c['nome']}: sábado inconsistente")

if R["inicio_jornada"] != "16/12/2026":
    erros.append("data de início")
if erros:
    print("\nERROS:\n- " + "\n- ".join(erros))
    sys.exit(1)
print("\nValidação OK: 13 colaboradores, narração idêntica ao briefing, 42h semanais, sem menção a equipes A/B.")
