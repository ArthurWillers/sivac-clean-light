# SIVAC Clean Light

Tema claro moderno e melhorias de usabilidade para o **SIVAC** (<a href="https://www2.fw.iffarroupilha.edu.br/sivac" target="_blank" rel="noopener noreferrer"><code>https://www2.fw.iffarroupilha.edu.br/sivac</code></a>) do IFFar — Campus Frederico Westphalen.

## O que muda

### Geral e Visual
- **Tema claro limpo**: navbar, cards, tabelas, formulários e badges de status (`Em análise`, `Aprovado`, `Recusado`) redesenhados sem quebrar o Bootstrap 5 original.
- **Navegação e aba**: destaque automático do link ativo no menu, títulos descritivos na aba do navegador, remoção de títulos vazios (`<h2>`/`<h3>`) e favicon próprio.
- **Popup de configuração** *(extensão)*: ligue ou desligue cada recurso individualmente direto pelo ícone da extensão.

### Início (Dashboard)
- **Card de progresso unificado**: substitui os 4 cards desiguais por um resumo principal com barra de progresso (horas **validadas** + **em análise**), cálculo de quantas horas faltam e blocos compactos de métricas.
- **Progresso por categoria**: barra visual na tabela de carga horária e selo **Limite atingido** quando a categoria chega ao máximo.

### Atividades
- **Busca segura e instantânea**: substitui a busca original (que usava `eval()`) por filtro seguro que ignora acentos e encontra termos em qualquer parte do título, data ou situação — com lupa dentro do campo, atalho `/` para focar e `Esc` para limpar.
- **Resumo e filtros por status**: chips clicáveis (`Em análise`, `Aprovadas`, `Recusadas`, `Com erro`) com contagem e soma de horas, além de estado vazio amigável.
- **Tabela mais limpa**: oculta automaticamente a coluna **Estudante** quando todas as linhas têm o mesmo nome e torna a linha inteira clicável (`Ctrl+clique` abre em nova aba).

### Cadastrar Atividade
- **Select de categoria com busca**: substitui o `<select>` padrão por um dropdown pesquisável (sem diferenciar acentos) e navegável por teclado (↑/↓, `Esc`) com quebra de linha para as categorias do seu curso.
- **Limites da categoria em tempo real**: exibe o limite da categoria selecionada, quantas horas você já tem validadas nela e avisa quando o valor informado ultrapassa o disponível.
- **Upload com Drag & Drop**: arraste o PDF ou imagem direto para o campo de certificado, com preview do nome/tamanho e botão **Remover arquivo**.
- **Validações úteis**: impede horas negativas, limita a data da atividade até hoje e adiciona contador de caracteres no título (`150`).

### Visualizador de Certificado
- **Layout alinhado**: PDF/imagem e cartão de detalhes na mesma largura, com botões **Abrir em nova aba**, **Baixar**, **Deletar** e link **← Voltar para atividades**.

---

## Instalação

### Opção 1 — Userscript em 1 clique (Recomendado — todos os navegadores)

Usando **Tampermonkey** ou **Violentmonkey**, a instalação é feita em 1 clique e recebe atualizações automáticas:

1. Instale uma extensão de userscripts no seu navegador:
   - **Chrome / Brave / Edge / Opera / Vivaldi**: <a href="https://chromewebstore.google.com/detail/violentmonkey/jinjaccalgkegednnccohejagnlnfdag" target="_blank" rel="noopener noreferrer">Violentmonkey</a> ou <a href="https://chromewebstore.google.com/detail/tampermonkey/dhdgffkkebhmkfjojejmpbldmpobfkfo" target="_blank" rel="noopener noreferrer">Tampermonkey</a>
   - **Firefox / Zen / LibreWolf**: <a href="https://addons.mozilla.org/firefox/addon/violentmonkey/" target="_blank" rel="noopener noreferrer">Violentmonkey</a> ou <a href="https://addons.mozilla.org/firefox/addon/tampermonkey/" target="_blank" rel="noopener noreferrer">Tampermonkey</a>
2. Clique no link abaixo para instalar o script:

   👉 **<a href="https://raw.githubusercontent.com/ArthurWillers/sivac-clean-light/main/userscript/sivac-clean-light.user.js" target="_blank" rel="noopener noreferrer">Instalar SIVAC Clean Light (.user.js)</a>**

3. Na aba que abrir, clique em **Instalar** / **Confirmar instalação**.
4. Acesse o SIVAC e recarregue a página (`F5`).

---

### Opção 2 — Extensão (sem Tampermonkey, com popup de ajustes)

Baixe o arquivo **`sivac-clean-light.zip`** na página de <a href="https://github.com/ArthurWillers/sivac-clean-light/releases/latest" target="_blank" rel="noopener noreferrer"><strong>Releases</strong></a> e extraia a pasta no seu computador (ou faça `git clone` deste repositório e use a pasta `extension/`).

#### Chrome / Chromium / Brave / Edge / Opera
1. Abra a página de extensões do navegador (`chrome://extensions`, `brave://extensions`, `edge://extensions` ou `opera://extensions`).
2. Ative o **Modo do desenvolvedor**.
3. Clique em **Carregar sem compactação** (*Load unpacked*) e selecione a pasta `extension/`.

#### Mozilla Firefox / Zen / LibreWolf
> O Firefox exige assinatura para extensões permanentes fora da loja Mozilla. Para uso permanente no Firefox sem loja, recomendamos a **Opção 1 (Violentmonkey/Tampermonkey)**.

Para testar temporariamente como extensão:
1. Abra `about:debugging#/runtime/this-firefox`.
2. Clique em **Carregar extensão temporária...**.
3. Selecione o arquivo `manifest.json` dentro da pasta `extension/`.

---

## Desenvolvimento

- Os arquivos fonte ficam em `extension/` (`sivac.js`, `sivac.css`, `popup.*`, `manifest.json`).
- O userscript em `userscript/sivac-clean-light.user.js` é gerado automaticamente a partir de `extension/`:

```bash
node scripts/build-userscript.mjs
```
