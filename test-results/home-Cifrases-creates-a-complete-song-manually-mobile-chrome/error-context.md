# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: home.spec.ts >> Cifrases >> creates a complete song manually
- Location: tests/e2e/home.spec.ts:164:7

# Error details

```
Error: expect(locator).toBeVisible() failed

Locator: getByRole('heading', { name: 'Canção Completa' })
Expected: visible
Timeout: 5000ms
Error: element(s) not found

Call log:
  - Expect "toBeVisible" getByRole('heading', { name: 'Canção Completa' }) with timeout 5000ms
  - waiting for getByRole('heading', { name: 'Canção Completa' })

```

```yaml
- main:
  - complementary:
    - button "Fechar menu"
    - button "Nova música"
    - navigation "Navegação principal":
      - button "Biblioteca"
      - button "Repertórios"
      - button "Editor"
      - button "Apresentação"
      - button "Configurações"
  - button "Abrir menu"
  - textbox "Buscar música":
    - /placeholder: Buscar música...
  - paragraph: Biblioteca
  - heading "Suas músicas" [level=1]
  - paragraph: Cadastre, encontre e toque suas músicas.
  - button "Nova"
  - button "Colar cifra"
  - text: Importar cifra
  - button "Filtrar por categoria": Todas
  - button "Ordenar músicas": Título
  - article:
    - button "Abrir Canção Completa"
    - button "Canção Completa"
    - paragraph: Banda Cifrases
    - button "Favoritar"
    - text: G Louvor 1 seções
    - button "Editar"
    - button "Duplicar"
    - button "Excluir"
    - button "Tocar"
  - article:
    - button "Abrir Primeira Canção"
    - button "Primeira Canção"
    - paragraph: Cifrases
    - button "Favoritar"
    - text: G 3 seções áudio
    - button "Editar"
    - button "Duplicar"
    - button "Excluir"
    - button "Tocar"
- alert
```

# Test source

