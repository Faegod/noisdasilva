# Guia de personalização

Este guia mostra, passo a passo, como deixar o Nosso Universo com a sua história. Você só precisa editar arquivos de texto e colocar fotos, áudios e vídeos em pastas. Nada do código da cena 3D precisa ser tocado.

Dica: edite um pouco, rode `npm run dev` e veja o resultado antes de continuar. Se algo ficar com erro, o terminal mostra a linha do problema (quase sempre uma vírgula ou aspas faltando).

## 1. Onde fica cada coisa

| Arquivo | O que controla |
| --- | --- |
| `src/content/config.ts` | Título, subtítulo, data de início, botão, trilha sonora e volume |
| `src/content/memories.ts` | Os textos, fotos, áudios e vídeos de cada memória |
| `src/content/constellations.ts` | As 5 constelações: posição, cor, estrelas e linhas |
| `src/content/planets.ts` | Os 4 planetas (conteúdo e aparência) e a Lua |
| `src/content/secrets.ts` | Segredos escondidos (cometa, estrelas ocultas, anomalia) |
| `src/content/finalLetter.ts` | A carta final revelada na Lua |
| `src/content/types.ts` | Define os campos permitidos. Normalmente não precisa editar |
| `public/media/photos/` | Suas fotos |
| `public/media/audio/` | Suas músicas e narrações |
| `public/media/videos/` | Seus vídeos |

Regra de ouro: textos ficam entre aspas simples `'assim'`, itens de lista são separados por vírgula, e o último item também pode ter vírgula.

## 2. Datas, título e botão

Em `src/content/config.ts`:

```ts
title: 'Nosso Universo',
subtitle: 'Três anos de memórias espalhadas pelo infinito.',

startDate: '2023-12-01',          // formato AAAA-MM-DD, o contador usa esta data
timeZone: 'America/Sao_Paulo',    // fuso horário usado na contagem
startDateLabel: '01.12.2023',     // texto exibido na abertura (livre)

startButton: 'Começar nossa jornada',
```

- `startDate` precisa estar no formato AAAA-MM-DD, senão o contador não funciona.
- `startDateLabel` é só o que aparece escrito; você pode usar `'1 de dezembro de 2023'`.
- Para outro fuso, use o nome oficial, por exemplo `'Europe/Lisbon'`.

## 3. Fotos

1. Copie a foto para `public/media/photos/`.
2. Use nomes simples: minúsculas, sem espaços e sem acentos, com hífens. Bom: `primeiro-encontro.jpg`. Ruim: `Primeiro Encontro (1).JPG`.
3. Formato: JPEG ou WebP. Lado maior de até 2000 px e, idealmente, menos de 500 KB cada. Fotos enormes deixam o site lento, principalmente no celular.
4. No conteúdo, o caminho começa em `media/`, sem barra no início:

```ts
cover: { src: 'media/photos/primeiro-encontro.jpg', alt: 'Nós dois no café' },
gallery: [
  { src: 'media/photos/praca.jpg', alt: 'A praça ao entardecer', caption: 'Mais tarde, na praça' },
],
```

- `alt` descreve a foto para leitores de tela.
- `caption` é a legenda exibida sob a foto.
- Ambos são opcionais; só `src` é obrigatório.

## 4. Áudio e vídeo

Áudio (`public/media/audio/`):
- Use MP3 ou M4A (AAC). Ambos funcionam no iPhone. Evite OGG e FLAC.
- Normalize o volume (arquivos com volumes parecidos) para ninguém levar susto ao passar de uma faixa para outra.

```ts
audio: { src: 'media/audio/nossa-musica.mp3', title: 'Nossa música' },
```

Vídeo (`public/media/videos/`):
- Use MP4 com vídeo H.264 e áudio AAC. É o único formato garantido no iPhone.
- Prefira até 1080p e clipes curtos (idealmente menos de 1 minuto) para carregar rápido.
- `poster` é a imagem exibida antes de dar play. O `playsinline` (que evita tela cheia automática no iPhone) já é tratado pelo site.

```ts
video: { src: 'media/videos/viagem.mp4', poster: 'media/photos/viagem-capa.jpg', title: 'Nossa viagem' },
```

## 5. Escrevendo uma memória

Cada estrela de constelação aponta para uma memória em `src/content/memories.ts`. Todos os campos, exceto `id`, são opcionais:

```ts
{
  id: 'c1-m1',                       // obrigatório, único, não mude se já está numa constelação
  title: 'O primeiro encontro',
  date: '01.12.2023',                // texto livre, aparece como escrito
  cover: { src: 'media/photos/primeiro-encontro.jpg', alt: 'Nós dois no café' },
  gallery: [
    { src: 'media/photos/praca.jpg', caption: 'Mais tarde, na praça' },
  ],
  text: [
    'Primeiro parágrafo.',
    'Segundo parágrafo.',             // cada item vira um parágrafo
  ],
  audio: { src: 'media/audio/primeiro-encontro.mp3', title: 'Nossa música' },
  video: { src: 'media/videos/primeiro-encontro.mp4', poster: 'media/photos/capa.jpg' },
},
```

