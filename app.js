// ============================================
// CONTROLE DE DEGELO & CÂMARA FRIA (ART. 253 CLT - COM SIDEBAR)
// ============================================

const TARGET_COLD_REC_SECONDS = 100 * 60; // 1h40m = 6000s (Sugestão de Degelo)
const DEGELO_TARGET_SECONDS = 20 * 60;   // 20m = 1200s (Limite padrão do Degelo)
const REFEICAO_TARGET_SECONDS = 75 * 60; // 1h15m = 4500s (Limite da Refeição)

// Estado Global da Aplicação
let app = {
    funcionarios: [],
    historico: [],
    tema: 'light',
    activeView: 'dashboard',
    modalIntervaloFuncId: null,
    confirmCallback: null
};

// ============================================
// INICIALIZAÇÃO
// ============================================

document.addEventListener('DOMContentLoaded', () => {
    carregarDados();
    inicializarEventos();
    atualizarDashboard();
    atualizarRelogio();

    // Loop global de atualização em tempo real (1 segundo)
    setInterval(() => {
        atualizarRelogio();
        atualizarTimersEmTempoReal();
        atualizarDashboard();
    }, 1000);
});

// ============================================
// CARREGAR E SALVAR DADOS
// ============================================

function carregarDados() {
    const temaSalvo = localStorage.getItem('sistemaintervalo_tema') || 'light';
    definirTema(temaSalvo);

    const viewSalva = localStorage.getItem('sistemaintervalo_view') || 'dashboard';
    navegarParaView(viewSalva);

    const dadosArmazenados = localStorage.getItem('sistemaintervalo_camara');
    
    if (dadosArmazenados) {
        try {
            const dados = JSON.parse(dadosArmazenados);
            app.funcionarios = dados.funcionarios || [];
            app.historico = dados.historico || [];
        } catch (e) {
            console.error('Erro ao ler localStorage', e);
        }
    } else {
        const agoraIso = new Date().toISOString();
        app.funcionarios = [
            {
                id: 1,
                nome: 'Carlos Eduardo',
                setor: 'Câmara Congelados',
                status: 'camara',
                tempoTrabalhoInicio: agoraIso,
                pausaInicio: null,
                degelosConcluidos: 0,
                refeicaoConcluida: false
            },
            {
                id: 2,
                nome: 'Roberto Alves',
                setor: 'Câmara Resfriados',
                status: 'camara',
                tempoTrabalhoInicio: agoraIso,
                pausaInicio: null,
                degelosConcluidos: 1,
                refeicaoConcluida: false
            },
            {
                id: 3,
                nome: 'Mariana Lima',
                setor: 'Expedição Fria',
                status: 'camara',
                tempoTrabalhoInicio: agoraIso,
                pausaInicio: null,
                degelosConcluidos: 2,
                refeicaoConcluida: true
            }
        ];
        salvarDados();
    }
    
    atualizarOpcoesSetor();
    renderizarFuncionarios();
    renderizarTabelaEquipe();
    renderizarHistorico();
}

function salvarDados() {
    const dados = {
        funcionarios: app.funcionarios,
        historico: app.historico
    };
    localStorage.setItem('sistemaintervalo_camara', JSON.stringify(dados));
}

// ============================================
// NAVEGAÇÃO SIDEBAR & VIEWS
// ============================================

function navegarParaView(viewId) {
    app.activeView = viewId;
    localStorage.setItem('sistemaintervalo_view', viewId);

    // Atualizar botões da sidebar
    document.querySelectorAll('.sidebar-nav .nav-item').forEach(btn => {
        if (btn.getAttribute('data-view') === viewId) {
            btn.classList.add('active');
        } else {
            btn.classList.remove('active');
        }
    });

    // Alternar exibição das views
    document.querySelectorAll('.app-view').forEach(view => {
        if (view.id === `view-${viewId}`) {
            view.classList.add('active');
        } else {
            view.classList.remove('active');
        }
    });

    // Fechar sidebar mobile se aberta
    fecharSidebarMobile();

    // Re-renderizar dados específicos da aba
    if (viewId === 'equipe') renderizarTabelaEquipe();
    if (viewId === 'historico') renderizarHistorico();
}