```ts
  98  |     await page.getByRole("button", { name: "Alto contraste" }).click();
  99  |     await expect(page.getByRole("button", { name: "Alto contraste" })).toHaveAttribute("aria-pressed", "true");
  100 | 
  101 |     await page.reload();
  102 |     await page.getByRole("button", { name: "Abrir Primeira Canção" }).click();
  103 |     await expect(page.getByRole("button", { name: "Alto contraste" })).toHaveAttribute("aria-pressed", "true");
  104 | 
  105 |     await page.getByRole("button", { name: "Restaurar padrão" }).click();
  106 |     await expect(page.getByRole("button", { name: "Alto contraste" })).toHaveAttribute("aria-pressed", "false");
  107 |     await expect(page.getByRole("button", { name: "Tela cheia" })).toBeVisible();
  108 |   });
  109 | 
  110 |   test("controls audio playback without mutating the song", async ({ page }, testInfo) => {
  111 |     await page.goto("/");
  112 |     if (testInfo.project.name === "mobile-chrome") {
  113 |       await page.getByRole("button", { name: "Abrir menu" }).click();
  114 |       await page.locator('button[title="Biblioteca"]').click();
  115 |     }
  116 | 
  117 |     await page.getByRole("button", { name: "Abrir Primeira Canção" }).click();
  118 | 
  119 |     await expect(page.getByRole("button", { name: "Tocar áudio" })).toBeVisible();
  120 |     await expect(page.getByRole("slider", { name: "Progresso do áudio" })).toBeVisible();
  121 |     await expect(page.getByRole("button", { name: "Silenciar áudio" })).toBeVisible();
  122 |     await expect(page.getByRole("combobox", { name: "Velocidade de reprodução" })).toBeVisible();
  123 | 
  124 |     await page.getByRole("combobox", { name: "Velocidade de reprodução" }).selectOption("1.5");
  125 |     await page.getByRole("button", { name: "Silenciar áudio" }).click();
  126 |     await expect(page.getByRole("button", { name: "Ativar som" })).toBeVisible();
  127 |     await page.getByRole("button", { name: "Recomeçar" }).click();
  128 | 
  129 |     const persisted = await page.evaluate(() => {
  130 |       const raw = localStorage.getItem("cifrases:songs:v1");
  131 |       const songs = raw ? JSON.parse(raw) : [];
  132 |       return songs[0]?.media?.audioUrl;
  133 |     });
  134 |     expect(persisted).toContain("data:audio/wav");
  135 |   });
  136 | 
  137 |   test("duplicates and deletes a song from the library", async ({ page }, testInfo) => {
  138 |     await page.goto("/");
  139 |     if (testInfo.project.name === "mobile-chrome") {
  140 |       await page.getByRole("button", { name: "Abrir menu" }).click();
  141 |       await page.locator('button[title="Biblioteca"]').click();
  142 |     }
  143 | 
  144 |     await page.getByRole("button", { name: "Duplicar" }).click();
  145 |     await expect(page.getByText("Primeira Canção (cópia)", { exact: true })).toBeVisible();
  146 | 
  147 |     await page.getByRole("button", { name: "Abrir Primeira Canção (cópia)" }).click();
  148 |     await expect(page.getByRole("heading", { name: "Primeira Canção (cópia)" })).toBeVisible();
  149 |     await page.getByRole("button", { name: "Biblioteca" }).last().click();
  150 | 
  151 |     page.once("dialog", (dialog) => dialog.accept());
  152 |     await page.getByRole("article").filter({ hasText: "Primeira Canção (cópia)" }).getByRole("button", { name: "Excluir" }).click();
  153 |     await expect(page.getByText("Primeira Canção (cópia)", { exact: true })).toHaveCount(0);
  154 |   });
  155 | 
  156 |   test("desktop sidebar starts collapsed and can expand", async ({ page }, testInfo) => {
  157 |     test.skip(testInfo.project.name !== "chromium", "Desktop-specific sidebar behavior.");
  158 |     await page.goto("/");
  159 |     await expect(page.getByRole("button", { name: "Expandir menu" })).toBeVisible();
  160 |     await page.getByRole("button", { name: "Expandir menu" }).click();
  161 |     await expect(page.getByRole("button", { name: "Recolher menu" })).toBeVisible();
  162 |   });
  163 | 
  164 |   test("creates a complete song manually", async ({ page }, testInfo) => {
  165 |     await page.goto("/");
  166 | 
  167 |     if (testInfo.project.name === "mobile-chrome") {
  168 |       await page.getByRole("button", { name: "Abrir menu" }).click();
  169 |     }
  170 | 
  171 |     await page.getByRole("button", { name: "Nova música" }).click();
  172 |     await expect(page.getByRole("heading", { name: "Cadastrar música" })).toBeVisible();
  173 | 
  174 |     await page.getByText("Título", { exact: true }).locator("..").getByRole("textbox").fill("Canção Completa");
  175 |     await page.getByText("Artista", { exact: true }).locator("..").getByRole("textbox").fill("Banda Cifrases");
  176 |     await page.getByText("Categoria", { exact: true }).locator("..").getByRole("textbox").fill("Louvor");
  177 |     await page.getByText("Tonalidade", { exact: true }).locator("..").getByRole("textbox").fill("G");
  178 |     await page.getByRole("spinbutton", { name: "BPM", exact: true }).fill("120");
  179 | 
  180 |     await page.getByRole("textbox", { name: "Nome da seção 1" }).fill("Verso principal");
  181 |     await page.getByRole("textbox", { name: "Letra da linha 1 da seção 1" }).fill("Minha primeira linha");
  182 |     await page.getByRole("textbox", { name: "Acordes da linha 1 da seção 1" }).fill("G@0 C@20");
  183 | 
  184 |     await page.getByRole("button", { name: "Seção", exact: true }).click();
  185 |     await expect(page.getByRole("textbox", { name: "Nome da seção 2" })).toBeVisible();
  186 |     await page.getByRole("textbox", { name: "Nome da seção 2" }).fill("Refrão");
  187 |     await page.getByRole("textbox", { name: "Letra da linha 1 da seção 2" }).fill("Meu refrão");
  188 |     await page.getByRole("textbox", { name: "Acordes da linha 1 da seção 2" }).fill("C@0 G@20");
  189 | 
  190 |     await page.getByRole("button", { name: "Mover seção 2 para cima" }).click();
  191 |     await expect(page.getByRole("textbox", { name: "Nome da seção 1" })).toHaveValue("Refrão");
  192 |     await page.getByRole("button", { name: "Remover seção 2" }).click();
  193 | 
  194 |     await page.getByRole("button", { name: "Salvar" }).click();
  195 |     await expect(page.getByRole("heading", { name: "Canção Completa" })).toBeVisible();
  196 | 
  197 |     await page.getByRole("button", { name: "Biblioteca" }).last().click();
> 198 |     await expect(page.getByRole("heading", { name: "Canção Completa" })).toBeVisible();
      |                                                                          ^ Error: expect(locator).toBeVisible() failed
  199 | 
  200 |     const saved = await page.evaluate(() => {
  201 |       const raw = localStorage.getItem("cifrases:songs:v1");
  202 |       const songs = raw ? JSON.parse(raw) : [];
  203 |       return songs.find((song: { title?: string }) => song.title === "Canção Completa");
  204 |     });
  205 |     expect(saved.artist).toBe("Banda Cifrases");
  206 |     expect(saved.sections[0].label).toBe("Refrão");
  207 |     expect(saved.sections[0].lines[0].chords).toEqual([
  208 |       { chord: "C", position: 0 },
  209 |       { chord: "G", position: 20 },
  210 |     ]);
  211 |   });
  212 | 
  213 |   test("shows validation errors before saving", async ({ page }, testInfo) => {
  214 |     await page.goto("/");
  215 |     if (testInfo.project.name === "mobile-chrome") {
  216 |       await page.getByRole("button", { name: "Abrir menu" }).click();
  217 |     }
  218 |     await page.getByRole("button", { name: "Nova música" }).click();
  219 |     await page.getByRole("button", { name: "Salvar" }).click();
  220 |     await expect(page.getByText("Informe o título da música.")).toBeVisible();
  221 |     await expect(page.getByText("Informe a letra ou um acorde na linha 1.")).toBeVisible();
  222 |   });
  223 | 
  224 |   test("edits a song without duplicating it and persists changes", async ({ page }, testInfo) => {
  225 |     await page.goto("/");
  226 |     if (testInfo.project.name === "mobile-chrome") {
  227 |       await page.getByRole("button", { name: "Abrir menu" }).click();
  228 |       await page.locator('button[title="Biblioteca"]').click();
  229 |     }
  230 | 
  231 |     await page.getByRole("button", { name: "Abrir Primeira Canção" }).click();
  232 |     await page.getByRole("button", { name: "Editar" }).click();
  233 |     await expect(page.getByRole("heading", { name: "Editar música" })).toBeVisible();
  234 | 
  235 |     await page.getByText("Título", { exact: true }).locator("..").getByRole("textbox").fill("Primeira Canção Atualizada");
  236 |     await expect(page.getByText("Alterações não salvas")).toBeVisible();
  237 |     await page.getByRole("button", { name: "Salvar" }).click();
  238 | 
  239 |     await expect(page.getByRole("heading", { name: "Primeira Canção Atualizada" })).toBeVisible();
  240 |     await page.reload();
  241 |     await expect(page.getByText("Primeira Canção Atualizada")).toBeVisible();
  242 | 
  243 |     const saved = await page.evaluate(() => {
  244 |       const raw = localStorage.getItem("cifrases:songs:v1");
  245 |       const songs = raw ? JSON.parse(raw) : [];
  246 |       return songs;
  247 |     });
  248 |     expect(saved).toHaveLength(1);
  249 |     expect(saved[0].title).toBe("Primeira Canção Atualizada");
  250 |   });
  251 | 
  252 |   test("warns before discarding unsaved edits", async ({ page }, testInfo) => {
  253 |     await page.goto("/");
  254 |     if (testInfo.project.name === "mobile-chrome") {
  255 |       await page.getByRole("button", { name: "Abrir menu" }).click();
  256 |       await page.locator('button[title="Biblioteca"]').click();
  257 |     }
  258 | 
  259 |     await page.getByRole("button", { name: "Abrir Primeira Canção" }).click();
  260 |     await page.getByRole("button", { name: "Editar" }).click();
  261 |     await page.getByText("Título", { exact: true }).locator("..").getByRole("textbox").fill("Alteração descartada");
  262 |     page.once("dialog", (dialog) => dialog.accept());
  263 |     await page.getByRole("button", { name: "Cancelar" }).click();
  264 | 
  265 |     await expect(page.getByRole("heading", { name: "Primeira Canção" })).toBeVisible();
  266 |     await expect(page.getByText("Alteração descartada")).not.toBeVisible();
  267 | 
  268 |     const saved = await page.evaluate(() => {
  269 |       const raw = localStorage.getItem("cifrases:songs:v1");
  270 |       const songs = raw ? JSON.parse(raw) : [];
  271 |       return songs[0];
  272 |     });
  273 |     expect(saved.title).toBe("Primeira Canção");
  274 |   });
  275 | 
  276 |   test("imports a PDF as a reviewable draft", async ({ page }, testInfo) => {
  277 |     await page.goto("/");
  278 | 
  279 |     if (testInfo.project.name === "mobile-chrome") {
  280 |       await page.getByRole("button", { name: "Abrir menu" }).click();
  281 |       await page.locator('button[title="Biblioteca"]').click();
  282 |     }
  283 | 
  284 |     const importInput = page.locator('input[type="file"][accept*=".pdf"]');
  285 |     const pdf = Buffer.from("%PDF-1.4\n1 0 obj\n<< /Type /Catalog >>\nendobj\n%%EOF");
  286 | 
  287 |     await importInput.setInputFiles({
  288 |       name: "cifra-original.pdf",
  289 |       mimeType: "application/pdf",
  290 |       buffer: pdf,
  291 |     });
  292 | 
  293 |     await expect(page.getByRole("heading", { name: "Cadastrar música" })).toBeVisible();
  294 |     await expect(page.getByText("Arquivo original")).toBeVisible();
  295 |     await expect(page.getByText("cifra-original.pdf")).toBeVisible();
  296 |     await expect(page.getByText("Revisão obrigatória")).toBeVisible();
  297 |     await expect(page.locator('iframe[title="Pré-visualização do arquivo original"]')).toBeVisible();
  298 |   });
```