Para preencher uma memória existente, troque `{ id: 'c1-m1' }` pelo bloco acima mantendo o mesmo `id`. Memórias vazias continuam aparecendo de forma elegante, como estrelas "ainda não escritas", então você pode publicar aos poucos.

Os mesmos campos (`title`, `date`, `cover`, `gallery`, `text`, `audio`, `video`) valem para o `content` de planetas e segredos.

## 6. Constelações

Em `src/content/constellations.ts`. Cada constelação tem:

- `stars`: estrelas que guardam memórias (`memoryId` é o `id` de uma memória, `at: [x, y]` fica entre -1 e 1, `magnitude` é o brilho de 0.6 a 1.6).
- `decor`: estrelas só decorativas, `[x, y]`.
- `lines`: pares de índices que ligam estrelas.

Como os índices funcionam: contam primeiro todas as `stars` e depois as `decor`. Com 3 `stars` e 3 `decor`, os números 0, 1 e 2 são as stars, e 3, 4 e 5 são as decor.

### Exemplo: adicionar uma 4ª estrela à constelação I

Antes (3 stars, 3 decor):

```ts
stars: [ /* índices 0, 1, 2 */ ],
decor: [ /* índices 3, 4, 5 */ [-0.2, 0.02], [0.92, 0.42], [-0.9, -0.78] ],
lines: [[5, 0], [0, 3], [3, 1], [1, 2], [2, 4], [3, 2]],
```

Passo 1: crie a memória em `memories.ts`:

```ts
{ id: 'c1-m4', title: 'Mais um dia especial' },
```

Passo 2: acrescente a estrela no FIM de `stars`:

```ts
{ memoryId: 'c1-m4', at: [0.3, -0.7], magnitude: 1.2 },
```

Passo 3: agora são 4 stars (índices 0 a 3), então as decor sobem uma posição: 3 vira 4, 4 vira 5, 5 vira 6. Em `lines`, some 1 a todo número maior ou igual a 3:

```ts
// antes:  [[5, 0], [0, 3], [3, 1], [1, 2], [2, 4], [3, 2]]
lines: [[6, 0], [0, 4], [4, 1], [1, 2], [2, 5], [4, 2]],
```

Passo 4: ligue a nova estrela (índice 3) a quem você quiser, por exemplo à estrela 2:

```ts
lines: [[6, 0], [0, 4], [4, 1], [1, 2], [2, 5], [4, 2], [2, 3]],
```

Para remover uma estrela, faça o contrário: apague as linhas que usam o índice dela e diminua 1 dos índices maiores.

### Mover, escalar e colorir

```ts
position: [118, 34, 58],        // onde fica no universo (x, y, z)
scale: 20,                      // tamanho; maior = constelação mais espalhada
rotation: [10, -20, 0],         // opcional: graus (inclinação x, giro y, giro z)
tint: '#f3d9a4',                // cor de destaque (hexadecimal)
```

Mude de pouco em pouco (de 10 em 10 unidades em `position`) e confira no navegador.

## 7. Planetas

Em `src/content/planets.ts`. Cada planeta tem `content` (o que aparece ao visitar), `look` (aparência) e `orbit` (trajetória).

```ts
content: {
  title: 'Nossas risadas',
  text: ['Um parágrafo sobre as nossas risadas.'],
  gallery: [{ src: 'media/photos/risada-1.jpg' }],
  audio: { src: 'media/audio/risadas.mp3' },
},
```

Aparência (`look`):

```ts
look: {
  surface: 'gas',                         // 'gas' | 'rocky' | 'ice' | 'ocean' | 'lava'
  palette: ['#6b2f1a', '#d98a4e', '#f6dfb4'],  // três cores, da mais escura à mais clara
  atmosphere: '#ffc98a',                  // cor do brilho ao redor
  atmosphereStrength: 1.0,                // intensidade da atmosfera
  clouds: 0.4,                            // 0 = sem nuvens, 1 = densas
  rings: { inner: 1.45, outer: 1.9, color: '#e9cfa2', opacity: 0.5, tilt: 14 }, // opcional
  axialTilt: 12,                          // inclinação do eixo, em graus
  spin: 0.12,                             // velocidade de rotação
  seed: 3,                                // troque o número para mudar o desenho da superfície
},
```

Para tirar os anéis, apague a linha `rings`. Órbita e tamanho:

```ts
radius: 4.6,                              // tamanho do planeta
orbit: { radius: 34, speed: 0.018, phase: 0.6, inclination: 6 },
// radius: distância do centro; speed: velocidade; phase: ponto de partida; inclination: inclinação (graus)
```