function abrirSidebarMobile() {
    document.getElementById('sidebar').classList.add('open');
    document.getElementById('sidebarOverlay').classList.add('active');
}

function fecharSidebarMobile() {
    document.getElementById('sidebar').classList.remove('open');
    document.getElementById('sidebarOverlay').classList.remove('active');
}

// ============================================
// EVENTOS E EVENT LISTENERS
// ============================================

function inicializarEventos() {
    // Navegação Sidebar
    document.querySelectorAll('.sidebar-nav .nav-item').forEach(btn => {
        btn.addEventListener('click', () => {
            const viewTarget = btn.getAttribute('data-view');
            navegarParaView(viewTarget);
        });
    });

    // Toggle Sidebar Mobile
    document.getElementById('btnMobileMenuToggle').addEventListener('click', abrirSidebarMobile);
    document.getElementById('sidebarOverlay').addEventListener('click', fecharSidebarMobile);

    // Alternar Tema
    document.getElementById('btnThemeToggle').addEventListener('click', () => {
        const novoTema = app.tema === 'light' ? 'dark' : 'light';
        definirTema(novoTema);
    });

    // Abrir Modal de Adicionar Funcionário
    document.getElementById('btnAdicionarFuncionario').addEventListener('click', () => abrirModalOperador());
    document.getElementById('btnNovoOperadorEquipe').addEventListener('click', () => abrirModalOperador());

    // Fechar Modal
    document.getElementById('btnFecharModal').addEventListener('click', () => fecharModal('modalAdicionarFuncionario'));
    document.getElementById('btnCancelar').addEventListener('click', () => fecharModal('modalAdicionarFuncionario'));

    // Submit Formulário Operador (Adicionar / Editar)
    document.getElementById('formAdicionarFuncionario').addEventListener('submit', (e) => {
        e.preventDefault();
        salvarOperador();
    });

    // Filtros
    document.getElementById('inputBusca').addEventListener('input', renderizarFuncionarios);
    document.getElementById('selectFiltroSetor').addEventListener('change', renderizarFuncionarios);

    // Modal de Intervalo
    document.getElementById('btnFecharModalIntervalo').addEventListener('click', () => fecharModal('modalControlarIntervalo'));
    document.getElementById('btnFecharIntervalo').addEventListener('click', () => fecharModal('modalControlarIntervalo'));
    
    document.getElementById('btnFinalizarIntervalo').addEventListener('click', () => {
        if (app.modalIntervaloFuncId) {
            finalizarPausa(app.modalIntervaloFuncId);
            fecharModal('modalControlarIntervalo');
        }
    });

    // Ações do Histórico
    document.getElementById('btnExportarCSV').addEventListener('click', exportarCSV);
    document.getElementById('btnLimparHistorico').addEventListener('click', solicitarLimpezaHistorico);

    // Modal Confirm
    document.getElementById('btnFecharConfirm').addEventListener('click', () => fecharModal('modalConfirmacao'));
    document.getElementById('btnConfirmCancelar').addEventListener('click', () => fecharModal('modalConfirmacao'));
    document.getElementById('btnConfirmOk').addEventListener('click', () => {
        if (typeof app.confirmCallback === 'function') {
            app.confirmCallback();
        }
        fecharModal('modalConfirmacao');
    });

    document.querySelectorAll('.modal').forEach(modal => {
        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                fecharModal(modal.id);
            }
        });
    });
}

// ============================================
// TEMAS, TOASTS E MODAIS
// ============================================

function definirTema(tema) {
    app.tema = tema;
    document.documentElement.setAttribute('data-theme', tema);
    localStorage.setItem('sistemaintervalo_tema', tema);

    const icon = document.getElementById('themeIcon');
    const text = document.getElementById('themeText');
    if (tema === 'dark') {
        icon.textContent = '☀️';
        text.textContent = 'Modo Claro';
    } else {
        icon.textContent = '🌙';
        text.textContent = 'Modo Escuro';
    }
}

