# DeryBall

DeryBall é um jogo web de cobranças de grandes penalidades. O utilizador escolhe a sua equipa e o adversário, tenta marcar remates e defende as cobranças do computador.

O projecto é open source e utiliza uma interface adaptada a computador e dispositivos móveis.

## Descrição do projecto

Uma partida alterna entre a vez de rematar e a vez de defender. Cada equipa dispõe de cinco cobranças durante a fase normal. Se houver empate no final das cinco cobranças, a partida continua em **morte súbita** até surgir uma diferença no resultado.

As equipas são apresentadas por nomes, abreviaturas e cores. São disponibilizadas 14 equipas na seleção, incluindo o Black Bulls, Costa do Sol, Ferroviário de Maputo e UD Songo.

### Remates

Ao rematar, arraste a bola para a posição pretendida dentro da baliza. A baliza encontra-se organizada numa grelha de três linhas por três colunas:

- três colunas: esquerda, centro e direita;
- três linhas: superior, intermédia e inferior.

O arrasto determina o destino e a potência do remate. Uma jogada deve ser arrastada a uma distância suficiente para ser considerada um remate. Também existe um botão `REMATAR`, que efectua uma cobrança normal em direção ao centro.

### Defesas

Na vez do computador rematar, arraste as luvas para a zona onde pretende defender. O jogo utiliza a mesma grelha 3 × 3 da baliza:

- na linha superior, a defesa precisa acertar a coluna e a altura;
- nas linhas intermédia e inferior, basta acertar a coluna;
- o mesmo comportamento é aplicado à coluna central.

Se a bola entrar fora da baliza, o resultado pode ser `POR CIMA`, `BOLA AO LADO` ou `POSTE`, conforme a posição escolhida.

### Partida e resultado

O marcador, a ronda e o histórico das cobranças são apresentados durante o jogo. Depois de cinco cobranças por equipa, empate no placar ativa a morte súbita. O vencedor é anunciado no ecrã final.

O projecto inclui efeitos sonoros e música ambiente, com um botão para ativar ou desativar o som.

## Tecnologias utilizadas

O projecto funciona no navegador com tecnologias web estáticas:

- **HTML5**: estrutura da aplicação em `index.html`;
- **CSS**: apresentação visual, animações e adaptação a dispositivos móveis em `style.css`;
- **JavaScript**: seleção de equipas, controlo dos arrastos, pontuação, turnos, animações e áudio em `script.js`;
- **Web App Manifest**: identificação e apresentação como aplicação através de `site.webmanifest`;
- **Service Worker**: cache do ficheiro principal e dos recursos utilizados pela aplicação em `service-worker.js`;
- **Audio Web API**: efeitos sonoros gerados pela aplicação;
- **Elementos `<audio>`**: música ambiental e música de resultado em `assets/audio/`.

Não existem dependências externas, gestores de pacotes, frameworks ou processo de compilação configurados no repositório.

### Estrutura do projecto

```text
.
├── index.html
├── style.css
├── script.js
├── site.webmanifest
├── service-worker.js
├── LICENSE
├── assets/
│   └── audio/
│       ├── menu.mp3
│       └── resultado.mp3
├── apple-touch-icon.png
├── favicon.ico
├── favicon.svg
├── favicon-96x96.png
├── web-app-manifest-192x192.png
└── web-app-manifest-512x512.png
```

## Como jogar

### Iniciar uma partida

1. Abra o DeryBall.
2. Escolha a sua equipa no campo `A TUA EQUIPA`.
3. Escolha o adversário no campo `ADVERSÁRIO`.
4. Prima `COMEÇAR JOGO`.
5. Não é possível iniciar uma partida com as duas equipas iguais.

### Rematar

Na vez `A TUA VEZ`:

- em computador, arraste a bola com o rato para a posição pretendida;
- em dispositivo móvel, toque e arraste a bola com o dedo;
- leve a bola em direção à área da baliza correspondente à zona pretendida;
- solte após um arrasto suficiente.

Também é possível premir o botão `REMATAR` para efectuar um remate normal ao centro.

### Defender

Quando aparecer `COMPUTADOR`:

- arraste as luvas até à zona onde pretende defender;
- em computador, utilize o rato;
- em dispositivo móvel, utilize o toque;
- prima `DEFENDER` ou solte a defesa arrastada, conforme o dispositivo e o fluxo do controlo.

### Acompanhar o jogo

O painel superior apresenta o marcador e a ronda. Os pontos abaixo da área de jogo indicam as cobranças já realizadas e o resultado de cada uma. Depois da etapa normal, empate no marcador inicia a morte súbita.

O ecrã final apresenta o resultado da partida e permite iniciar novamente.

## Executar localmente

O jogo não requer instalação de dependências nem compilação.

### Abrir o ficheiro directamente

Pode abrir `index.html` directamente num navegador. Esta forma permite utilizar a maior parte do jogo, mas o navegador pode restringir algumas funcionalidades PWA, como o Service Worker.

### Utilizar um servidor HTTP local

Para obter o comportamento completo, incluindo PWA e cache offline, execute um servidor HTTP na raiz do projecto.

Com Python instalado:

```bash
cd /caminho/para/DeryBall
python -m http.server 8000
```

Depois abra `http://localhost:8000/` no navegador.

O Service Worker só é registado em contextos seguros: `localhost` ou HTTPS.

### Instalar como aplicação

Quando suportado pelo navegador, o botão `Instalar aplicação` aparece no ecrã inicial.

- Em navegadores Android compatíveis com Chrome, procure `Instalar aplicação` ou `Adicionar ao ecrã principal` no menu do navegador.
- Num iPhone ou iPad, o Safari mostra `Adicionar ao ecrã principal`; abra o menu `Partilhar` e seleccione essa opção.
- A disponibilidade depende do navegador, da plataforma e das condições PWA.

## Como contribuir

As contribuições são bem-vindas.

1. Faça fork do repositório.
2. Clone o seu fork para o computador:

   ```bash
   git clone https://github.com/aderitoandala/DeryBall.git
   cd DeryBall
   ```

3. Crie uma branch para a alteração:

   ```bash
   git switch -c nome-da-alteracao
   ```

4. Implemente a alteração nos ficheiros HTML, CSS ou JavaScript existentes.
5. Teste o funcionamento:
   - no computador;
   - num dispositivo móvel ou através das ferramentas responsivas do navegador;
   - em uma partida normal;
   - em empate e morte súbita;
   - no remate e na defesa;
   - nos resultados de golo, defesa, poste e bola fora.
6. Faça commit das alterações:

   ```bash
   git add README.md
   git commit -m "Descreve claramente a alteração"
   ```

7. Envie a branch para o seu fork:

   ```bash
   git push origin nome-da-alteracao
   ```

8. Abra um Pull Request com uma descrição clara do problema resolvido e da forma como foi testado.

Mantenha o código simples e legível, respeite a organização existente e evite novas dependências sem uma necessidade clara. Alterações visuais devem preservar a adaptação para ecrãs pequenos.

## Licença

O projecto está licenciado nos termos da [Licença MIT](LICENSE).