A Lua (`moon`, no fim do arquivo) tem nome, tamanho e órbita no mesmo estilo. O texto dela fica em `finalLetter.ts`.

## 8. A Lua e a carta final

Em `src/content/finalLetter.ts`:

```ts
export const finalLetter: FinalLetter = {
  greeting: 'Para você,',
  paragraphs: [
    'Primeiro parágrafo da carta.',
    'Segundo parágrafo.',
  ],
  signature: 'Com todo o meu amor, ...',
  narration: { src: 'media/audio/carta.mp3' },   // opcional: você lendo a carta
  finalMessage: 'Uma frase para fechar.',         // aparece depois da carta
}
```

Todos os campos são opcionais, mas sem `paragraphs` a carta fica vazia.

## 9. Segredos

Em `src/content/secrets.ts`. Tipos:

- `'comet'`: cruza o céu de tempos em tempos; o toque nele revela o segredo (não usa `position`).
- `'hidden-star'`: estrela discreta em um ponto pouco óbvio.
- `'anomaly'`: corpo celeste misterioso.

```ts
{
  id: 'estrela-escondida',
  kind: 'hidden-star',
  name: 'Estrela escondida',          // nome exibido ao descobrir
  position: [6, -58, 24],             // x, y, z
  rare: true,                         // opcional: só muda o brilho
  content: {
    title: 'Você achou!',
    text: ['Uma mensagem secreta só para quem explora.'],
  },
},
```

Seus progressos (o que já foi descoberto, o que já foi visto) ficam salvos no navegador, em `localStorage`, com chaves que começam por `nu:`. Para recomeçar do zero:

- Abra o site com `?reset` no final do endereço, por exemplo `http://localhost:5173/?reset` ou `https://usuario.github.io/repositorio/?reset`; ou
- Limpe os dados do site nas configurações do navegador (no iPhone: Ajustes → Safari → Avançado → Dados de Sites → remover o site).

Isso vale só para o aparelho e navegador em que você fizer.

## 10. Trilha sonora

Em `src/content/config.ts`:

```ts
audio: {
  ambient: 'media/audio/ambiente.mp3',   // música em loop dentro do universo
  intro: 'media/audio/abertura.mp3',     // trilha da tela de abertura
  proceduralAmbient: true,               // som ambiente gerado no navegador se não houver música
  interactionSounds: true,               // sons sutis ao tocar em coisas
  volume: 0.6,                           // 0 a 1
},
```

- Deixe `ambient` e `intro` como `undefined` para usar só o som gerado.
- Use somente músicas que você tem direito de usar (autoria própria, licença livre ou permissão). Este projeto não inclui nenhuma música.
- Navegadores só liberam som depois de um toque ou clique. Por isso existe o botão "Começar nossa jornada": é ele que permite a trilha tocar.

## 11. Antes de publicar

- [ ] Título, subtítulo, `startDate` e `startDateLabel` conferidos.
- [ ] Memórias, planetas, segredos e carta preenchidos (ou deixados vazios de propósito).
- [ ] Fotos em JPEG/WebP, leves, com nomes sem espaços nem acentos.
- [ ] Vídeos em MP4 H.264 + AAC; áudios em MP3 ou M4A.
- [ ] Música com direitos de uso garantidos.
- [ ] Testado no celular (de preferência no iPhone) com `npm run dev` ou `npm run preview`.
- [ ] `npm run build` termina sem erros.
- [ ] Lembrou que o site do Pages é público para quem tiver o link, mesmo com repositório privado.
- [ ] Publicado manualmente em Actions → Deploy → Run workflow.

## 12. Problemas comuns

- **A imagem não aparece.** Confira o caminho (`media/photos/nome.jpg`, sem barra inicial) e as letras maiúsculas e minúsculas: o GitHub Pages diferencia `Foto.JPG` de `foto.jpg`. Confira também a extensão exata.
- **O vídeo não toca no iPhone.** Reencode para MP4 com H.264 e AAC. Formatos como MOV com HEVC, WebM ou MKV podem falhar.
- **Não toca som.** O navegador exige um toque antes. Verifique também se o aparelho não está no silencioso e se `volume` não é 0.
- **Tela em branco depois de editar.** Provavelmente falta uma vírgula, aspas ou colchete. Rode `npm run typecheck` para ver a linha.
- **O site publicado está sem estilo ou mídia.** Publique pelo workflow (ele define o caminho base do repositório); não envie a pasta `dist` manualmente.
- **Mudei, mas o site publicado não mudou.** Rode o workflow Deploy de novo e atualize a página (no celular, feche e reabra a aba).
- **Quero ver as descobertas de novo.** Use `?reset` no endereço (veja a seção Segredos).
- **Está lento no celular.** Reduza o tamanho das fotos e vídeos e evite muitos arquivos grandes numa só memória.