function mostrarToast(mensagem, tipo = 'success') {
    const container = document.getElementById('toastContainer');
    const toast = document.createElement('div');
    toast.className = `toast toast-${tipo}`;
    
    let icone = '✅';
    if (tipo === 'warning') icone = '⚠️';
    if (tipo === 'danger') icone = '🚨';

    toast.innerHTML = `<span>${icone}</span> <span>${mensagem}</span>`;
    container.appendChild(toast);

    setTimeout(() => {
        if (toast.parentNode) {
            toast.parentNode.removeChild(toast);
        }
    }, 4000);
}

function abrirModal(modalId) {
    const modal = document.getElementById(modalId);
    modal.classList.add('active');
    modal.setAttribute('aria-hidden', 'false');
}

function fecharModal(modalId) {
    const modal = document.getElementById(modalId);
    modal.classList.remove('active');
    modal.setAttribute('aria-hidden', 'true');
    if (modalId === 'modalControlarIntervalo') {
        app.modalIntervaloFuncId = null;
    }
}

function abrirConfirmacao(titulo, mensagem, callback) {
    document.getElementById('modalConfirmTitulo').textContent = titulo;
    document.getElementById('modalConfirmMensagem').textContent = mensagem;
    app.confirmCallback = callback;
    abrirModal('modalConfirmacao');
}

// ============================================
// GERENCIAMENTO DA EQUIPE (CADASTRO E EDIÇÃO)
// ============================================

function abrirModalOperador(editId = null) {
    document.getElementById('inputEditId').value = editId || '';
    const tituloModal = document.getElementById('modalTituloOperador');
    const nomeInput = document.getElementById('inputNome');
    const setorInput = document.getElementById('inputSetor');

    if (editId) {
        const func = app.funcionarios.find(f => f.id === editId);
        if (func) {
            tituloModal.textContent = `Editar Operador - ${func.nome}`;
            nomeInput.value = func.nome;
            setorInput.value = func.setor;
        }
    } else {
        tituloModal.textContent = 'Novo Operador de Câmara Fria';
        nomeInput.value = '';
        setorInput.value = 'Câmara Congelados';
    }

    abrirModal('modalAdicionarFuncionario');
    nomeInput.focus();
}

function salvarOperador() {
    const editId = document.getElementById('inputEditId').value;
    const nomeInput = document.getElementById('inputNome');
    const setorInput = document.getElementById('inputSetor');

    const nome = nomeInput.value.trim();
    const setor = setorInput.value.trim();

    if (!nome || !setor) {
        mostrarToast('Por favor, preencha nome e setor.', 'warning');
        return;
    }

    if (editId) {
        // Editar existente
        const func = app.funcionarios.find(f => f.id === Number(editId));
        if (func) {
            func.nome = nome;
            func.setor = setor;
            mostrarToast(`Dados de "${nome}" atualizados!`, 'success');
        }
    } else {
        // Cadastrar novo
        const agoraIso = new Date().toISOString();
        const novoOperador = {
            id: Date.now(),
            nome,
            setor,
            status: 'camara',
            tempoTrabalhoInicio: agoraIso,
            pausaInicio: null,
            degelosConcluidos: 0,
            refeicaoConcluida: false
        };
        app.funcionarios.push(novoOperador);
        mostrarToast(`Operador "${nome}" cadastrado na escala!`, 'success');
    }

    salvarDados();
    fecharModal('modalAdicionarFuncionario');

    atualizarOpcoesSetor();
    renderizarFuncionarios();
    renderizarTabelaEquipe();
    atualizarDashboard();
}

function atualizarOpcoesSetor() {
    const select = document.getElementById('selectFiltroSetor');
    const valorAtual = select.value;

    const setores = Array.from(new Set(app.funcionarios.map(f => f.setor))).filter(Boolean).sort();

    select.innerHTML = '<option value="">Todos os Setores</option>' +
        setores.map(s => `<option value="${s}">${s}</option>`).join('');

    select.value = valorAtual;
}

