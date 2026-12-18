# SIVAC Clean Light

Tema claro moderno e melhorias de usabilidade para o **SIVAC** ([`www2.fw.iffarroupilha.edu.br/sivac`](https://www2.fw.iffarroupilha.edu.br/sivac)) do IFFar — Campus Frederico Westphalen.

## Recursos principais

- **Tema claro limpo**: navbar, cards, tabelas, formulários e badges de status (`Em análise`, `Aprovado`, `Recusado`) redesenhados sem quebrar o Bootstrap 5 original.
- **Início (Dashboard)**: card de progresso unificado com barra de progresso (horas **validadas** + **em análise**), cálculo de quantas horas faltam, blocos compactos de métricas, barra visual por categoria e selo **Limite atingido** quando a categoria chega ao máximo.
- **Atividades**: busca segura e instantânea (sem o `eval()` original) que ignora acentos e acha termos em qualquer parte do título, data ou situação — com lupa no campo, atalho `/` para focar e `Esc` para limpar; chips clicáveis por status (`Em análise`, `Aprovadas`, `Recusadas`, `Com erro`) com contagem e soma de horas; coluna **Estudante** ocultada quando é sempre você; linha clicável (`Ctrl+clique` abre em nova aba).
- **Cadastrar atividade**: select de categoria com busca (sem diferenciar acentos), navegação por teclado (↑/↓, Home/End, `Esc`) e `role=listbox`; limites da categoria em tempo real (já validadas × disponíveis, com aviso ao exceder); upload com drag & drop validado pelo `accept` do campo (PDF/imagem) com preview e **Remover arquivo**; validações úteis (horas não negativas, data até hoje, contador `150` no título).
- **Visualizador de certificado**: PDF/imagem e cartão de detalhes alinhados, botões **Abrir em nova aba** e **Baixar**, e link **← Voltar para atividades**.
- **Navegação e aba**: link ativo destacado no menu, títulos descritivos na aba do navegador, remoção de títulos vazios (`<h2>`/`<h3>`) e favicon próprio.
- **Responsivo no celular**: lista, formulário de cadastro (select buscável tocável), dashboard e visualizador adaptados para telas pequenas, com menu hambúrguer funcional e sem rolagem lateral.
- **Configurável no popup** *(extensão)*: ligue ou desligue cada recurso individualmente direto pelo ícone da extensão. No userscript, todos os recursos vêm ativos (não há popup).

---

## Instalação

Escolha o guia para a sua plataforma:

| Plataforma | Método | Guia |
| :--- | :--- | :--- |
| **Desktop** (Chrome, Brave, Edge, Firefox...) | Userscript 1-clique ou Extensão local | [Guia para Desktop](docs/desktop.md) |
| **iOS / iPadOS** (Safari) | App **Userscripts** + **Atalhos (Shortcuts)** | [Guia para iOS](docs/ios.md) |
| **Android** (Firefox, Edge...) | **Violentmonkey** / **Tampermonkey** | [Guia para Android](docs/android.md) |

👉 Link direto do userscript (para quem já tem gerenciador instalado):
**[`sivac-clean-light.user.js`](https://raw.githubusercontent.com/ArthurWillers/sivac-clean-light/main/userscript/sivac-clean-light.user.js)**

## Desenvolvimento

- Código-fonte em `extension/` (`sivac.js`, `sivac.css`, `popup.*`, `manifest.json`).
- O userscript em `userscript/sivac-clean-light.user.js` é gerado automaticamente a partir de `extension/`:

```bash
node scripts/build-userscript.mjs
```
