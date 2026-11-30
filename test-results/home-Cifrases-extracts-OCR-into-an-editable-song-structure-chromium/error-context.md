# Instructions

- Following Playwright test failed.
- Explain why, be concise, respect Playwright best practices.
- Provide a snippet of code with the fix, if possible.

# Test info

- Name: home.spec.ts >> Cifrases >> extracts OCR into an editable song structure
- Location: tests/e2e/home.spec.ts:300:7

# Error details

```
Error: expect(locator).toBeVisible() failed

Locator: getByText(/OCR concluído/)
Expected: visible
Timeout: 90000ms
Error: element(s) not found

Call log:
  - Expect "toBeVisible" getByText(/OCR concluído/) with timeout 90000ms
  - waiting for getByText(/OCR concluído/)

```

```yaml
- main:
  - complementary:
    - button "Expandir menu"
    - button "Nova música"
    - navigation "Navegação principal":
      - button "Biblioteca"
      - button "Repertórios"
      - button "Editor"
      - button "Apresentação"
      - button "Configurações"
  - text: cifra-ocr 1 músicas
  - paragraph: Editor
  - heading "Cadastrar música" [level=1]
  - paragraph: Preencha os dados e monte a estrutura da música antes de salvar.
  - status: Autosave local ativo durante a edição.
  - button "Cancelar"
  - button "Salvar"
  - paragraph: Arquivo original
  - paragraph: cifra-ocr.png · 0.05 MB
  - text: Revisão obrigatória
  - img "Pré-visualização de cifra-ocr.png"
  - paragraph: A imagem/PDF é apenas a fonte original. O conteúdo extraído deverá ser revisado antes da publicação.
  - text: Título
  - textbox "Título": cifra-ocr
  - text: Artista
  - textbox "Artista"
  - text: Categoria
  - textbox "Categoria"
  - text: Tonalidade
  - textbox "Tonalidade"
  - text: BPM
  - spinbutton "BPM"
  - paragraph: Extração inteligente
  - paragraph: Reconhece o texto localmente e organiza seções e linhas para revisão.
  - button "Extrair com OCR"
  - alert: Não foi possível executar o OCR.
  - paragraph: Áudio
  - paragraph: Arquivo associado à música para reprodução local.
  - text: Anexar áudio
  - button "Tipo da seção 1": Verso
  - textbox "Nome da seção 1": Verso
  - text: "#1"
  - button "Mover seção 1 para cima" [disabled]
  - button "Mover seção 1 para baixo" [disabled]
  - button "Remover seção 1" [disabled]
  - textbox "Letra da linha 1 da seção 1":
    - /placeholder: Letra
  - textbox "Acordes da linha 1 da seção 1":
    - /placeholder: G@0 C@20 D@35
  - button "Mover linha 1 para cima" [disabled]
  - button "Mover linha 1 para baixo" [disabled]
  - button "Remover linha 1 da seção 1"
  - button "Linha"
  - paragraph: Timeline visual
  - paragraph: Ajuste eventos em milissegundos, BPM e compasso. Eventos são ordenados pela posição temporal.
  - text: BPM
  - spinbutton "BPM da timeline": "120"
  - text: Compasso
  - combobox "Fórmula de compasso":
    - option "2/4"
    - option "3/4"
    - option "4/4" [selected]
    - option "6/8"
  - paragraph: Nenhum evento criado.
  - button "Adicionar evento à timeline": Adicionar evento...
  - button "Seção"
  - button "Timeline inicial"
- alert
```

# Test source