function renderizarTabelaEquipe() {
    const tbody = document.getElementById('tabelaEquipeBody');
    if (!tbody) return;

    if (app.funcionarios.length === 0) {
        tbody.innerHTML = '<tr><td colspan="6" class="empty-state">Nenhum operador cadastrado.</td></tr>';
        return;
    }

    tbody.innerHTML = app.funcionarios.map(func => {
        let statusBadge = '<span class="status-badge status-badge-cold">❄️ Em Câmara Fria</span>';
        if (func.status === 'degelo') statusBadge = '<span class="status-badge status-badge-degelo">🔥 Em Degelo</span>';
        if (func.status === 'refeicao') statusBadge = '<span class="status-badge status-badge-refeicao">🍽️ Em Refeição</span>';

        return `
            <tr>
                <td><strong>${escapeHtml(func.nome)}</strong></td>
                <td>${escapeHtml(func.setor)}</td>
                <td>${statusBadge}</td>
                <td><strong>${func.degelosConcluidos || 0} / 3</strong> Concluídos</td>
                <td>${func.refeicaoConcluida ? '<span style="color:var(--success-text);font-weight:bold;">✓ Concluída</span>' : 'Pendente'}</td>
                <td>
                    <button class="btn btn-secondary btn-sm" onclick="abrirModalOperador(${func.id})">✏️ Editar</button>
                    <button class="btn btn-danger-outline btn-sm" onclick="solicitarExclusaoFuncionario(${func.id})">🗑️ Excluir</button>
                </td>
            </tr>
        `;
    }).join('');
}

function renderizarFuncionarios() {
    const lista = document.getElementById('funcionariosList');
    if (!lista) return;

    const termoBusca = document.getElementById('inputBusca').value.toLowerCase().trim();
    const setorFiltro = document.getElementById('selectFiltroSetor').value;

    const funcionariosFiltrados = app.funcionarios.filter(func => {
        const bateNome = func.nome.toLowerCase().includes(termoBusca);
        const bateSetor = !setorFiltro || func.setor === setorFiltro;
        return bateNome && bateSetor;
    });

    if (funcionariosFiltrados.length === 0) {
        lista.innerHTML = '<p class="empty-state">Nenhum operador encontrado nesta escala.</p>';
        return;
    }

    lista.innerHTML = funcionariosFiltrados.map(func => {
        const emCamara = func.status === 'camara';
        const emDegelo = func.status === 'degelo';
        const emRefeicao = func.status === 'refeicao';

        let duracaoSegundos = 0;
        let cardClass = 'funcionario-card';
        let badgeClass = 'status-badge';
        let statusText = '';

        if (emCamara) {
            duracaoSegundos = calcularDuracaoEmSegundos(func.tempoTrabalhoInicio);
            const ultrapassou1h40 = duracaoSegundos >= TARGET_COLD_REC_SECONDS;

            if (ultrapassou1h40) {
                cardClass += ' need-degelo';
                badgeClass += ' status-badge-need-degelo';
                statusText = '⚠️ >1H40 NO FRIO (DEGELO SUGERIDO)';
            } else {
                cardClass += ' working-cold';
                badgeClass += ' status-badge-cold';
                statusText = '❄️ Em Câmara Fria';
            }
        } else if (emDegelo) {
            duracaoSegundos = calcularDuracaoEmSegundos(func.pausaInicio);
            const foiExcedido = duracaoSegundos > DEGELO_TARGET_SECONDS;

            if (foiExcedido) {
                cardClass += ' degelo-overtime';
                badgeClass += ' status-badge-overtime';
                statusText = `🚨 DEGELO EXCEDIDO (${formatarTempoHHMMSS(duracaoSegundos)})`;
            } else {
                cardClass += ' in-degelo';
                badgeClass += ' status-badge-degelo';
                statusText = `🔥 Em Degelo (${func.degelosConcluidos + 1}º Degelo)`;
            }
        } else if (emRefeicao) {
            duracaoSegundos = calcularDuracaoEmSegundos(func.pausaInicio);
            const foiExcedido = duracaoSegundos > REFEICAO_TARGET_SECONDS;

            if (foiExcedido) {
                cardClass += ' degelo-overtime';
                badgeClass += ' status-badge-overtime';
                statusText = `🚨 REFEIÇÃO EXCEDIDA (${formatarTempoHHMMSS(duracaoSegundos)})`;
            } else {
                cardClass += ' in-refeicao';
                badgeClass += ' status-badge-refeicao';
                statusText = '🍽️ Em Refeição (1h15)';
            }
        }

        const degelosCount = func.degelosConcluidos || 0;
        const degeloBadgesHtml = `
            <span class="degelo-step-badge ${degelosCount >= 1 ? 'done' : ''}">1º Degelo ${degelosCount >= 1 ? '✓' : ''}</span>
            <span class="degelo-step-badge ${degelosCount >= 2 ? 'done' : ''}">2º Degelo ${degelosCount >= 2 ? '✓' : ''}</span>
            <span class="degelo-step-badge ${degelosCount >= 3 ? 'done' : ''}">3º Degelo ${degelosCount >= 3 ? '✓' : ''}</span>
            ${degelosCount > 3 ? `<span class="degelo-step-badge done">${degelosCount}º Degelo ✓</span>` : ''}
            <span class="refeicao-step-badge ${func.refeicaoConcluida ? 'done' : ''}">Refeição ${func.refeicaoConcluida ? '✓' : ''}</span>
        `;

        return `
            <div class="${cardClass}" data-id="${func.id}">
                <div class="funcionario-main-info">
                    <div class="funcionario-nome">${escapeHtml(func.nome)}</div>
                    <div class="funcionario-setor">Setor: ${escapeHtml(func.setor)}</div>
                    <div class="degelo-tracker-badges">
                        ${degeloBadgesHtml}
                    </div>
                </div>
                <div class="funcionario-status-wrapper">
                    <span class="${badgeClass}">${statusText}</span>
                    <div class="live-card-timer" id="cardTimer-${func.id}">${formatarTempoHHMMSS(duracaoSegundos)}</div>
                </div>
                <div class="funcionario-acoes">
                    ${emCamara ? `
                        <button class="btn btn-degelo btn-sm" onclick="iniciarDegelo(${func.id})" title="Iniciar pausa de degelo a qualquer momento">🔥 Degelo (20m)</button>
                        <button class="btn btn-refeicao btn-sm" onclick="iniciarRefeicao(${func.id})" title="Iniciar refeição de 1h15">🍽️ Refeição (1h15)</button>
                    ` : `
                        <button class="btn btn-secondary btn-sm" onclick="mostrarModalIntervalo(${func.id})">🔍 Timer Detalhado</button>
                        <button class="btn btn-danger btn-sm" onclick="finalizarPausa(${func.id})" title="O líder conclui o registro quando o funcionário retornar">🛑 Concluir e Retornar ao Frio</button>
                    `}
                    <button class="btn btn-outline btn-sm" onclick="solicitarExclusaoFuncionario(${func.id})">🗑️</button>
                </div>
            </div>
        `;
    }).join('');
}

