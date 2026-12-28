# Regras de Mecânica — Hero Siege Season 10 (Fontes Públicas e Lacunas)

Este documento registra as regras aplicadas ao motor de cálculo (`data/calc_engine.js` v7) na versão **1.6.0**, diferenciando o que possui sustentação em fontes públicas da Season 10 do que permanece como premissa do motor ou ajuste manual.

## 1. Mecânicas com evidência pública aplicada na v1.6.0

| Mecânica | Regra aplicada no motor | Temporada / Fontes |
|---|---|---|
| **Critical Strike (Teto e Elegibilidade)** | Teto de **95%** para Critical Strike Chance (`CRIT_CAP_PCT = 95`). Crítico padrão aplica-se a **Basic Attack** e a skills com tag **`Physical`** (ou `damageType: Physical`). Skills elementais/mágicas sem tag Physical não usam o pool de crítico de ataque (apenas `spell_crit_chance` explícito). | Season 10 — documentação comunitária (HS Helper / Namu Wiki / Steam Guides / GraxyGuides). |
| **Ordem de Enhanced Damage** | `Base Weapon Damage × (1 + Enhanced Damage %) + Flat Physical + Skill Flat` calculado antes dos multiplicadores globais (`Attack Damage %`, `Skill Multiplier`, `Synergy`, `Sub-Skill`, `STR`, `Crit`, `Deadly Blow`, `Extra Damage`). | Documentação comunitária de fórmula física (Hero Siege Helper). |
| **Crushing Blow & Armor Break** | Cada stack de Crushing Blow reduz armadura/mitigação física em **10%**, acumulando até **5 stacks (50% máximo)**, somado aditivamente com outras fontes de Armor Break / Ignore Target Defense. Ajustável (0–5 stacks) na aba Config. | Documentação comunitária (Hero Siege Helper / Wiki). |
| **Cooldown & Skill Haste** | Para skills com `cooldown > 0` nos metadados, `effectiveCooldown = cooldown / (1 + CDR / 100)`, limitando a frequência máxima de uso (`1 / effectiveCooldown`). | Metadados públicos de skills + documentação de `stat_cooldown_reduction`. |
| **Projéteis vs. Acertos no alvo** | Quantidade de projéteis nos metadados é exibida apenas como **quantidade emitida (informativa)** e **não** multiplica automaticamente os acertos no mesmo alvo. Acertos por uso seguem a ordem: ajuste manual por ID → valor documentado → padrão assumido `1`. | Regra de projeto para evitar superestimativa de DPS em skills shotgun/multi-projétil. |

## 2. Mecânicas pendentes / premissas do motor (sem evidência pública suficiente para S10)

- **Curva exata de frame-breakpoints de IAS e FCR na Season 10:** não há tabela oficial pública de frames por classe na S10. O motor usa escalonamento contínuo linear (`APS × (1 + IAS%)` e `1.4 × (1 + FCR%)`) identificado como premissa do motor.
- **Uptime e duração interna de buffs temporários e procs por item:** varia conforme encontro, densidade de monstros e rotação; permanece sob controle manual na aba **Config** e nos **Perfis de Encontro**.
- **Fórmula oficial exata de mitigação de Armor por nível de monstro no eHP:** mantida a estimativa `Armor / (Armor + 3500)` com teto de 75%, exibida em Calcs com eHP separado por tipo de dano (Physical + 5 elementos) e identificada como *Premissa do motor*.
- **Valores exatos de mitigação física e resistência elemental dos monstros/bosses:** os presets (`Normal`, `Elite`, `Act Boss`, `Uber Boss`) são identificados como **estimativas** e podem ser sobrescritos manualmente por elemento na aba **Config**.
