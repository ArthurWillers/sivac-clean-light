# SIVAC Clean Light

Tema claro moderno e melhorias de usabilidade para o **SIVAC** (<a href="https://www2.fw.iffarroupilha.edu.br/sivac" target="_blank" rel="noopener noreferrer"><code>https://www2.fw.iffarroupilha.edu.br/sivac</code></a>) do IFFar — Campus Frederico Westphalen.

## O que muda

- **Visual claro limpo**: navbar, cards, tabelas, formulários e badges de status (`Em análise`, `Aprovado`, `Recusado`) redesenhados sem quebrar o Bootstrap 5 original.
- **Dashboard alinhado**: cards de horas com mesma altura e tabela de carga horária sem bordas duplicadas.
- **Select de categoria com busca**: substitui o `<select>` gigante por um dropdown com filtro de texto e quebra de linha.
- **Upload com Drag & Drop**: arraste o PDF/imagem direto para o campo de certificado, com preview do nome/tamanho e botão **Remover arquivo**.
- **Proteção de carga horária**: impede valores negativos no campo de horas.
- **Visualizador de certificado**: PDF/imagem e cartão de detalhes alinhados na mesma largura com botão de ação compacto.

---

## Opção 1 — Instalação em 1 clique (Recomendado — todos os navegadores)

Usando **Tampermonkey** ou **Violentmonkey**, a instalação é feita em 1 clique e recebe atualizações automáticas:

1. Instale uma extensão de userscripts no seu navegador:
   - **Chrome / Brave / Edge / Opera / Vivaldi**: <a href="https://chromewebstore.google.com/detail/violentmonkey/jinjaccalgkegednnccohejagnlnfdag" target="_blank" rel="noopener noreferrer">Violentmonkey</a> ou <a href="https://chromewebstore.google.com/detail/tampermonkey/dhdgffkkebhmkfjojejmpbldmpobfkfo" target="_blank" rel="noopener noreferrer">Tampermonkey</a>
   - **Firefox / Zen / LibreWolf**: <a href="https://addons.mozilla.org/firefox/addon/violentmonkey/" target="_blank" rel="noopener noreferrer">Violentmonkey</a> ou <a href="https://addons.mozilla.org/firefox/addon/tampermonkey/" target="_blank" rel="noopener noreferrer">Tampermonkey</a>
2. Clique no link abaixo para instalar o script:

   👉 **<a href="https://raw.githubusercontent.com/ArthurWillers/sivac-clean-light/main/userscript/sivac-clean-light.user.js" target="_blank" rel="noopener noreferrer">Instalar SIVAC Clean Light (.user.js)</a>**

3. Na aba que abrir, clique em **Instalar** / **Confirmar instalação**.
4. Acesse o SIVAC e recarregue a página (`F5`).

---

## Opção 2 — Instalar como Extensão (sem Tampermonkey)

Baixe o arquivo **`sivac-clean-light.zip`** na página de <a href="https://github.com/ArthurWillers/sivac-clean-light/releases/latest" target="_blank" rel="noopener noreferrer"><strong>Releases</strong></a> e extraia a pasta no seu computador (ou faça `git clone` deste repositório e use a pasta `extension/`).

### Google Chrome / Chromium
1. Abra `chrome://extensions` na barra de endereços.
2. Ative o **Modo do desenvolvedor** (canto superior direito).
3. Clique em **Carregar sem compactação** (*Load unpacked*) e selecione a pasta extraída (`extension/`).

### Brave
1. Abra `brave://extensions`.
2. Ative o **Modo do desenvolvedor** (canto superior direito).
3. Clique em **Carregar sem compactação** e selecione a pasta extraída (`extension/`).

### Microsoft Edge
1. Abra `edge://extensions`.
2. Ative o **Modo de desenvolvedor** (menu lateral esquerdo ou canto inferior).
3. Clique em **Carregar sem pacote** e selecione a pasta extraída (`extension/`).

### Opera / Opera GX
1. Abra `opera://extensions`.
2. Ative o **Modo de desenvolvedor** (canto superior direito).
3. Clique em **Carregar sem compactação** e selecione a pasta extraída (`extension/`).

### Mozilla Firefox / Zen / LibreWolf
> O Firefox exige assinatura para extensões permanentes fora da loja Mozilla. Para uso permanente no Firefox sem loja, recomendamos a **Opção 1 (Violentmonkey/Tampermonkey)**.

Para testar temporariamente como extensão:
1. Abra `about:debugging#/runtime/this-firefox`.
2. Clique em **Carregar extensão temporária...**.
3. Selecione o arquivo `manifest.json` dentro da pasta extraída (`extension/`).