// ============================================
// CONTROLE DE PAUSAS
// ============================================

function iniciarDegelo(funcionarioId) {
    const funcionario = app.funcionarios.find(f => f.id === funcionarioId);
    if (!funcionario) return;

    if (funcionario.status !== 'camara') {
        mostrarToast('Operador já está em uma pausa ativa!', 'warning');
        return;
    }

    funcionario.status = 'degelo';
    funcionario.pausaInicio = new Date().toISOString();

    salvarDados();
    renderizarFuncionarios();
    renderizarTabelaEquipe();
    atualizarDashboard();

    const proximoDegeloNum = (funcionario.degelosConcluidos || 0) + 1;
    mostrarToast(`🔥 ${proximoDegeloNum}º Degelo iniciado para ${funcionario.nome}.`, 'warning');
    mostrarModalIntervalo(funcionarioId);
}

function iniciarRefeicao(funcionarioId) {
    const funcionario = app.funcionarios.find(f => f.id === funcionarioId);
    if (!funcionario) return;

    if (funcionario.status !== 'camara') {
        mostrarToast('Operador já está em uma pausa ativa!', 'warning');
        return;
    }

    funcionario.status = 'refeicao';
    funcionario.pausaInicio = new Date().toISOString();

    salvarDados();
    renderizarFuncionarios();
    renderizarTabelaEquipe();
    atualizarDashboard();

    mostrarToast(`🍽️ Intervalo de Refeição (1h15) iniciado para ${funcionario.nome}.`, 'success');
    mostrarModalIntervalo(funcionarioId);
}

