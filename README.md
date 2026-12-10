# ⚡ Carros Elétricos – Atividade 4 (A Proposta)

Projeto da disciplina **Linguagem de Script para Web** – IFTM Campus Uberaba Parque Tecnológico.

**Aluno:** Kauã Silvestre Vilas Boas
**Site publicado:** https://kauasilvestre2008-lang.github.io/Carros-eletricos-atv-4/
**Repositório:** https://github.com/kauasilvestre2008-lang/Carros-eletricos-atv-4

Site completo sobre carros elétricos que reúne as Atividades 1, 2 e 3: HTML semântico, SEO, catálogo em JSON e, agora, tema claro/escuro, menu responsivo, filtros por botões, detalhes em `<dialog>` e formulário validado por atributos.

## Páginas

| Página | Conteúdo |
|--------|----------|
| `index.html` | Início: destaques, comparativo entre veículos eletrificados |
| `recarga-de-carro-eletrico.html` | Wallbox, eletropostos e AC x DC |
| `bateria-de-carro-eletrico.html` | Tipos de bateria (NMC e LFP), vida útil e cuidados |
| `catalogo.html` | Catálogo dinâmico (JSON), filtros, detalhes, favoritos e comparador |
| `contato.html` | Formulário com validação por atributos |

## Requisitos da atividade

| Requisito | Onde está |
|-----------|-----------|
| ≥ 3 páginas, menu consistente com `aria-current` | 5 páginas com o mesmo menu; a página atual recebe `aria-current="page"` |
| Menu responsivo com botão, `aria-expanded` e `hidden` | `js/menu.js` (sem bibliotecas); fecha com `Esc` |
| Tema claro/escuro com variáveis CSS e `data-tema`, salvo no localStorage | `css/style.css` (variáveis) e `js/tema.js` (`data-tema` no `<html>`) |
| Cards gerados do JSON com `data-*` | `dados.json` + `js/catalogo.js` (`data-id`, `data-tipo`, `data-categoria`, `data-preco`, `data-ativo`) |
| Filtros por botões com `dataset` e classe ativa | Botões `.filtro` com `data-grupo` e `data-valor`; classe `.ativo` |
| Detalhe em `<dialog>` alterando `src`/`alt` com `setAttribute` | Botão "Detalhes" em cada card (`abrirDetalhes` em `js/catalogo.js`) |
| Formulário com `required`, `pattern`, `min`/`minlength`, `aria-invalid` e mensagens na tela | `contato.html` + `js/formulario.js` |
| HTML, CSS e JS separados (sem `onclick`/`style` inline) | Pastas `css/` e `js/`; nenhum atributo `style` ou `on*` nas páginas |
| Lighthouse ≥ 90 nas 4 categorias | Print em `prints/lighthouse.png` |
| GitHub Pages + README com prints, link e funcionalidade extra | Este arquivo |

## Funcionalidade extra: comparador de modelos

No catálogo, o botão **Comparar** de cada card seleciona até 3 modelos. Quando há 2 ou mais, aparece uma tabela comparando tipo, categoria, preço, autonomia e fabricante. O botão "Limpar comparação" zera a escolha.

Também foram mantidos da Atividade 3: favoritos salvos no `localStorage`, busca, ordenação e resumo da seleção (total, preço médio, menor e maior preço, autonomia média).

## Acessibilidade

- Link "Pular para o conteúdo", foco visível e navegação completa por teclado.
- `aria-current`, `aria-expanded`, `aria-pressed`, `aria-invalid`, `aria-live` e `aria-describedby` nos pontos certos.
- Contraste de cores conferido nos dois temas (todas as combinações de texto acima de 4,5:1).
- O `<dialog>` fecha com `Esc`, com o botão "Fechar" ou clicando fora; o foco volta ao botão que o abriu.
- Respeita `prefers-color-scheme` e `prefers-reduced-motion`.

## Imagens

- `carro-eletrico`, `eletroposto` e `bateria` foram recortadas para remover textos embutidos.
- No catálogo, cada modelo busca a foto em `images/carros/<nome-do-modelo>.webp` (o nome vem do campo `imagem` em `dados.json`). Se a foto não existir, o dialog mostra uma ilustração SVG da categoria e avisa na legenda.
- Para adicionar fotos reais: salve cada foto em `images/carros/` com o nome abaixo, em WebP, proporção 2:1 (por exemplo, 600×300).

Nomes dos arquivos: `byd-dolphin-mini`, `byd-dolphin`, `byd-seal`, `byd-song-plus`, `byd-king`, `renault-kwid-e-tech`, `nissan-leaf`, `volvo-ex30`, `gwm-ora-03`, `chevrolet-bolt-euv`, `peugeot-e-208`, `toyota-corolla-cross-hybrid`, `jac-e-js1`, `volvo-xc40-recharge`.

### Créditos das imagens

Use apenas fotos de imprensa dos fabricantes ou de licença livre (por exemplo, Wikimedia Commons) e liste aqui a fonte de cada uma.

- BYD Dolphin Mini, BYD Seal e BYD Song Plus: fotos de divulgação do fabricante (informar a página de origem de cada uma).

## Prints

| | |
|---|---|
| Início (tema claro) | ![Início](prints/01-inicio-tema-claro.png) |
| Catálogo com filtro BEV | ![Filtro](prints/02-catalogo-filtro-bev.png) |
| Detalhes em `<dialog>` | ![Dialog](prints/03-dialog-detalhes.png) |
| Comparador (extra) | ![Comparador](prints/04-comparador-extra.png) |
| Catálogo no tema escuro | ![Tema escuro](prints/05-catalogo-tema-escuro.png) |
| Validação do formulário | ![Formulário](prints/06-formulario-validacao.png) |
| Menu responsivo aberto (celular) | ![Menu](prints/07-menu-responsivo-aberto.png) |
| Lighthouse (celular) | ![Lighthouse](prints/lighthouse.png) |

## Estrutura

```text
Carros-eletricos-atv-4/
├── index.html
├── recarga-de-carro-eletrico.html
├── bateria-de-carro-eletrico.html
├── catalogo.html
├── contato.html
├── dados.json
├── robots.txt
├── sitemap.xml
├── favicon.ico
├── SEO.md
├── README.md
├── css/style.css
├── js/
│   ├── tema.js
│   ├── menu.js
│   ├── catalogo.js
│   └── formulario.js
├── images/
└── prints/
```

## Como rodar localmente

O catálogo usa `fetch("dados.json")`, então abra com um servidor local (por exemplo, a extensão Live Server do VS Code). Abrir o arquivo direto no navegador mostra uma mensagem de erro no catálogo.

## Observação sobre os dados

Preços e autonomias dos modelos são aproximados e servem apenas para fins didáticos.
