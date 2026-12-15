CHT={'G':[55,59,62],'D':[57,62,66],'Em':[55,59,64],'C':[55,60,64]}
SCALE=[0,2,4,5,7,9,11]
sections=[('intro',['G','D','Em','C']),('verso',['G','D','Em','C','G','D','C','D']),
 ('pre',['C','D','G','Em','C','D']),('refrao',['G','D','Em','C','G','D','C','D']),
 ('inter',['G','D','Em','C']),('verso',['G','D','Em','C','G','D','C','D']),
 ('pre',['C','D','G','Em','C','D']),('refrao',['G','D','Em','C','G','D','C','D']),
 ('refrao',['G','D','Em','C','G','D','C','G']),('outro',['C','D','G','Em','C','D','G','G'])]
chords=[c for _,cs in sections for c in cs]
V1=["Bom dia, Ju, flor do meu dia","Você é sol, você é alegria","Linda demais, maravilhosa","Coordenadora poderosa"]
P1=["Eu sei que o relógio tá correndo","Sei que você tá me esperando","Mas respira fundo, Ju, que eu tô chegando"]
R1=["Calma, Ju, paciência, Ju","O planejamento chega hoje de manhã","Calma, Ju, paciência, Ju","Melhor coordenadora do mundo, ai, ai, ai"]
V2=["Organizada, inteligente","Cuida da gente com o coração","Com esse sorriso no rosto","Não tem estresse, não tem tensão"]
P2=["A jornada tá toda planejada","Cada detalhe no seu lugar","Toma um cafezinho, Ju, que já vai chegar"]
R2=["Calma, Ju, paciência, Ju","Linda, maravilhosa, a rainha da manhã","Calma, Ju, paciência, Ju","Já, já tá na sua mão, pode confiar"]
plan=[(4,V1,'v'),(12,P1,'p'),(18,R1,'r'),(30,V2,'v'),(38,P2,'p'),(44,R1,'r'),(52,R2,'r')]
SPOKEN=(60,"Ju, você é linda, maravilhosa, a melhor coordenadora do mundo. O planejamento de jornada chega hoje de manhã. Prometido!")

contours={'v':(50,55,47),'p':(52,57,54),'r':(55,62,55)}