function finalizarPausa(funcionarioId) {
    const funcionario = app.funcionarios.find(f => f.id === funcionarioId);
    if (!funcionario || funcionario.status === 'camara') return;

    const tipoPausa = funcionario.status;
    const duracaoSegundos = calcularDuracaoEmSegundos(funcionario.pausaInicio);
    const agoraIso = new Date().toISOString();

    let foiExcedido = false;
    let nomePausa = 'Degelo (20m)';

    if (tipoPausa === 'degelo') {
        foiExcedido = duracaoSegundos > DEGELO_TARGET_SECONDS;
        funcionario.degelosConcluidos = (funcionario.degelosConcluidos || 0) + 1;
        nomePausa = `${funcionario.degelosConcluidos}º Degelo (20m)`;
    } else if (tipoPausa === 'refeicao') {
        foiExcedido = duracaoSegundos > REFEICAO_TARGET_SECONDS;
        funcionario.refeicaoConcluida = true;
        nomePausa = 'Refeição (1h15)';
    }

    const registroHistorico = {
        id: Date.now(),
        funcionario: funcionario.nome,
        setor: funcionario.setor,
        tipoPausa,
        nomePausa,
        inicio: funcionario.pausaInicio,
        fim: agoraIso,
        duracaoSegundos,
        foiExcedido
    };

    app.historico.unshift(registroHistorico);

    funcionario.status = 'camara';
    funcionario.tempoTrabalhoInicio = agoraIso;
    funcionario.pausaInicio = null;

    salvarDados();
    renderizarFuncionarios();
    renderizarTabelaEquipe();
    renderizarHistorico();
    atualizarDashboard();

    const duracaoFormatada = formatarTempoHHMMSS(duracaoSegundos);
    if (foiExcedido) {
        mostrarToast(`Pausa de ${funcionario.nome} encerrada (${duracaoFormatada}). Limite excedido!`, 'danger');
    } else {
        mostrarToast(`Pausa de ${funcionario.nome} encerrada (${duracaoFormatada}). Retornou à câmara fria!`, 'success');
    }
}

function solicitarExclusaoFuncionario(funcionarioId) {
    const funcionario = app.funcionarios.find(f => f.id === funcionarioId);
    if (!funcionario) return;

    abrirConfirmacao(
        'Remover Operador',
        `Deseja retirar "${funcionario.nome}" da escala da câmara fria?`,
        () => {
            app.funcionarios = app.funcionarios.filter(f => f.id !== funcionarioId);
            salvarDados();
            atualizarOpcoesSetor();
            renderizarFuncionarios();
            renderizarTabelaEquipe();
            atualizarDashboard();
            mostrarToast('Operador removido da escala.', 'success');
        }
    );
}

function mostrarModalIntervalo(funcionarioId) {
    const funcionario = app.funcionarios.find(f => f.id === funcionarioId);
    if (!funcionario || funcionario.status === 'camara') return;

    app.modalIntervaloFuncId = funcionarioId;

    const horaInicioStr = new Date(funcionario.pausaInicio).toLocaleTimeString('pt-BR');
    const proximoNum = (funcionario.degelosConcluidos || 0) + 1;
    const tipoStr = funcionario.status === 'degelo' ? `🔥 Pausa de Degelo (${proximoNum}º Degelo - 20m)` : '🍽️ Intervalo de Refeição (1h15)';

    document.getElementById('modalTituloIntervalo').textContent = `${tipoStr}`;
    document.getElementById('modalMensagemIntervalo').textContent = `${funcionario.nome} • Setor: ${funcionario.setor} • Iniciado às ${horaInicioStr}`;

    atualizarDisplayTimerModal(funcionario);
    abrirModal('modalControlarIntervalo');
}

