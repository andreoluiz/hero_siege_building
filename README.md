# Hero Siege Building

Planejador de builds desktop estilo **Path of Building** para **Hero Siege (2.0+ / Season 10)** construído em Electron.

## Recursos
- **24 Classes** com suas 2 árvores de skills oficiais + sub-skills (`atlas_skills.webp`).
- **Incarnation Tree (2.134 nós)** e **Ether Tree (566 nós)** interativas em Canvas 60fps com sprites reais.
- **Gear & Charms Paperdoll** com 775 itens, 167 relíquias, 63 augments, sliders de rolls, Star Leveling (`0★–5★`) e Sockets.
- **Motor de Cálculo PoB v4** cobrindo todos os 218 stat IDs do jogo (5 resistências, DPS estimado, eHP, Armor, Summoned, etc.).
- **Codex** integrado (100 Runewords, 62 Chaves com ícones, 167 Relíquias, 63 Augments, 48 Bosses & Drops e Loot Filters).
- **Importar / Exportar** builds (incluindo códigos do Planner do MisterSleepyCat).

## Como rodar e empacotar
```bash
npm ci
npm start       # Abre o app em modo desktop
npm run build   # Gera o instalador Windows (.exe) em dist/
```

No Ubuntu ou Debian de 64 bits (amd64), gere e instale o pacote Linux:

```bash
npm run build:linux
sudo apt install ./dist/hero-siege-building_1.4.0_amd64.deb
```

Depois, abra **Hero Siege Building** pelo menu de aplicativos. No Linux, use **Check Update** e **Baixar e Atualizar** para abrir o pacote da nova versão no instalador do sistema. Confirme a instalação e reabra o app.