```ts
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
  299 | 
  300 |   test("extracts OCR into an editable song structure", async ({ page }, testInfo) => {
  301 |     test.setTimeout(120000);
  302 |     await page.goto("/");
  303 | 
  304 |     if (testInfo.project.name === "mobile-chrome") {
  305 |       await page.getByRole("button", { name: "Abrir menu" }).click();
  306 |       await page.locator('button[title="Biblioteca"]').click();
  307 |     }
  308 | 
  309 |     const pngDataUrl = await page.evaluate(() => {
  310 |       const canvas = document.createElement("canvas");
  311 |       canvas.width = 1600;
  312 |       canvas.height = 500;
  313 |       const context = canvas.getContext("2d");
  314 |       if (!context) throw new Error("Canvas indisponível");
  315 |       context.fillStyle = "white";
  316 |       context.fillRect(0, 0, canvas.width, canvas.height);
  317 |       context.fillStyle = "black";
  318 |       context.font = "bold 72px Arial";
  319 |       context.fillText("REFRAO", 100, 130);
  320 |       context.font = "bold 48px Arial";
  321 |       context.fillText("C      G      Am      F", 100, 205);
  322 |       context.font = "56px Arial";
  323 |       context.fillText("Quando voce chegou", 100, 300);
  324 |       context.fillText("Eu pude cantar", 100, 350);
  325 |       return canvas.toDataURL("image/png");
  326 |     });
  327 | 
  328 |     const importInput = page.locator('input[type="file"][accept*=".pdf"]');
  329 |     await importInput.setInputFiles({
  330 |       name: "cifra-ocr.png",
  331 |       mimeType: "image/png",
  332 |       buffer: Buffer.from(pngDataUrl.split(",")[1] ?? "", "base64"),
  333 |     });
  334 | 
  335 |     await expect(page.getByRole("heading", { name: "Cadastrar música" })).toBeVisible();
  336 |     await page.getByRole("button", { name: "Extrair com OCR" }).click();
  337 | 
> 338 |     await expect(page.getByText(/OCR concluído/)).toBeVisible({ timeout: 90000 });
      |                                                   ^ Error: expect(locator).toBeVisible() failed
  339 |     await expect(page.getByText(/Confiança média:/)).toBeVisible();
  340 |     await expect(page.getByRole("textbox", { name: /Letra da linha 1 da seção 1/ })).not.toHaveValue("");
  341 |     const chordField = page.getByRole("textbox", { name: /Acordes da linha 1 da seção 1/ });
  342 |     await expect(chordField).toHaveValue(/C@/);
  343 |     const chordValue = await chordField.inputValue();
  344 |     expect(chordValue.split(/\s+/).filter(Boolean).length).toBeGreaterThanOrEqual(2);
  345 |     expect(chordValue).toMatch(/(?:C|G|Am|F|F#m|Dm|E|A|D)@\d+/);
  346 |   });
  347 | 
  348 |   test("imports a validated image as a reviewable draft", async ({ page }, testInfo) => {
  349 |     await page.goto("/");
  350 | 
  351 |     if (testInfo.project.name === "mobile-chrome") {
  352 |       await page.getByRole("button", { name: "Abrir menu" }).click();
  353 |       await page.locator('button[title="Biblioteca"]').click();
  354 |     }
  355 | 
  356 |     const importInput = page.locator('input[type="file"][accept*=".pdf"]');
  357 |     await expect(importInput).toHaveCount(1);
  358 | 
  359 |     const png = Buffer.from(
  360 |       "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=",
  361 |       "base64",
  362 |     );
  363 |     await importInput.setInputFiles({
  364 |       name: "cifra-original.png",
  365 |       mimeType: "image/png",
  366 |       buffer: png,
  367 |     });
  368 | 
  369 |     await expect(page.getByRole("heading", { name: "Cadastrar música" })).toBeVisible();
  370 |     await expect(page.getByText("Arquivo original")).toBeVisible();
  371 |     await expect(page.getByText("cifra-original.png")).toBeVisible();
  372 |     await expect(page.getByText("Revisão obrigatória")).toBeVisible();
  373 |     await expect(page.getByText("A imagem/PDF é apenas a fonte original. O conteúdo extraído deverá ser revisado antes da publicação.")).toBeVisible();
  374 |     await expect(page.locator('img[alt="Pré-visualização de cifra-original.png"]')).toBeVisible();
  375 | 
  376 |     const draft = await page.evaluate(() => {
  377 |       const raw = localStorage.getItem("cifrases:editor-autosave:v1");
  378 |       return raw ? JSON.parse(raw) : null;
  379 |     });
  380 |     expect(draft.song.media.original.mimeType).toBe("image/png");
  381 |     expect(draft.song.media.original.name).toBe("cifra-original.png");
  382 | 
  383 |     await page.getByRole("textbox", { name: "Letra da linha 1 da seção 1" }).fill("Conteúdo revisado");
  384 |     await expect(page.getByText("Alterações não salvas")).toBeVisible();
  385 |     await page.waitForTimeout(800);
  386 | 
  387 |     const autosave = await page.evaluate(() => {
  388 |       const raw = localStorage.getItem("cifrases:editor-autosave:v1");
  389 |       return raw ? JSON.parse(raw) : null;
  390 |     });
  391 |     expect(autosave.song.media.original.mimeType).toBe("image/png");
  392 |     expect(autosave.song.media.original.name).toBe("cifra-original.png");
  393 | 
  394 |     await page.getByRole("button", { name: "Salvar" }).click();
  395 |     await expect(page.getByRole("heading", { name: "cifra-original" })).toBeVisible();
  396 | 
  397 |     const saved = await page.evaluate(() => {
  398 |       const raw = localStorage.getItem("cifrases:songs:v1");
  399 |       const songs = raw ? JSON.parse(raw) : [];
  400 |       return songs[0];
  401 |     });
  402 |     expect(saved.media.original.mimeType).toBe("image/png");
  403 |     expect(saved.media.original.name).toBe("cifra-original.png");
  404 |   });
  405 | 
  406 |   test("rejects an invalid original file without creating a draft", async ({ page }, testInfo) => {
  407 |     await page.goto("/");
  408 | 
  409 |     if (testInfo.project.name === "mobile-chrome") {
  410 |       await page.getByRole("button", { name: "Abrir menu" }).click();
  411 |       await page.locator('button[title="Biblioteca"]').click();
  412 |     }
  413 | 
  414 |     const importInput = page.locator('input[type="file"][accept*=".pdf"]');
  415 |     await importInput.setInputFiles({
  416 |       name: "cifra.png",
  417 |       mimeType: "image/png",
  418 |       buffer: Buffer.from("<script>alert(1)</script>"),
  419 |     });
  420 | 
  421 |     await expect(page.getByText("O conteúdo do arquivo não corresponde a um formato suportado.")).toBeVisible();
  422 |     await expect(page.getByRole("heading", { name: "Suas músicas" })).toBeVisible();
  423 | 
  424 |     const songs = await page.evaluate(() => {
  425 |       const raw = localStorage.getItem("cifrases:songs:v1");
  426 |       return raw ? JSON.parse(raw) : [];
  427 |     });
  428 |     expect(songs).toHaveLength(1);
  429 |     expect(songs[0].title).toBe("Primeira Canção");
  430 |   });
  431 | 
  432 |   test("creates a song with an automatic slug", async ({ page }, testInfo) => {
  433 |     await page.goto("/");
  434 | 
  435 |     if (testInfo.project.name === "mobile-chrome") {
  436 |       await page.getByRole("button", { name: "Abrir menu" }).click();
  437 |     }
  438 | 
```