function atualizarDisplayTimerModal(funcionario) {
    if (!funcionario || funcionario.status === 'camara') return;

    const duracaoSegundos = calcularDuracaoEmSegundos(funcionario.pausaInicio);
    const isDegelo = funcionario.status === 'degelo';
    const targetSeconds = isDegelo ? DEGELO_TARGET_SECONDS : REFEICAO_TARGET_SECONDS;
    const foiExcedido = duracaoSegundos > targetSeconds;

    const timerElement = document.getElementById('timerIntervalo');
    const badgeElement = document.getElementById('modalTimerStatusBadge');

    timerElement.textContent = formatarTempoHHMMSS(duracaoSegundos);

    if (foiExcedido) {
        timerElement.classList.add('overtime');
        badgeElement.className = 'timer-status-badge overtime';
        badgeElement.textContent = `🚨 DEGELO/PAUSA EXCEDIDO! O líder deve concluir quando o operador retornar.`;
    } else {
        timerElement.classList.remove('overtime');
        badgeElement.className = 'timer-status-badge';
        const segundosRestantes = targetSeconds - duracaoSegundos;
        badgeElement.textContent = `✓ Pausa Ativa (Restam ~${Math.ceil(segundosRestantes / 60)} min para os 20m)`;
    }
}

function atualizarTimersEmTempoReal() {
    app.funcionarios.forEach(func => {
        let duracaoSegundos = 0;
        if (func.status === 'camara') {
            duracaoSegundos = calcularDuracaoEmSegundos(func.tempoTrabalhoInicio);
        } else {
            duracaoSegundos = calcularDuracaoEmSegundos(func.pausaInicio);
        }

        const cardTimerElement = document.getElementById(`cardTimer-${func.id}`);
        if (cardTimerElement) {
            cardTimerElement.textContent = formatarTempoHHMMSS(duracaoSegundos);
        }
    });

    if (app.modalIntervaloFuncId) {
        const funcModal = app.funcionarios.find(f => f.id === app.modalIntervaloFuncId);
        if (funcModal && funcModal.status !== 'camara') {
            atualizarDisplayTimerModal(funcModal);
        }
    }
}

// ============================================
// HISTÓRICO DE DEGELOS
// ============================================

function renderizarHistorico() {
    const lista = document.getElementById('historicoList');
    if (!lista) return;

    if (app.historico.length === 0) {
        lista.innerHTML = '<p class="empty-state">Nenhum degelo ou refeição registrado ainda neste turno.</p>';
        return;
    }

    lista.innerHTML = app.historico.map(h => {
        const horaFimStr = new Date(h.fim).toLocaleTimeString('pt-BR');
        const duracaoSegs = h.duracaoSegundos || 0;
        const foiExcedido = h.foiExcedido;

        let badgeClass = 'historico-duracao-badge';
        if (h.tipoPausa === 'refeicao') badgeClass += ' refeicao';
        if (foiExcedido) badgeClass += ' overtime';

        return `
            <div class="historico-item ${h.tipoPausa === 'refeicao' ? 'type-refeicao' : ''} ${foiExcedido ? 'was-overtime' : ''}">
                <div class="historico-info">
                    <div class="historico-funcionario">${escapeHtml(h.funcionario)} (${escapeHtml(h.setor)})</div>
                    <div class="historico-detalhes">${h.nomePausa} • Concluído às ${horaFimStr}</div>
                </div>
                <div class="${badgeClass}">
                    ${foiExcedido ? '🚨 ' : '✓ '}${formatarTempoHHMMSS(duracaoSegs)}
                </div>
            </div>
        `;
    }).join('');
}

function solicitarLimpezaHistorico() {
    if (app.historico.length === 0) {
        mostrarToast('O histórico já está vazio.', 'warning');
        return;
    }

    abrirConfirmacao(
        'Zerar Histórico do Turno',
        'Tem certeza que deseja apagar todos os registros de degelo e refeição deste turno?',
        () => {
            app.historico = [];
            salvarDados();
            renderizarHistorico();
            atualizarDashboard();
            mostrarToast('Registros do turno zerados.', 'success');
        }
    );
}

