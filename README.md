# Nosso Universo

Uma experiência cinematográfica em WebGL que transforma três anos de relacionamento (desde 01/12/2023) em um universo para explorar: constelações com memórias, planetas especiais, segredos escondidos e uma carta final na Lua. Todo o conteúdo é editável sem mexer na cena 3D.

## Stack

- React 18 + TypeScript
- Vite 5
- three + @react-three/fiber + @react-three/drei
- zustand (estado)

## Como rodar localmente

```bash
npm install
npm run dev        # servidor de desenvolvimento
npm run build      # checagem de tipos + build de produção em dist/
npm run preview    # serve o build para conferir
npm run typecheck  # apenas checagem de tipos
```

## Estrutura do projeto

```
src/
  content/   conteúdo editável (config, memórias, constelações, planetas, segredos, carta)
  scene/     cena 3D: galáxia, constelações, planetas, câmera, efeitos
  ui/        interface em React: abertura, painéis, contador, controles
  lib/       utilitários (estado, áudio, qualidade adaptativa, datas)
public/
  media/
    photos/  fotos (JPEG/WebP)
    audio/   músicas e narração (MP3/M4A)
    videos/  vídeos (MP4 H.264 + AAC)
.github/workflows/deploy.yml   build e publicação no GitHub Pages
PERSONALIZACAO.md              guia de personalização
```

## Personalização

Todo o conteúdo (textos, datas, fotos, áudio, constelações, planetas, segredos e a carta final) é editado em `src/content/`. O passo a passo para quem não programa está em [PERSONALIZACAO.md](PERSONALIZACAO.md).

## Publicar no GitHub Pages

O site está publicado em **https://faegod.github.io/noisdasilva/**, servido a partir do branch `gh-pages`.

Depois de editar fotos, textos ou memórias, publique a nova versão com:

```bash
npm run publicar
```

O comando gera o build de produção e o envia ao branch `gh-pages`; o GitHub atualiza o site em 1–2 minutos. Lembre-se: o site é público para quem tiver o link.

## Compatibilidade

- Pensado primeiro para celular, em especial Safari no iPhone.
- Qualidade gráfica adaptativa: reduz efeitos e resolução em aparelhos mais fracos.
- Sem WebGL, uma versão 2D de reserva mostra o conteúdo.
- Respeita `prefers-reduced-motion`, com movimentos mais suaves ou desligados.
- O som só começa após o primeiro toque (regra dos navegadores).

## Licenças dos recursos

Todos os visuais são procedurais, gerados em código. Nenhum áudio com direitos autorais é incluído: adicione a sua própria música, apenas com material que você tem direito de usar.
