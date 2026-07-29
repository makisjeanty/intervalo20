# 📘 Manual do Gestor - Controle de Degelo & Câmara Fria (Art. 253 CLT)

Bem-vindo ao **Guia Prático do Gestor/Líder**. Este manual foi criado para explicar passo a passo, de forma simples e direta, como utilizar o sistema de controle de degelo e intervalos em câmara fria, mesmo sem experiência prévia com tecnologia.

---

## 🎯 Para que serve este sistema?

Em ambientes de **câmara fria (resfriados e congelados)**, a legislação trabalhista brasileira (**Artigo 253 da CLT**) determina que o trabalhador precisa fazer pausas periódicas para **recuperação térmica** (chamadas de **degelo**).

Este sistema serve para o Líder/Supervisor:
1. **Controlar o tempo contínuo** que cada operador fica dentro do frio.
2. **Cronometrar os 20 minutos de degelo** (são 3 degelos por turno).
3. **Controlar a pausa de refeição** (1 hora e 15 minutos).
4. **Gerar um relatório em planilha (CSV)** ao final do turno para prestação de contas e fiscalização.

---

## 🌐 Como Acessar o Sistema

Você pode acessar o sistema de qualquer computador, tablet ou celular:

- 🔗 **Pela Internet**: Acesse [https://intervalo20.netlify.app/](https://intervalo20.netlify.app/)
- 💻 **No Computador sem Internet**: Basta dar dois cliques no arquivo `index.html` na pasta do sistema.

---

## 🧭 Conhecendo o Menu Lateral (Como Navegar)

No canto esquerdo da tela existe um **Menu Lateral** com 4 seções principais:

### 1. 📊 Dashboard & Operação (Sua tela do dia a dia)
É onde você acompanha os funcionários em tempo real durante o turno das **20h10 às 05h35**. Mostra os cronômetros rodando, os botões para iniciar degelos e os alertas de tempo.

### 2. 👥 Gestão da Equipe
Permite cadastrar novos operadores, editar nome/setor ou remover quem saiu da escala.

### 3. 📜 Histórico & Relatórios
Onde ficam gravados todos os degelos finalizados na noite. É aqui que você clica para **baixar a planilha em Excel (CSV)**.

### 4. ⚙️ Configurações
Exibe as regras do turno e os artigos da lei para consulta rápida.

---

## 🔄 Passo a Passo da Rotina Operacional (Do início ao fim do turno)

### 📋 Passo 1: Antes de começar o turno (Cadastrar a Equipe)
1. No menu lateral, clique em **"📊 Dashboard & Operação"** ou **"👥 Gestão da Equipe"**.
2. Clique no botão azul **"+ Novo Operador"**.
3. Digite o **Nome do Funcionário** (ex: *Carlos Eduardo*).
4. Selecione o **Setor** (ex: *Câmara Congelados*).
5. Clique em **"Salvar Operador"**.
   *Pronto! O funcionário entra na escala e o cronômetro de tempo na câmara fria começa a contar.*

---

### 🔥 Passo 2: Iniciar a Pausa de Degelo (20 Minutos)
Quando o funcionário for sair da câmara fria para fazer o degelo:
1. Localize o cartão com o nome do funcionário no Dashboard.
2. Clique no botão alaranjado **"🔥 Degelo (20m)"**.
3. O sistema inicia o cronômetro do degelo (`1º Degelo`, `2º Degelo`, etc.).

> 💡 **Nota de Flexibilidade**: O funcionário pode fazer o degelo a qualquer momento (seja com 50 min, 1h20 ou 1h40 de trabalho). O botão fica sempre livre para o líder acionar quando o funcionário for iniciar a pausa.

---

### ⏳ Passo 3: Acompanhando os Alertas do Cronômetro
O sistema usa cores intuitivas para facilitar o visual do líder:

- 🟦 **Card Azul (`❄️ Em Câmara Fria`)**: O funcionário está trabalhando no frio dentro do tempo normal.
- 🟧 **Card Laranja (`⚠️ >1H40 NO FRIO`)**: O funcionário atingiu 1h40 de trabalho contínuo no frio. É uma sugestão para ele ir fazer o degelo assim que concluir a tarefa atual.
- 🟨 **Card Amarelo (`🔥 Em Degelo`)**: O funcionário está na pausa de degelo (20 min).
- 🚨 **Card Vermelho (`🚨 DEGELO EXCEDIDO`)**: O funcionário já passou dos 20 minutos de degelo e ainda não retornou.

---

### 🛑 Passo 4: Concluir o Degelo (Quando o funcionário retornar)
Quando o funcionário voltar do degelo para a câmara fria:
1. O líder clica no botão vermelho **"🛑 Concluir e Retornar ao Frio"** no cartão do funcionário.
2. O sistema encerra o degelo, grava o **tempo exato que o funcionário ficou fora** e reinicia o contador de tempo de câmara fria para a próxima etapa.

> ⚠️ **Importante**: Se o funcionário atrasar e ficar 24 minutos no degelo, **o relógio não para**. O líder clica no botão quando ele voltar, e os 24 minutos reais serão gravados na planilha.

---

### 🍽️ Passo 5: Intervalo de Refeição (1h15m)
Na hora do almoço/janta (intervalo de 1 hora e 15 minutos):
1. Clique no botão roxo **"🍽️ Refeição (1h15)"**.
2. Quando o funcionário retornar, clique em **"🛑 Concluir e Retornar ao Frio"**.

---

### 📥 Passo 6: Final do Turno (Baixar Relatório em Planilha)
Ao término do turno (às 05h35):
1. No menu lateral, clique em **"📜 Histórico & Relatórios"**.
2. Clique no botão azul **"📥 Exportar Relatório CSV"**.
3. O sistema baixará um arquivo `.csv` que abre diretamente no Microsoft Excel ou Google Sheets com todos os horários e degelos comprovados do dia.

---

## ❓ Perguntas Frequentes & Dúvidas Comuns (FAQ)

#### 1. "E se eu fechar a página da internet ou desligar o computador sem querer?"
Não se preocupe! Todos os dados são salvos continuamente no seu computador. Quando você abrir a página de novo, os funcionários e os relógios estarão exatamente no mesmo ponto.

#### 2. "O degelo tem que ser obrigatoriamente de 1h40 em 1h40?"
Não. A operação é flexível. O funcionário pode ir ao degelo quando for conveniente para a produção. O aviso de 1h40 é apenas um alerta sugestivo da legislação.

#### 3. "Posso usar no meu celular?"
Sim! A página se adapta perfeitamente a telas de celular. No celular, clique no ícone de **três listrinhas (≡)** no topo superior esquerdo para abrir o menu.

#### 4. "Como alterar o tema para modo escuro (Dark Mode)?"
Basta clicar no botão **"🌙 Modo Escuro"** no final do menu lateral. É ideal para turnos noturnos, pois reduz o cansaço visual da tela.

---

**Desenvolvido para gestão simples, rápida e em conformidade com o Artigo 253 da CLT.**