function exportarCSV() {
    if (app.historico.length === 0) {
        mostrarToast('Não há registros de degelo para exportar.', 'warning');
        return;
    }

    let csvContent = "\uFEFF";
    csvContent += "Operador,Setor,Tipo de Pausa,Início,Fim,Duração (s),Duração Formatada,Status Legislação\n";

    app.historico.forEach(h => {
        const inicioStr = new Date(h.inicio).toLocaleTimeString('pt-BR');
        const fimStr = new Date(h.fim).toLocaleTimeString('pt-BR');
        const duracaoSegs = h.duracaoSegundos || 0;
        const duracaoFormatada = formatarTempoHHMMSS(duracaoSegs);
        const statusStr = h.foiExcedido ? "TEMPO EXCEDIDO (>20m)" : "CONFORME (Art. 253 CLT)";

        csvContent += `"${h.funcionario}","${h.setor}","${h.nomePausa}","${inicioStr}","${fimStr}",${duracaoSegs},"${duracaoFormatada}","${statusStr}"\n`;
    });

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    
    const dataIso = new Date().toISOString().split('T')[0];
    link.setAttribute('href', url);
    link.setAttribute('download', `relatorio_degelo_camarafria_${dataIso}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    mostrarToast('Relatório CSV de Degelos exportado com sucesso!', 'success');
}

// ============================================
// DASHBOARD & ESTATÍSTICAS
// ============================================

function atualizarDashboard() {
    const totalFuncionarios = app.funcionarios.length;
    const emCamara = app.funcionarios.filter(f => f.status === 'camara');
    const emDegelo = app.funcionarios.filter(f => f.status === 'degelo');
    const emRefeicao = app.funcionarios.filter(f => f.status === 'refeicao');

    const estouraramFrio = emCamara.filter(f => calcularDuracaoEmSegundos(f.tempoTrabalhoInicio) >= TARGET_COLD_REC_SECONDS).length;
    const estouraramDegelo = emDegelo.filter(f => calcularDuracaoEmSegundos(f.pausaInicio) > DEGELO_TARGET_SECONDS).length;

    const totalAlertas = estouraramFrio + estouraramDegelo;

    const totalElem = document.getElementById('totalFuncionarios');
    const emCamaraElem = document.getElementById('emCamara');
    const emDegeloElem = document.getElementById('emDegelo');
    const emRefeicaoElem = document.getElementById('emRefeicao');
    const alertasElem = document.getElementById('alertasAcao');

    if (totalElem) totalElem.textContent = totalFuncionarios;
    if (emCamaraElem) emCamaraElem.textContent = emCamara.length;
    if (emDegeloElem) emDegeloElem.textContent = emDegelo.length;
    if (emRefeicaoElem) emRefeicaoElem.textContent = emRefeicao.length;
    if (alertasElem) alertasElem.textContent = totalAlertas;
}

function atualizarRelogio() {
    const agora = new Date();
    const horas = String(agora.getHours()).padStart(2, '0');
    const minutos = String(agora.getMinutes()).padStart(2, '0');
    const segundos = String(agora.getSeconds()).padStart(2, '0');
    const tempoFormatado = `${horas}:${minutos}:${segundos}`;

    const clockElem = document.getElementById('horaAtual');
    const mobileClockElem = document.getElementById('mobileHoraAtual');

    if (clockElem) clockElem.textContent = tempoFormatado;
    if (mobileClockElem) mobileClockElem.textContent = `${horas}:${minutos}`;
}

// ============================================
// UTILITÁRIOS
// ============================================

function calcularDuracaoEmSegundos(isoDateInicio) {
    if (!isoDateInicio) return 0;
    const inicio = new Date(isoDateInicio).getTime();
    const agora = new Date().getTime();
    return Math.max(0, Math.floor((agora - inicio) / 1000));
}

function formatarTempoHHMMSS(totalSegundos) {
    const horas = Math.floor(totalSegundos / 3600);
    const minutos = Math.floor((totalSegundos % 3600) / 60);
    const segs = totalSegundos % 60;

    const hh = String(horas).padStart(2, '0');
    const mm = String(minutos).padStart(2, '0');
    const ss = String(segs).padStart(2, '0');

    return `${hh}:${mm}:${ss}`;
}

function escapeHtml(string) {
    return String(string)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#039;");
}
