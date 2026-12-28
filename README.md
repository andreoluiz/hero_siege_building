# Hero Siege Building

Planejador de builds desktop estilo **Path of Building** para **Hero Siege (2.0+ / Season 10)** construído em Electron.

## Recursos (v1.6.0)
- **24 Classes** com suas 2 árvores de skills oficiais + sub-skills visuais em pentagrama (`atlas_skills.webp`).
- **Incarnation Tree (2.134 nós)** e **Ether Tree (566 nós)** interativas em Canvas 60fps com suporte a **Tema Escuro e Claro**.
- **Preferências persistentes:** **Tema Escuro / Claro** e idioma **Português (Brasil) / English** em toda a interface.
- **DPS, Alvo & Calcs (v1.6.0):** ajuste de **Acertos no alvo por uso** por skill (inclusive fracionários e `0` = `0` DPS), **Perfis de Encontro** (`Farm`, `Chefe`, `Uber`), overrides manuais de mitigação física e resistência por elemento, regras de **Season 10** (crítico com teto 95% e elegibilidade Physical, ordem de Enhanced Damage, Crushing Blow até 5 stacks), eHP por tipo de dano e origem de cada modificador (`Documentado`, `Manual`, `Premissa`).
- **Gear, Prévia, Ordenação, Filtros, Conjuntos, Lote & Histórico:** prévia lateral completa (`Atual / Com a troca / Diferença` + fontes alteradas ao clicar + rolls/estrelas editáveis), ordenação por Nome / Nível / Impacto, filtros combináveis pós-troca, conjuntos de equipamento compartilhando classe/skills/árvores, trocas em lote simuladas juntas e **Desfazer / Refazer** (`Ctrl+Z` / `Ctrl+Y`).
- **Comparação de Builds:** compare duas builds salvas lado a lado no mesmo cenário de alvo.
- **Codex** integrado (100 Runewords, 62 Chaves com ícones, 167 Relíquias, 63 Augments, Bosses & Drops e Loot Filters).
- **Documentação de mecânicas S10:** veja [MECHANICS_S10.md](MECHANICS_S10.md).

## Como rodar, testar e empacotar
```bash
npm ci
npm test        # Roda os testes de regressão do motor e preferências
npm start       # Abre o app em modo desktop
npm run build   # Gera o instalador Windows (.exe) em dist/
```

No Ubuntu ou Debian de 64 bits (amd64), gere e instale o pacote Linux:

```bash
npm run build:linux
sudo apt install ./dist/hero-siege-building_1.6.0_amd64.deb
```

Depois, abra **Hero Siege Building** pelo menu de aplicativos. No Linux, use **Check Update** e **Baixar e Atualizar** para abrir o pacote da nova versão no instalador do sistema. Confirme a instalação e reabra o app.
