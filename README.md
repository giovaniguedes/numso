# Quebra-Galho — novo front (protótipo)

Protótipo do novo front do Quebra-Galho, projetado pelo Claude (claude.ai)
a pedido do dono, na stack React + TanStack Router/Query + Tailwind CSS,
para validação visual antes de qualquer subida para produção.

## Como visualizar

A versão navegável fica em `docs/index.html` (build de arquivo único,
gerado com `npm run build` a partir do código-fonte deste repositório) e é
servida pelo GitHub Pages a partir da pasta `/docs` da branch `main`.

## O que é protótipo e o que é real neste estágio

- Grade de 3 colunas, menu sanduíche com busca/categorias, 6 temas e
  mini-player fixo: desenho navegável para validação.
- QR Code Pix gera código de verdade.
- Distância: apenas 4 cidades de exemplo, estrada simulada (não é a
  distância de estrada real do site atual).
- Remover fundo: tela de exemplo, sem processamento real.
- Rádio: de verdade desde 2026-12-23 — catálogo comunitário radio-browser.info
  (busca, país, mais ouvidas), streams HTTPS direto da fonte, favoritas no
  aparelho, mini-player persistente com play/pausa/parar/próxima, volume,
  timer de desligar e controles na tela de bloqueio (Media Session).
  Mesmo desenho da rádio do site atual.

## Regras

- Nada aqui está em produção. O site atual e seu backend seguem no ar,
  intocados, em https://quebragalho.inprofessor.com.br
- A subida para a VM acontece somente após a aprovação do dono,
  seguindo o ciclo: protótipo → validação no aparelho → construção
  definitiva espelhando o layout aprovado, reaproveitando o backend
  que já existe.
