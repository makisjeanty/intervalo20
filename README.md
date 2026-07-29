# 🧊 Controle de Degelo & Câmara Fria (Art. 253 CLT)

Sistema especializado para gestão e monitoramento em tempo real de operadores em **Câmara Fria (Resfriados e Congelados)**, em conformidade com o **Artigo 253 da CLT** para o turno das **20:10 às 05:35**.

## 🎯 Regras da Jornada & Funcionalidades

- ❄️ **Trabalho Contínuo em Câmara Fria (Máx. 1h40m)**:
  - Rastreamento progressivo em tempo real do tempo contínuo exposto ao frio.
  - **Alerta Automático**: Ao completar 1h40 (100 min) de trabalho, o sistema gera alerta visual e sonoro para o operador obrigatoriamente ir ao degelo.
- 🔥 **Pausas de Degelo (20 Minutos - 3x por Turno)**:
  - Controle de até 3 pausas de degelo por turno (`1º Degelo`, `2º Degelo`, `3º Degelo`).
  - Alerta caso o tempo em degelo ultrapasse os 20 minutos estipulados.
- 🍽️ **Intervalo de Refeição (1h15m)**:
  - Controle do intervalo principal da jornada (75 minutos).
- 📊 **Dashboard do Turno (20:10 - 05:35)**:
  - Total de Operadores, em Câmara Fria, em Degelo, em Refeição e Alertas de Ação (1h40 no frio atingido ou degelo estourado).
- 📥 **Relatório CSV em Conformidade com a CLT**:
  - Exportação completa em formato `.csv` com cabeçalho UTF-8 (compatível com Excel) contendo horários de entrada, degelos 1, 2, 3 e refeição.
- 🌙 **Dark & Light Mode**:
  - Interface com suporte a tema claro e escuro.

## 📁 Estrutura do Projeto

```
intervalo20/
├── index.html      # Estrutura HTML5 com cards de operadores e escala do turno
├── style.css       # Estilos com alertas visuais (1h40 frio, degelo, refeição e temas)
├── app.js          # Lógica completa do Art. 253 CLT (1h40 trabalho / 20m degelo / 1h15 refeição)
└── README.md       # Documentação do projeto
```

## 🛠️ Tecnologias

- HTML5
- CSS3 (Variáveis CSS, Flexbox/Grid, Dark Mode e Animações)
- JavaScript Vanilla (ES6+, LocalStorage e Temporizadores em Tempo Real)
