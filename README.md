# DeryBall

DeryBall é um jogo web de cobrança de grandes penalidades, no qual o jogador escolhe a sua equipa, enfrenta um adversário controlado pelo computador e disputa uma partida de futebol através de remates e defesas.

O projecto é open source, desenvolvido com tecnologias web e adaptado a computadores e dispositivos móveis.

## Jogar online

Jogue directamente no navegador, sem necessidade de instalação:

**[Jogar DeryBall](https://aderitoandala.github.io/DeryBall/)**

## Descrição do projecto

Uma partida alterna entre duas situações: o jogador remata e o computador defende; depois, o computador remata e o jogador tenta defender.

Cada equipa dispõe de cinco cobranças na fase normal. Se o resultado permanecer empatado após as cinco rondas, a partida continua em **morte súbita**, até que uma equipa consiga vantagem no marcador.

O jogo disponibiliza 14 equipas, identificadas por nomes, abreviaturas e cores, incluindo Black Bulls, Costa do Sol, Ferroviário de Maputo e UD Songo.

### Remates

O jogador executa os remates através de um sistema de arrasto (*drag and drop*), direccionando a bola para a posição pretendida dentro da baliza.

A área da baliza está organizada numa grelha de três linhas por três colunas:

- Colunas: esquerda, centro e direita.
- Linhas: superior, intermédia e inferior.

A direcção e a distância do arrasto determinam o destino e a potência do remate. É necessário efectuar um arrasto suficiente para que a jogada seja reconhecida como uma cobrança.

Também existe o botão `REMATAR`, que permite efectuar um remate normal em direcção ao centro.

### Defesas

Quando o computador executa uma cobrança, o jogador utiliza as luvas para seleccionar a zona onde pretende defender.

O sistema utiliza a mesma grelha 3 × 3 da baliza. A eficácia da defesa depende da correspondência entre a posição seleccionada e a trajectória da bola, de acordo com as regras implementadas no jogo.

### Partida e resultado

Durante a partida, o jogador pode acompanhar:

- O marcador das duas equipas.
- A ronda actual.
- O histórico das cobranças e os respectivos resultados.
- O estado de cada tentativa, incluindo golos, defesas e remates para fora.

Após a fase normal, um empate activa a morte súbita. No final, o jogo apresenta o resultado e identifica o vencedor.

O DeryBall inclui música ambiente e efeitos sonoros, com controlos para activar ou desactivar o som.

## Tecnologias utilizadas

O DeryBall utiliza tecnologias web estáticas, sem frameworks ou dependências externas.

| Tecnologia / Recurso | Utilização |
|---|---|
| HTML5 | Estrutura da aplicação (`index.html`). |
| CSS | Interface, animações e adaptação a diferentes ecrãs (`style.css`). |
| JavaScript | Lógica do jogo, controlos, pontuação, animações e áudio (`script.js`). |
| Web App Manifest | Configuração da aplicação instalável (`site.webmanifest`). |
| Service Worker | Gestão de cache e recursos disponíveis offline (`service-worker.js`). |
| Web Audio API | Geração e reprodução de efeitos sonoros. |
| HTML Audio | Reprodução de música ambiente e música de resultado. |

Não existe um processo de compilação, instalação de pacotes ou configuração de dependências para executar o projecto.

### Estrutura do projecto

```text
DeryBall/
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

### 1. Iniciar uma partida

1. Abra o DeryBall.
2. Seleccione a sua equipa no campo `A TUA EQUIPA`.
3. Seleccione o adversário no campo `ADVERSÁRIO`.
4. Prima `COMEÇAR JOGO` para iniciar a partida.

Não é permitido seleccionar a mesma equipa para os dois lados.

### 2. Rematar

Quando aparecer a indicação `A TUA VEZ`:

- **Computador:** utilize o rato para arrastar a bola até à zona pretendida da baliza.
- **Dispositivo móvel:** toque na bola e arraste-a com o dedo até à zona pretendida.
- Solte a bola depois de efectuar um arrasto suficiente para executar a cobrança.

Em alternativa, utilize o botão `REMATAR` para efectuar uma cobrança normal em direcção ao centro.

### 3. Defender

Quando chegar a vez do computador rematar:

- Arraste as luvas até à zona onde pretende defender.
- No computador, utilize o rato.
- No telemóvel, utilize o toque.

O botão `DEFENDER` também permite executar a acção de defesa, de acordo com o fluxo de controlo implementado no jogo.

### 4. Acompanhar o resultado

Durante a partida, acompanhe o marcador e a ronda no painel superior.

Os indicadores abaixo da área de jogo apresentam o histórico das cobranças realizadas e os respectivos resultados.

Após cinco cobranças por equipa, um empate activa a morte súbita. O jogo termina quando uma equipa obtém vantagem depois de ambas terem tido oportunidade de cobrar na ronda correspondente.

O ecrã final apresenta o resultado e permite iniciar uma nova partida.

## Executar localmente

O DeryBall não necessita de instalação de dependências nem de compilação.

### Abrir directamente no navegador

Pode abrir o ficheiro `index.html` directamente num navegador.

Esta opção permite utilizar as funcionalidades principais do jogo, mas algumas funcionalidades PWA, nomeadamente o Service Worker, podem não funcionar devido às restrições de segurança dos navegadores.

### Utilizar um servidor HTTP local

Para testar o comportamento completo da aplicação, incluindo o Service Worker e as funcionalidades PWA, recomenda-se utilizar um servidor HTTP local.

Com Python instalado, execute na raiz do projecto:

```bash
python -m http.server 8000
```

Depois, abra o seguinte endereço no navegador:

```text
http://localhost:8000/
```

O Service Worker requer um contexto seguro, como HTTPS ou localhost.

## Instalar como aplicação

O DeryBall inclui recursos PWA que permitem a sua instalação em dispositivos e navegadores compatíveis.

- **Android:** através do Chrome ou de outro navegador compatível, utilize a opção `Instalar aplicação` ou `Adicionar ao ecrã principal`.
- **iOS e iPadOS:** abra o DeryBall no Safari, seleccione `Partilhar` e depois `Adicionar ao ecrã principal`.
- **Computador:** quando suportado pelo navegador, utilize a opção de instalação disponibilizada na interface ou no menu do navegador.

A disponibilidade da instalação depende do navegador e do cumprimento dos requisitos PWA.

O funcionamento offline depende também dos recursos efectivamente armazenados em cache pelo Service Worker.

## Como contribuir

As contribuições são bem-vindas! Pode ajudar a melhorar o DeryBall através de correcções, melhorias visuais, optimização dos controlos ou novas funcionalidades.

### Processo de contribuição

**1. Faça fork do repositório**

Crie uma cópia do projecto na sua conta GitHub.

**2. Clone o seu fork**

```bash
git clone https://github.com/aderitoandala/DeryBall.git
cd DeryBall
```

**3. Crie uma branch**

Utilize uma branch específica para a alteração que pretende implementar:

```bash
git switch -c nome-da-alteracao
```

**4. Implemente as alterações**

Trabalhe nos ficheiros existentes, respeitando a organização e as tecnologias utilizadas no projecto.

**5. Teste as alterações**

Antes de submeter a contribuição, verifique o funcionamento:

- Em computadores e dispositivos móveis.
- Durante uma partida normal.
- Em situações de empate e morte súbita.
- Nos controlos de remate e defesa.
- Nos diferentes resultados das cobranças.
- Na reprodução de música e efeitos sonoros.
- No funcionamento offline, quando aplicável.

**6. Faça commit das alterações**

```bash
git add .
git commit -m "Descreve claramente a alteração"
```

**7. Envie a branch para o seu fork**

```bash
git push origin nome-da-alteracao
```

**8. Abra um Pull Request**

Submeta um Pull Request para o repositório original, descrevendo as alterações efectuadas, o problema resolvido e os testes realizados.

### Orientações para contribuir

- Mantenha o código simples, organizado e legível.
- Respeite a estrutura e as convenções existentes.
- Evite dependências externas desnecessárias.
- Preserve a compatibilidade com computadores e dispositivos móveis.
- Teste as funcionalidades existentes antes de submeter alterações.
- Apresente descrições claras nos commits e Pull Requests.

## Reportar problemas

Encontrou um erro ou tem uma sugestão para melhorar o DeryBall?

Pode abrir uma [Issue no GitHub](https://github.com/aderitoandala/DeryBall/issues), descrevendo o problema, os passos para o reproduzir e, se possível, incluindo capturas de ecrã.

## Licença

O DeryBall é distribuído sob os termos da **Licença MIT**.

Consulte o ficheiro [LICENSE](LICENSE) para conhecer as condições de utilização, modificação e distribuição do projecto.