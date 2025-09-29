// --- SERVIÇOS DO FIREBASE (Inicializado em database.js) ---
const auth = firebase.auth(); // Serviço de Autenticação
const firestore = firebase.firestore(); // Banco de dados Firestore

// --- LÓGICA DE PERSISTÊNCIA E TEMAS ---
if (!localStorage.getItem('appDatabase')) {
    localStorage.setItem('appDatabase', JSON.stringify(mockDatabase));
}
const db = JSON.parse(localStorage.getItem('appDatabase'));

// Função global para aplicar o tema salvo
const applyActiveTheme = () => {
    const settings = db.systemSettings || { activeTheme: 'default', customSidebarColor: null };
    const body = document.body;

    // Remove temas antigos
    body.className = body.className.replace(/theme-\S+/g, '').trim();

    // Aplica o novo tema
    if (settings.activeTheme && settings.activeTheme !== 'default') {
        body.classList.add(`theme-${settings.activeTheme}`);
    }

    // Aplica a cor da barra lateral
    const existingStyle = document.getElementById('custom-sidebar-style');
    if (existingStyle) existingStyle.remove();

    if (settings.customSidebarColor) {
        const style = document.createElement('style');
        style.id = 'custom-sidebar-style';
        style.innerHTML = `.sidebar { background-color: ${settings.customSidebarColor} !important; }`;
        document.head.appendChild(style);
    }
};
applyActiveTheme(); // Aplica o tema assim que o script é carregado

document.addEventListener('DOMContentLoaded', () => {
    // Mapeamento de páginas para seus respectivos setores
    const pageToSectorMap = {
        'atendimento.html': 'Atendimento',
        'adm-so.html': 'Atendimento', 'finan.html': 'Financeiro',// ... (outras páginas)
        'exped.html': 'Expedição',
        'exped-chegada.html': 'Expedição',
        'rh.html': 'RH', 'rh-folha.html': 'RH',
        'rh-ferias.html': 'RH',
        'rh-decimo-terceiro.html': 'RH',
        'rh-parcelamentos.html': 'RH',
        'cobranca.html': 'Cobrança',
        'adm-assembleias.html': 'Atendimento', 'adm-prestadores.html': 'Atendimento',
        'adm-sup.html': 'Atendimento', 'config.html': 'Administração',
        'cadastro-condominios.html': 'Cadastro de Condomínios'
        // 'contas-a-pagar.html': 'Financeiro',
    };

    const user = JSON.parse(localStorage.getItem('loggedInUser')); // O usuário logado
    const currentPage = window.location.pathname.split('/').pop();

    // 1. GUARDA DE AUTENTICAÇÃO: Protege todas as páginas internas
    if (!user) {
        window.location.href = 'index.html';
        return;
    }

    // Redireciona se um usuário comum tentar acessar a página de admin
    if (user.role !== 'admin' && currentPage === 'admin.html') {
        window.location.href = 'setores.html';
        return;
    }

    // NOVA GUARDA DE SETOR: Protege as páginas internas de cada setor
    // --- PERMISSÕES TEMPORARIAMENTE DESABILITADAS ---
    // O código abaixo foi comentado para dar acesso total a todos os usuários.
    // Ele será reativado na fase final do projeto.

    // 2. RENDERIZAÇÃO DO CABEÇALHO
    const userNameEl = document.getElementById('userName');
    if (userNameEl) {
        userNameEl.textContent = user.name;
        if (user.role === 'admin') {
            userNameEl.classList.add('admin-nameplate');
        }
    }

    const logoutButton = document.getElementById('logoutButton');
    if (logoutButton) {
        logoutButton.addEventListener('click', () => {
            localStorage.removeItem('loggedInUser');
            window.location.href = 'index.html';
        });
    }

    // Ativa o link da sidebar correspondente à página atual
    const sidebarLinks = document.querySelectorAll('.sidebar-nav .nav-link');
    sidebarLinks.forEach(link => {
        const linkPage = link.getAttribute('href').split('/').pop();
        if (linkPage === currentPage) {
            link.classList.add('active');
        }
    });

    // Exibe o botão do painel de admin na sidebar se o usuário for admin
    if (user.role === 'admin') {
        const adminPanelLink = document.getElementById('admin-panel-link');
        if (adminPanelLink) {
            adminPanelLink.style.display = 'flex';
        }
        // Mostra o link de Configurações se for admin
        const configLink = document.getElementById('config-link');
        if (configLink) {
            configLink.style.display = 'flex';
            configLink.setAttribute('href', 'config.html');
        }
    }

    // 3. LÓGICA ESPECÍFICA DA PÁGINA
    // Executa o código correspondente à página atual

    // PÁGINA DE SETORES
    if (currentPage === 'setores.html') {
        const sectorGrid = document.getElementById('sectorGrid');
        if (sectorGrid) {
            SECTORS_DATA.forEach(sector => {
                const card = document.createElement('div');
                card.classList.add('sector-card');                
                
                if (['Atendimento', 'Contabilidade', 'Cobrança', 'RH', 'Financeiro'].includes(sector.name)) {
                    card.classList.add('enabled'); // Habilita o card
                    card.innerHTML = `
                        <div class="sector-icon-wrapper">
                            <i class="fa-solid ${sector.icon}"></i>
                        </div>
                        <div class="card-content">
                            <h3>${sector.name}</h3>
                            <p>${sector.description}</p>
                        </div>
                        <div class="card-footer">
                            <span class="access-level edit">Acesso Total</span>
                            <span class="card-action-indicator"><i class="fa-solid fa-arrow-right"></i></span>
                        </div>
                    `;
                    card.onclick = () => {
                        if (sector.name === 'Atendimento') {
                            window.location.href = 'atendimento.html';
                        } else if (sector.name === 'Contabilidade') {
                            window.location.href = 'contabilidade.html';
                        } else if (sector.name === 'Cobrança') {
                            window.location.href = 'cobranca.html';
                        } else if (sector.name === 'RH') {
                            window.location.href = 'rh.html';
                        } else if (sector.name === 'Financeiro') {
                            window.location.href = 'finan.html';
                        }
                    };
                } else {
                    card.classList.add('disabled'); // Desabilita os outros cards
                    card.innerHTML = `
                        <div class="sector-icon-wrapper">
                            <i class="fa-solid fa-gears"></i>
                        </div>
                        <div class="card-content">
                            <h3>${sector.name}</h3>
                            <p>Esta funcionalidade está sendo preparada para você.</p>
                        </div>
                        <div class="card-footer">
                            <span class="access-level">Em Produção</span>
                        </div>
                    `;
                }
                sectorGrid.appendChild(card);
            });
        }
    }

    // PÁGINA DE ATENDIMENTO
    if (currentPage === 'atendimento.html') {
        const atendimentoGrid = document.getElementById('atendimentoGrid');
        if (atendimentoGrid) {
            // Temporariamente, todos têm acesso total
            const permissionLevel = 'edit';

            ATENDIMENTO_SUB_SECTORS.forEach(subSector => {
                const card = document.createElement('div');
                card.classList.add('sector-card', 'enabled'); // Sempre habilitado se o usuário está na página

                card.innerHTML = `
                    <div class="sector-icon-wrapper">
                        <i class="fa-solid ${subSector.icon}"></i>
                    </div>
                    <div class="card-content">
                        <h3>${subSector.name}</h3>
                        <p>${subSector.description}</p>
                    </div>
                    <div class="card-footer">
                        <span class="access-level ${permissionLevel}">
                            ${permissionLevel === 'edit' ? 'Acesso Total' : 'Visualização'}
                        </span>
                        <span class="card-action-indicator"><i class="fa-solid fa-arrow-right"></i></span>
                    </div>
                `;

                card.onclick = () => {
                    window.location.href = subSector.href;
                };
                atendimentoGrid.appendChild(card);
            });
        }
    }

    // PÁGINA DE RH
    if (currentPage === 'rh.html') {
        // Redireciona para a primeira página do módulo de RH
        window.location.replace('rh-folha.html');
    }

    // PÁGINA DE CONTABILIDADE
    if (currentPage === 'contabilidade.html') {
        const contabilidadeGrid = document.getElementById('contabilidadeGrid');
        if (contabilidadeGrid) {
            const contabilidadeSubSectors = [
                {
                    name: 'Controle dos Balancetes',
                    icon: 'fa-file-invoice-dollar',
                    description: 'Acompanhe o status de confecção, envio e aprovação dos balancetes mensais de cada condomínio.',
                    href: 'cont-cb.html'
                },
                {
                    name: 'Previsão Orçamentária',
                    icon: 'fa-chart-line',
                    description: 'Elabore e acompanhe a previsão orçamentária anual para cada condomínio.',
                    href: 'cont.previ.html'
                }
            ];

            contabilidadeSubSectors.forEach(subSector => {
                const card = document.createElement('div');
                card.classList.add('sector-card', 'enabled');

                card.innerHTML = `
                    <div class="sector-icon-wrapper">
                        <i class="fa-solid ${subSector.icon}"></i>
                    </div>
                    <div class="card-content">
                        <h3>${subSector.name}</h3>
                        <p>${subSector.description}</p>
                    </div>
                    <div class="card-footer">
                        <span class="access-level edit">Acesso Total</span>
                        <span class="card-action-indicator"><i class="fa-solid fa-arrow-right"></i></span>
                    </div>
                `;
                card.onclick = () => { window.location.href = subSector.href; };
                contabilidadeGrid.appendChild(card);
            });
        }
    }

    // PÁGINA DE COBRANÇA
    if (currentPage === 'cobranca.html') {
        const cobrancaGrid = document.getElementById('cobrancaGrid');
        if (cobrancaGrid) {
            const cobrancaSubSectors = [
                {
                    name: 'Controle de Envio dos Boletos',
                    icon: 'fa-solid fa-barcode',
                    description: 'Acompanhe o status do envio dos boletos de cobrança para cada condomínio.',
                    href: 'cob-bo.html'
                }
            ];

            cobrancaSubSectors.forEach(subSector => {
                const card = document.createElement('div');
                card.classList.add('sector-card', 'enabled');

                card.innerHTML = `
                    <div class="sector-icon-wrapper">
                        <i class="fa-solid ${subSector.icon}"></i>
                    </div>
                    <div class="card-content">
                        <h3>${subSector.name}</h3>
                        <p>${subSector.description}</p>
                    </div>
                    <div class="card-footer">
                        <span class="access-level edit">Acesso Total</span>
                        <span class="card-action-indicator"><i class="fa-solid fa-arrow-right"></i></span>
                    </div>
                `;
                card.onclick = () => { window.location.href = subSector.href; };
                cobrancaGrid.appendChild(card);
            });
        }
    }

    // PÁGINA DE EXPEDIÇÃO
    if (currentPage === 'exped.html') {
        // A página foi transformada em "Em Construção", a lógica foi removida.
    }

    // PÁGINA DE CONTAS A PAGAR (FINANCEIRO)
    if (currentPage === 'finan.html') {
        let contasPagarData = db.contasPagar || [];
        const tableBody = document.getElementById('financeiro-table-body');
        const commentModal = document.getElementById('comment-modal');
        const commentForm = document.getElementById('comment-form');
        let displayedDate = new Date(); // Mês de competência
        let currentContaId = null;
        let activeFilter = 'all'; // Filtro ativo para os cards

        const saveData = () => {
            db.contasPagar = contasPagarData;
            localStorage.setItem('appDatabase', JSON.stringify(db));
        };

        const DESPESAS_CONFIG = {
            'ADM Transpare': { admTranspare: 'Taxa ADM' },
            'Despesa com Pessoal': { salario: 'Salário/VT/VA', fgts: 'FGTS', inss: 'INSS', pis: 'PIS Folha', bemMais: 'Bem Mais', quinzena: 'Quinzena' },
            'Tributária': { pisTributario: 'PIS', cofins: 'COFINS', csll: 'CSLL' },
            'Despesas de Consumo': { elevadores: 'Elevadores', coelba: 'Coelba', embasa: 'Embasa', telefoneInternet: 'Telefone/Internet', gas: 'Gás', interfonePortao: 'Interfone/Portão', jardim: 'Jardim', piscineiro: 'Piscineiro', seguros: 'Seguros' }
        };

        const getStatus = (item, vencimento) => {
            if (item && item.pagoEm) return { text: `Pago em ${new Date(item.pagoEm).toLocaleDateString('pt-BR', {timeZone:'UTC'})}`, class: 'status-done' };
            
            const hoje = new Date();
            hoje.setHours(0, 0, 0, 0);

            if (vencimento < hoje) return { text: 'Vencido', class: 'status-overdue' };
            if (vencimento.getTime() === hoje.getTime()) return { text: 'Vence Hoje', class: 'status-due-soon' };
            
            const diffTime = vencimento - hoje;
            const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
            if (diffDays <= 5) return { text: `Vence em ${diffDays} dias`, class: 'status-due-soon' };

            return { text: 'Pendente', class: 'status-pending' };
        };

        const renderTable = () => {
            const competenceStr = `${displayedDate.getFullYear()}-${(displayedDate.getMonth() + 1).toString().padStart(2, '0')}`;
            document.getElementById('current-month-year').textContent = displayedDate.toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' }).replace(/^\w/, c => c.toUpperCase());
            document.getElementById('month-picker').value = competenceStr;

            // --- CORREÇÃO: Garante que todos os condomínios tenham uma entrada para a competência atual ---
            let dataNeedsSave = false;
            db.condominios.forEach(condo => {
                const exists = contasPagarData.some(c => c.condominioId === condo.id && c.competencia === competenceStr);
                if (!exists) {
                    contasPagarData.push({
                        id: Date.now() + Math.random(), // ID único
                        condominioId: condo.id,
                        competencia: competenceStr,
                        despesas: {},
                        comments: []
                    });
                    dataNeedsSave = true;
                }
            });
            if (dataNeedsSave) { saveData(); } // Salva os novos dados ANTES de renderizar

            // Objeto para contar os status para o dashboard
            let statusCounts = { vencido: 0, vencendo: 0, pago: 0, total: 0 };

            tableBody.innerHTML = '';
            const notifications = [];

            // Filtra os dados para a competência atual e itera sobre eles
            const filteredData = contasPagarData.filter(c => c.competencia === competenceStr);
            filteredData.forEach(contaCondo => {
                const condo = db.condominios.find(c => c.id === contaCondo.condominioId);
                if (!condo) return; // Pula se o condomínio não for encontrado
                
                const row = document.createElement('tr');
                row.dataset.id = contaCondo.id;
                let rowHtml = `<td class="condo-name-cell">${condo.condominio}</td>`;
                let rowHasStatus = { vencido: false, vencendo: false, pago: false };

                // Itera sobre as categorias e despesas
                Object.values(DESPESAS_CONFIG).forEach(despesas => {
                    Object.keys(despesas).forEach(despesaKey => {
                        // Pula despesas opcionais se não estiverem configuradas
                        if (despesaKey.includes('Tributario') && !condo.configuracaoFinanceira.temTributario) {
                            rowHtml += `<td><span class="status-badge status-no-date">N/A</span></td>`;
                            return;
                        }

                        const diaVencimento = condo.configuracaoFinanceira.vencimentos[despesaKey] || 10;
                        const vencimento = new Date(displayedDate.getFullYear(), displayedDate.getMonth(), diaVencimento);
                        
                        const despesaItem = contaCondo.despesas[despesaKey];
                        const status = getStatus(despesaItem, vencimento);

                        // Adiciona notificação e atualiza contadores/filtros
                        if (status.class === 'status-overdue' || status.class === 'status-due-soon') {
                            notifications.push({
                                condo: condo.condominio,
                                despesa: despesas[despesaKey],
                                status: status.text,
                                class: status.class,
                            });
                            if (status.class === 'status-overdue') {
                                statusCounts.vencido++;
                                rowHasStatus.vencido = true;
                            } else {
                                statusCounts.vencendo++;
                                rowHasStatus.vencendo = true;
                            }
                        } else if (status.class === 'status-done') {
                            statusCounts.pago++;
                            rowHasStatus.pago = true;
                        }

                        rowHtml += `
                            <td>
                                <div class="finance-cell">
                                    <input type="text" class="date-input" data-despesa="${despesaKey}" 
                                           value="${despesaItem && despesaItem.pagoEm ? new Date(despesaItem.pagoEm).toLocaleDateString('pt-BR', {timeZone:'UTC'}) : ''}" 
                                           placeholder="DD/MM/AAAA">
                                    <span class="status-badge ${status.class}">${status.text}</span>
                                </div>
                            </td>`;
                    });
                });
                statusCounts.total++;

                rowHtml += `<td class="actions"><button class="comment-btn" title="Comentários"><i class="fa-solid fa-comments"></i></button></td>`;
                row.innerHTML = rowHtml;

                // Aplica o filtro de visualização
                if (activeFilter !== 'all') {
                    if (!rowHasStatus[activeFilter]) {
                        row.style.display = 'none';
                    }
                }

                tableBody.appendChild(row);
            });

            // Renderiza o dashboard de status
            const dashboard = document.getElementById('financeiro-dashboard');
            dashboard.innerHTML = `
                <div class="stat-card all-items ${activeFilter === 'all' ? 'active' : ''}" data-filter="all"><div class="stat-icon"><i class="fa-solid fa-layer-group"></i></div><div class="stat-info"><span>${statusCounts.total}</span><p>Todos</p></div></div>
                <div class="stat-card overdue ${activeFilter === 'vencido' ? 'active' : ''}" data-filter="vencido"><div class="stat-icon"><i class="fa-solid fa-circle-exclamation"></i></div><div class="stat-info"><span>${statusCounts.vencido}</span><p>Vencidos</p></div></div>
                <div class="stat-card due-soon ${activeFilter === 'vencendo' ? 'active' : ''}" data-filter="vencendo"><div class="stat-icon"><i class="fa-solid fa-triangle-exclamation"></i></div><div class="stat-info"><span>${statusCounts.vencendo}</span><p>Vencendo</p></div></div>
                <div class="stat-card ok ${activeFilter === 'pago' ? 'active' : ''}" data-filter="pago"><div class="stat-icon"><i class="fa-solid fa-circle-check"></i></div><div class="stat-info"><span>${statusCounts.pago}</span><p>Pagos</p></div></div>
            `;

            // Adiciona eventos de clique aos cards do dashboard
            document.querySelectorAll('#financeiro-dashboard .stat-card').forEach(card => {
                card.addEventListener('click', () => {
                    activeFilter = card.dataset.filter;
                    renderTable(); // Re-renderiza a tabela com o filtro aplicado
                });
            });

            // Atualiza notificações
            const notificationBadge = document.getElementById('notification-badge');
            const notificationList = document.getElementById('notification-list');
            notificationBadge.textContent = notifications.length;
            notificationList.innerHTML = notifications.length > 0
                ? notifications.map(n => `<div class="notification-item ${n.class === 'status-overdue' ? 'overdue' : 'due-soon'}"><div class="item-main"><b>${n.condo}</b>: ${n.despesa}</div><div class="item-sub">${n.status}</div></div>`).join('')
                : '<div class="notification-item">Nenhuma notificação.</div>';
        };

        // --- Lógica para Modal de Comentários ---
        const openCommentModal = (id) => {
            currentContaId = id;
            const item = contasPagarData.find(c => c.id == id);
            if (!item) return;
            const condo = db.condominios.find(c => c.id === item.condominioId);

            document.getElementById('comment-condo-name').textContent = `${condo.condominio} (${new Date(item.competencia + '-02').toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' })})`;
            const commentList = document.getElementById('comment-list');
            commentList.innerHTML = item.comments.map(c => `
                <div class="comment-item">
                    <p>${c.text}</p>
                    <span>Por <b>${c.user}</b> em ${new Date(c.timestamp).toLocaleString('pt-BR')}</span>
                </div>
            `).join('') || '<p>Nenhum comentário adicionado.</p>';
            commentModal.classList.add('show');
        };
        document.getElementById('close-comment-modal').addEventListener('click', () => commentModal.classList.remove('show'));

        commentForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const text = document.getElementById('comment-text').value;
            const item = contasPagarData.find(c => c.id == currentContaId);
            if (item) {
                item.comments.push({ user: user.name, text, timestamp: new Date().toISOString() });
                saveData();
                openCommentModal(currentContaId);
                e.target.reset();
            }
        });

        // --- Eventos ---
        tableBody.addEventListener('change', (e) => {
            if (e.target.matches('.date-input')) {
                const id = e.target.closest('tr').dataset.id;
                const despesaKey = e.target.dataset.despesa;
                const conta = contasPagarData.find(c => c.id == id);
                if (conta) {
                    const dateValue = e.target.value;
                    if (dateValue && /^\d{2}\/\d{2}\/\d{4}$/.test(dateValue)) {
                        const [day, month, year] = dateValue.split('/');
                        if (!conta.despesas[despesaKey]) {
                            conta.despesas[despesaKey] = {};
                        }
                        conta.despesas[despesaKey].pagoEm = `${year}-${month}-${day}`;
                    } else {
                        if (conta.despesas[despesaKey]) {
                            delete conta.despesas[despesaKey].pagoEm;
                        }
                    }
                    saveData();
                    renderTable();
                }
            }
        });

        tableBody.addEventListener('click', (e) => {
            const button = e.target.closest('button.comment-btn');
            if (button) {
                const id = button.closest('tr').dataset.id;
                openCommentModal(id);
            }
        });

        document.getElementById('bell-icon').addEventListener('click', () => {
            document.getElementById('notification-dropdown').classList.toggle('show');
        });

        window.addEventListener('click', (e) => {
            const bell = document.querySelector('.notification-bell');
            if (bell && !bell.contains(e.target)) {
                document.getElementById('notification-dropdown').classList.remove('show');
            }
        });

        document.getElementById('prev-month-btn').addEventListener('click', () => { displayedDate.setMonth(displayedDate.getMonth() - 1); renderTable(); });
        document.getElementById('next-month-btn').addEventListener('click', () => { displayedDate.setMonth(displayedDate.getMonth() + 1); renderTable(); });
        document.getElementById('today-btn').addEventListener('click', () => { displayedDate = new Date(); renderTable(); });
        document.getElementById('month-picker').addEventListener('change', (e) => {
            const [year, month] = e.target.value.split('-');
            displayedDate = new Date(year, month - 1, 15);
            renderTable();
        });

        renderTable();
    }

    // PÁGINA DE CONTROLE DA FOLHA DE PAGAMENTO (rh-folha.html)
    if (currentPage === 'rh-folha.html') {
        let folhaData = db.folhaPagamento || [];
        const table = document.getElementById('rh-folha-table');
        let displayedDate = new Date(); // Mês de competência da folha

        const saveData = () => {
            db.folhaPagamento = folhaData;
            localStorage.setItem('appDatabase', JSON.stringify(db));
        };

        const getFolhaStatus = (item) => {
            if (item.enviadoPagamento) return { text: 'Enviado p/ Pagamento', class: 'status-done' };
            if (item.recibosVAVT) return { text: 'Recibos VA/VT OK', class: 'status-circulating' };
            if (item.encargosGerados) return { text: 'Encargos OK', class: 'status-circulating' };
            if (item.quinzenaPaga) return { text: 'Quinzena OK', class: 'status-circulating' };
            if (item.folhaGerada) return { text: 'Folha Gerada', class: 'status-circulating' };
            if (item.pontoRecebido) return { text: 'Ponto Recebido', class: 'status-circulating' };
            return { text: 'Aguardando Ponto', class: 'status-pending' };
        };

        const renderTable = () => {
            const competenceStr = `${displayedDate.getFullYear()}-${(displayedDate.getMonth() + 1).toString().padStart(2, '0')}`;
            document.getElementById('current-month-year').textContent = displayedDate.toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' }).replace(/^\w/, c => c.toUpperCase());
            document.getElementById('month-picker').value = competenceStr;

            // Garante que todos os condomínios tenham uma entrada para a competência
            db.condominios.forEach(condo => {
                const exists = folhaData.some(f => f.condominioId === condo.id && f.competencia === competenceStr);
                if (!exists) {
                    folhaData.push({
                        id: Date.now() + Math.random(),
                        condominioId: condo.id,
                        competencia: competenceStr,
                        pontoRecebido: '', folhaGerada: '', quinzenaPaga: '', encargosGerados: '',
                        recibosVAVT: '', enviadoPagamento: ''
                    });
                }
            });
            saveData();

            let tableHtml = `
                <thead>
                    <tr>
                        <th>Condomínio</th>
                        <th>Período do Ponto</th>
                        <th>Ponto Recebido</th>
                        <th>Quinzena</th>
                        <th>Folha Gerada</th>
                        <th>Encargos (E-social/FGTS/DARF)</th>
                        <th>Recibos VA/VT</th>
                        <th>Enviado p/ Pagamento</th>
                        <th>Status</th>
                    </tr>
                </thead>
                <tbody>`;

            const filteredData = folhaData.filter(item => item.competencia === competenceStr);

            filteredData.forEach(item => {
                const condo = db.condominios.find(c => c.id === item.condominioId);
                if (!condo) return;

                const isDisabled = !condo.hasFuncionarios;
                const status = isDisabled ? { text: 'Sem Funcionários', class: 'status-no-date' } : getFolhaStatus(item);

                // Calcula o período do ponto
                const inicio = new Date(displayedDate);
                const fim = new Date(displayedDate);
                inicio.setDate(condo.pontoInicio);
                fim.setDate(condo.pontoFim);
                if (condo.pontoMesSubsequente) {
                    inicio.setMonth(inicio.getMonth() - 1);
                }
                const periodoPonto = `${inicio.toLocaleDateString('pt-BR')} - ${fim.toLocaleDateString('pt-BR')}`;

                const createDateCell = (dateValue, field) => {
                    const formattedDate = dateValue ? new Date(dateValue).toLocaleDateString('pt-BR', {timeZone: 'UTC'}) : '';
                    return `<td><input type="text" class="date-input" placeholder="DD/MM/AAAA" data-field="${field}" value="${formattedDate}" ${isDisabled ? 'disabled' : ''}></td>`;
                };

                tableHtml += `
                    <tr data-id="${item.id}" class="${isDisabled ? 'disabled-row' : ''}">
                        <td class="condo-name-cell">${condo.condominio}</td>
                        <td>${isDisabled ? '-' : periodoPonto}</td>
                        ${createDateCell(item.pontoRecebido, 'pontoRecebido')}
                        ${createDateCell(item.quinzenaPaga, 'quinzenaPaga', !condo.temQuinzena || isDisabled)}
                        ${createDateCell(item.folhaGerada, 'folhaGerada')}
                        ${createDateCell(item.encargosGerados, 'encargosGerados')}
                        ${createDateCell(item.recibosVAVT, 'recibosVAVT')}
                        ${createDateCell(item.enviadoPagamento, 'enviadoPagamento')}
                        <td><span class="status-badge ${status.class}">${status.text}</span></td>
                    </tr>`;
            });

            tableHtml += `</tbody>`;
            table.innerHTML = tableHtml;
        };

        // --- Eventos ---
        document.getElementById('rh-folha-table').addEventListener('change', (e) => {
            if (e.target.matches('.date-input')) {
                const id = e.target.closest('tr').dataset.id;
                const field = e.target.dataset.field;
                const item = folhaData.find(f => f.id == id);
                if (item) {
                    const [day, month, year] = e.target.value.split('/');
                    item[field] = e.target.value ? `${year}-${month}-${day}` : '';
                    saveData();
                    renderTable();
                }
            }
        });

        document.getElementById('prev-month-btn').addEventListener('click', () => { displayedDate.setMonth(displayedDate.getMonth() - 1); renderTable(); });
        document.getElementById('next-month-btn').addEventListener('click', () => { displayedDate.setMonth(displayedDate.getMonth() + 1); renderTable(); });
        document.getElementById('today-btn').addEventListener('click', () => { displayedDate = new Date(); renderTable(); });
        document.getElementById('month-picker').addEventListener('change', (e) => {
            const [year, month] = e.target.value.split('-');
            displayedDate = new Date(year, month - 1, 15);
            renderTable();
        });

        renderTable();
    }

    // PÁGINA DE CONTROLE DE FÉRIAS (rh-ferias.html)
    if (currentPage === 'rh-ferias.html') {
        let feriasData = db.ferias || [];
        const table = document.getElementById('rh-ferias-table');
        const modal = document.getElementById('ferias-modal');
        const form = document.getElementById('ferias-form');

        const saveData = () => { db.ferias = feriasData; localStorage.setItem('appDatabase', JSON.stringify(db)); };

        const getFeriasStatus = (inicio, fim) => {
            const hoje = new Date();
            const dataInicio = new Date(inicio);
            const dataFim = new Date(fim);
            hoje.setHours(0,0,0,0);
            dataInicio.setDate(dataInicio.getDate() + 1);
            dataFim.setDate(dataFim.getDate() + 1);

            if (hoje > dataFim) return { text: 'Concluído', class: 'status-done' };
            if (hoje >= dataInicio && hoje <= dataFim) return { text: 'Em Gozo', class: 'status-circulating' };
            return { text: 'Agendado', class: 'status-pending' };
        };

        const renderTable = () => {
            let tableHtml = `<thead><tr><th>Condomínio</th><th>Funcionário</th><th>Período de Gozo</th><th>Status</th><th>Ações</th></tr></thead><tbody>`;
            feriasData.sort((a, b) => new Date(a.inicioGozo) - new Date(b.inicioGozo));

            feriasData.forEach(item => {
                const condo = db.condominios.find(c => c.id === item.condominioId);
                const status = getFeriasStatus(item.inicioGozo, item.fimGozo);
                tableHtml += `
                    <tr data-id="${item.id}">
                        <td class="condo-name-cell">${condo.condominio}</td>
                        <td>${item.funcionario}</td>
                        <td>${new Date(item.inicioGozo).toLocaleDateString('pt-BR', {timeZone:'UTC'})} a ${new Date(item.fimGozo).toLocaleDateString('pt-BR', {timeZone:'UTC'})}</td>
                        <td><span class="status-badge ${status.class}">${status.text}</span></td>
                        <td class="actions">
                            <button class="edit-btn" title="Editar"><i class="fa-solid fa-pencil"></i></button>
                            <button class="delete-btn" title="Excluir"><i class="fa-solid fa-trash-can"></i></button>
                        </td>
                    </tr>`;
            });
            tableHtml += `</tbody>`;
            table.innerHTML = tableHtml;
        };

        const openModal = (item = null) => {
            form.reset();
            const condoSelect = document.getElementById('ferias-condominio');
            condoSelect.innerHTML = db.condominios.filter(c => c.hasFuncionarios).map(c => `<option value="${c.id}">${c.condominio}</option>`).join('');

            if (item) {
                document.getElementById('ferias-modal-title').textContent = 'Editar Agendamento';
                document.getElementById('ferias-id').value = item.id;
                condoSelect.value = item.condominioId;
                document.getElementById('ferias-funcionario').value = item.funcionario;
                document.getElementById('ferias-inicio').value = item.inicioGozo;
                document.getElementById('ferias-fim').value = item.fimGozo;
            } else {
                document.getElementById('ferias-modal-title').textContent = 'Agendar Férias';
                document.getElementById('ferias-id').value = '';
            }
            modal.classList.add('show');
        };

        document.getElementById('add-ferias-btn').addEventListener('click', () => openModal());
        document.getElementById('close-ferias-modal').addEventListener('click', () => modal.classList.remove('show'));

        form.addEventListener('submit', (e) => {
            e.preventDefault();
            const id = document.getElementById('ferias-id').value;
            const data = {
                condominioId: parseInt(document.getElementById('ferias-condominio').value),
                funcionario: document.getElementById('ferias-funcionario').value,
                inicioGozo: document.getElementById('ferias-inicio').value,
                fimGozo: document.getElementById('ferias-fim').value,
            };
            if (id) {
                const index = feriasData.findIndex(f => f.id == id);
                feriasData[index] = { ...feriasData[index], ...data };
            } else {
                data.id = Date.now();
                feriasData.push(data);
            }
            saveData();
            renderTable();
            modal.classList.remove('show');
        });

        table.addEventListener('click', (e) => {
            const button = e.target.closest('button');
            if (!button) return;
            const id = button.closest('tr').dataset.id;
            if (button.classList.contains('edit-btn')) {
                const item = feriasData.find(f => f.id == id);
                openModal(item);
            }
            if (button.classList.contains('delete-btn')) {
                if (confirm('Tem certeza que deseja excluir este agendamento de férias?')) {
                    feriasData = feriasData.filter(f => f.id != id);
                    saveData();
                    renderTable();
                }
            }
        });

        renderTable();
    }

    // PÁGINA DE GESTÃO DO 13º (rh-decimo-terceiro.html)
    if (currentPage === 'rh-decimo-terceiro.html') {
        let decimoData = db.decimoTerceiro || [];
        const table = document.getElementById('rh-decimo-table');
        const ano = new Date().getFullYear();

        const saveData = () => { db.decimoTerceiro = decimoData; localStorage.setItem('appDatabase', JSON.stringify(db)); };

        const renderTable = () => {
            db.condominios.forEach(condo => {
                const exists = decimoData.some(d => d.condominioId === condo.id && d.ano === ano);
                if (!exists && condo.hasFuncionarios) {
                    decimoData.push({ id: Date.now() + Math.random(), condominioId: condo.id, ano: ano, parcela1: '', parcela2: '' });
                }
            });
            saveData();

            let tableHtml = `<thead><tr><th>Condomínio</th><th>1ª Parcela (Paga em)</th><th>2ª Parcela (Paga em)</th><th>Status (Ano ${ano})</th></tr></thead><tbody>`;
            db.condominios.forEach(condo => {
                const item = decimoData.find(d => d.condominioId === condo.id && d.ano === ano);
                const isDisabled = !condo.hasFuncionarios;
                let status = { text: 'N/A', class: 'status-no-date' };
                if (!isDisabled && item) {
                    if (item.parcela1 && item.parcela2) status = { text: 'Finalizado', class: 'status-done' };
                    else if (item.parcela1) status = { text: '1ª Parcela Paga', class: 'status-circulating' };
                    else status = { text: 'Pendente', class: 'status-pending' };
                }

                tableHtml += `
                    <tr data-id="${item ? item.id : ''}" class="${isDisabled ? 'disabled-row' : ''}">
                        <td class="condo-name-cell">${condo.condominio}</td>
                        <td><input type="text" class="date-input" data-field="parcela1" value="${item && item.parcela1 ? new Date(item.parcela1).toLocaleDateString('pt-BR', {timeZone:'UTC'}) : ''}" placeholder="DD/MM/AAAA" ${isDisabled ? 'disabled' : ''}></td>
                        <td><input type="text" class="date-input" data-field="parcela2" value="${item && item.parcela2 ? new Date(item.parcela2).toLocaleDateString('pt-BR', {timeZone:'UTC'}) : ''}" placeholder="DD/MM/AAAA" ${isDisabled ? 'disabled' : ''}></td>
                        <td><span class="status-badge ${status.class}">${status.text}</span></td>
                    </tr>`;
            });
            tableHtml += `</tbody>`;
            table.innerHTML = tableHtml;
        };

        table.addEventListener('change', (e) => {
            if (e.target.matches('.date-input')) {
                const id = e.target.closest('tr').dataset.id;
                const field = e.target.dataset.field;
                const item = decimoData.find(d => d.id == id);
                if (item) {
                    const [day, month, year] = e.target.value.split('/');
                    item[field] = e.target.value ? `${year}-${month}-${day}` : '';
                    saveData();
                    renderTable();
                }
            }
        });

        renderTable();
    }

    // PÁGINA DE GESTÃO DE PARCELAMENTOS (rh-parcelamentos.html)
    if (currentPage === 'rh-parcelamentos.html') {
        let parcelamentosData = db.parcelamentos || [];
        const table = document.getElementById('rh-parcelamentos-table');
        const modal = document.getElementById('parcelamento-modal');
        const form = document.getElementById('parcelamento-form');

        const saveData = () => { db.parcelamentos = parcelamentosData; localStorage.setItem('appDatabase', JSON.stringify(db)); };

        const renderTable = () => {
            let tableHtml = `<thead><tr><th>Condomínio</th><th>Tipo</th><th>Competência</th><th>Valor Total</th><th>Nº Parcelas</th><th>Valor Parcela</th><th>Status</th><th>Ações</th></tr></thead><tbody>`;
            parcelamentosData.forEach(item => {
                const condo = db.condominios.find(c => c.id === item.condominioId);
                const valorParcela = item.valorTotal && item.totalParcelas ? (item.valorTotal / item.totalParcelas) : 0;
                tableHtml += `
                    <tr data-id="${item.id}">
                        <td class="condo-name-cell">${condo.condominio}</td>
                        <td>${item.tipo}</td>
                        <td>${new Date(item.competencia + '-02').toLocaleDateString('pt-BR', {month:'short', year:'numeric'})}</td>
                        <td>${new Intl.NumberFormat('pt-BR', {style:'currency', currency:'BRL'}).format(item.valorTotal)}</td>
                        <td>${item.totalParcelas}</td>
                        <td>${new Intl.NumberFormat('pt-BR', {style:'currency', currency:'BRL'}).format(valorParcela)}</td>
                        <td><span class="status-badge status-circulating">Ativo</span></td>
                        <td class="actions">
                            <button class="edit-btn" title="Editar"><i class="fa-solid fa-pencil"></i></button>
                            <button class="comment-btn" title="Comentários"><i class="fa-solid fa-comments"></i></button>
                            <button class="delete-btn" title="Excluir"><i class="fa-solid fa-trash-can"></i></button>
                        </td>
                    </tr>`;
            });
            tableHtml += `</tbody>`;
            table.innerHTML = tableHtml;
        };

        const openModal = (item = null) => {
            form.reset();
            const condoSelect = document.getElementById('parcelamento-condominio');
            condoSelect.innerHTML = db.condominios.filter(c => c.hasFuncionarios).map(c => `<option value="${c.id}">${c.condominio}</option>`).join('');

            if (item) {
                document.getElementById('parcelamento-modal-title').textContent = 'Editar Parcelamento';
                document.getElementById('parcelamento-id').value = item.id;
                condoSelect.value = item.condominioId;
                document.getElementById('parcelamento-tipo').value = item.tipo;
                document.getElementById('parcelamento-competencia').value = item.competencia;
                document.getElementById('parcelamento-valor-total').value = item.valorTotal;
                document.getElementById('parcelamento-total-parcelas').value = item.totalParcelas;
            } else {
                document.getElementById('parcelamento-modal-title').textContent = 'Novo Parcelamento';
                document.getElementById('parcelamento-id').value = '';
            }
            modal.classList.add('show');
        };

        document.getElementById('add-parcelamento-btn').addEventListener('click', () => openModal());
        document.getElementById('close-parcelamento-modal').addEventListener('click', () => modal.classList.remove('show'));

        form.addEventListener('submit', (e) => {
            e.preventDefault();
            const id = document.getElementById('parcelamento-id').value;
            const data = {
                condominioId: parseInt(document.getElementById('parcelamento-condominio').value),
                tipo: document.getElementById('parcelamento-tipo').value,
                competencia: document.getElementById('parcelamento-competencia').value,
                valorTotal: parseFloat(document.getElementById('parcelamento-valor-total').value),
                totalParcelas: parseInt(document.getElementById('parcelamento-total-parcelas').value),
                comments: id ? parcelamentosData.find(p=>p.id==id).comments : []
            };
            if (id) {
                const index = parcelamentosData.findIndex(p => p.id == id);
                parcelamentosData[index] = { ...parcelamentosData[index], ...data };
            } else {
                data.id = Date.now();
                parcelamentosData.push(data);
            }
            saveData();
            renderTable();
            modal.classList.remove('show');
        });

        // Lógica para comentários e exclusão (simplificada)
        table.addEventListener('click', (e) => {
            const button = e.target.closest('button');
            if (!button) return;
            const id = button.closest('tr').dataset.id;
            if (button.classList.contains('delete-btn')) {
                if (confirm('Tem certeza que deseja excluir este parcelamento?')) {
                    parcelamentosData = parcelamentosData.filter(p => p.id != id);
                    saveData();
                    renderTable();
                }
            }
            if (button.classList.contains('edit-btn')) {
                const item = parcelamentosData.find(p => p.id == id);
                openModal(item);
            }
            if (button.classList.contains('comment-btn')) {
                alert('Funcionalidade de comentários para parcelamentos em desenvolvimento.');
            }
        });

        renderTable();
    }

    // PÁGINA DE PROTOCOLOS DE CHEGADA (exped-chegada.html)
    if (currentPage === 'exped-chegada.html') {
        // A página foi desativada, a lógica foi removida.
    }

    // PÁGINA DE CONTROLE DE BOLETOS (cob-bo.html)
    if (currentPage === 'cob-bo.html') {
        let boletosData = db.boletos || [];
        const tableBody = document.getElementById('boleto-table-body');
        let displayedDate = new Date(); // Mês de trabalho
        let activeFilter = 'all'; // Filtro ativo, 'all' por padrão

        // --- Lógica do Modal de Seleção de Mês ---
        const monthPickerModal = document.getElementById('month-picker-modal');
        const reportMonthInput = document.getElementById('report-month-input');
        const generateFromModalBtn = document.getElementById('generate-report-from-modal-btn');
        const closeMonthPickerModalBtn = document.getElementById('close-month-picker-modal');

        const openMonthPickerModal = () => {
            const year = displayedDate.getFullYear();
            const month = (displayedDate.getMonth() + 1).toString().padStart(2, '0');
            reportMonthInput.value = `${year}-${month}`;
            monthPickerModal.classList.add('show');
        };

        const closeMonthPickerModal = () => {
            monthPickerModal.classList.remove('show');
        };

        closeMonthPickerModalBtn.addEventListener('click', closeMonthPickerModal);
        document.getElementById('generate-boleto-report-btn').addEventListener('click', openMonthPickerModal);

        const saveData = () => {
            // Salva tanto os boletos quanto os condomínios (caso o vencimento mude)
            db.boletos = boletosData;
            db.condominios = db.condominios;
            localStorage.setItem('appDatabase', JSON.stringify(db));
        };

        const getBoletoStatus = (item, balanceteFechado) => {
            if (item.dataEnvioEmail) return { text: 'Finalizado', class: 'status-done' };
            if (item.dataEnvioCond) return { text: 'Enviado ao Cond.', class: 'status-done' }; // Mantido curto para caber na tabela
            if (item.dataImpressao) return { text: 'Impresso', class: 'status-circulating' }; // Andamento
            if (balanceteFechado) return { text: 'Aguardando Impressão', class: 'status-circulating' };
            return { text: 'Balancete Pendente', class: 'status-pending' };
        };

        const renderTable = () => {
            // 1. Define as competências
            const workDate = new Date(displayedDate);
            const boletoCompetenceDate = new Date(workDate.getFullYear(), workDate.getMonth() + 1, 1);
            const balanceteCompetenceDate = new Date(workDate.getFullYear(), workDate.getMonth() - 1, 1);

            const boletoCompetenceStr = `${boletoCompetenceDate.getFullYear()}-${(boletoCompetenceDate.getMonth() + 1).toString().padStart(2, '0')}`;
            const balanceteCompetenceStr = `${balanceteCompetenceDate.getFullYear()}-${(balanceteCompetenceDate.getMonth() + 1).toString().padStart(2, '0')}`;

            // 2. Atualiza os títulos
            document.getElementById('current-month-year').textContent = workDate.toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' }).replace(/^\w/, c => c.toUpperCase());
            document.getElementById('work-month-year').textContent = workDate.toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' }).replace(/^\w/, c => c.toUpperCase());
            document.getElementById('boleto-month-year').textContent = boletoCompetenceDate.toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' }).replace(/^\w/, c => c.toUpperCase());
            document.getElementById('balancete-month-year').textContent = balanceteCompetenceDate.toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' }).replace(/^\w/, c => c.toUpperCase());
            
            const monthPicker = document.getElementById('month-picker');
            monthPicker.value = `${workDate.getFullYear()}-${(workDate.getMonth() + 1).toString().padStart(2, '0')}`;

            // 3. Garante que todos os condomínios tenham uma entrada para a competência do boleto
            db.condominios.forEach(condo => {
                const exists = boletosData.some(b => b.condominioId === condo.id && b.competencia === boletoCompetenceStr);
                if (!exists) {
                    boletosData.push({
                        id: Date.now() + Math.random(),
                        condominioId: condo.id,
                        competencia: boletoCompetenceStr,
                        dataGeracaoBoleto: '', dataEnvioRemessa: '',
                        dataImpressao: '', dataEnvioCond: '',
                        dataCotaExtra: '', dataEnvioEmail: ''
                    });
                }
            });
            saveData();

            tableBody.innerHTML = '';

            // Objeto para contar os status
            let statusCounts = {
                pendente: 0,
                andamento: 0,
                finalizado: 0
            };

            // 4. Renderiza a tabela
            const filteredData = boletosData.filter(item => item.competencia === boletoCompetenceStr);

            filteredData.forEach(item => {
                const condo = db.condominios.find(c => c.id === item.condominioId);
                if (!condo) return;

                // Busca a data do balancete fechado na outra tabela
                const balanceteOrigem = db.balancetes.find(b => b.condominioId === condo.id && b.competencia === balanceteCompetenceStr);
                const balanceteFechadoDate = balanceteOrigem ? balanceteOrigem.balanceteFechado : '';
                const isProcessoLiberado = !!balanceteFechadoDate;

                // Contagem de status para o dashboard
                const statusInfo = getBoletoStatus(item, isProcessoLiberado);
                let filterCategory = '';
                if (statusInfo.class === 'status-pending') {
                    statusCounts.pendente++;
                    filterCategory = 'pendente';
                } else if (statusInfo.class === 'status-circulating') {
                    statusCounts.andamento++;
                    filterCategory = 'andamento';
                } else if (statusInfo.class === 'status-done') {
                    statusCounts.finalizado++;
                    filterCategory = 'finalizado';
                }

                const status = getBoletoStatus(item, isProcessoLiberado);
                const row = document.createElement('tr');
                row.dataset.id = item.id;

                const createDateCell = (dateValue, field, disabled) => {
                    const formattedDate = dateValue ? new Date(dateValue).toLocaleDateString('pt-BR', {timeZone: 'UTC'}) : '';
                    return `<td><input type="text" class="date-input" placeholder="DD/MM/AAAA" data-field="${field}" value="${formattedDate}" ${disabled ? 'disabled' : ''}></td>`;
                };

                const createCotaExtraCell = (dateValue, disabled) => {
                    if (dateValue) {
                        const formattedDate = new Date(dateValue).toLocaleDateString('pt-BR', {timeZone: 'UTC'});
                        return `
                            <td class="cota-extra-cell">
                                <span>${formattedDate}</span>
                                <button class="edit-cota-btn" title="Editar Data"><i class="fa-solid fa-pencil"></i></button>
                                <button class="remove-cota-btn" title="Remover"><i class="fa-solid fa-times"></i></button>
                            </td>`;
                    } else {
                        return `<td><input type="checkbox" data-field="cotaExtraCheck" ${disabled ? 'disabled' : ''}></td>`;
                    }
                };

                row.innerHTML = `
                    <td class="condo-name-cell">${condo.condominio}</td>
                    <td><input type="number" class="vencimento-input" data-condo-id="${condo.id}" value="${condo.vencimentoBoleto || ''}" min="1" max="31" placeholder="Dia"></td>
                    <td>${balanceteFechadoDate ? new Date(balanceteFechadoDate).toLocaleDateString('pt-BR', {timeZone: 'UTC'}) : '<span class="status-badge status-pending">Pendente</span>'}</td>
                    ${createDateCell(item.dataGeracaoBoleto, 'dataGeracaoBoleto', !isProcessoLiberado)}
                    ${createDateCell(item.dataEnvioRemessa, 'dataEnvioRemessa', !isProcessoLiberado)}
                    ${createDateCell(item.dataImpressao, 'dataImpressao', !isProcessoLiberado)}
                    ${createDateCell(item.dataEnvioCond, 'dataEnvioCond', !isProcessoLiberado)}
                    ${createCotaExtraCell(item.dataCotaExtra, !isProcessoLiberado)}
                    ${createDateCell(item.dataEnvioEmail, 'dataEnvioEmail', !isProcessoLiberado)}
                    <td><span class="status-badge ${status.class}">${status.text}</span></td>
                `;
                tableBody.appendChild(row);

                // Aplica o filtro de visualização
                if (activeFilter !== 'all' && activeFilter !== filterCategory) {
                    row.style.display = 'none';
                }
            });

            // 5. Renderiza o dashboard de status
            const dashboard = document.getElementById('boleto-dashboard');
            const total = statusCounts.pendente + statusCounts.andamento + statusCounts.finalizado;
            dashboard.innerHTML = `
                <div class="stat-card all-items ${activeFilter === 'all' ? 'active' : ''}" data-filter="all">
                    <div class="stat-icon"><i class="fa-solid fa-layer-group"></i></div>
                    <div class="stat-info"><span>${total}</span><p>Todos</p></div>
                </div>
                <div class="stat-card overdue ${activeFilter === 'pendente' ? 'active' : ''}" data-filter="pendente">
                    <div class="stat-icon"><i class="fa-solid fa-hourglass-start"></i></div>
                    <div class="stat-info"><span>${statusCounts.pendente}</span><p>Pendentes</p></div>
                </div>
                <div class="stat-card due-soon ${activeFilter === 'andamento' ? 'active' : ''}" data-filter="andamento">
                    <div class="stat-icon"><i class="fa-solid fa-person-running"></i></div>
                    <div class="stat-info"><span>${statusCounts.andamento}</span><p>Em Andamento</p></div>
                </div>
                <div class="stat-card ok ${activeFilter === 'finalizado' ? 'active' : ''}" data-filter="finalizado">
                    <div class="stat-icon"><i class="fa-solid fa-check-double"></i></div>
                    <div class="stat-info"><span>${statusCounts.finalizado}</span><p>Finalizados</p></div>
                </div>
            `;

            // Adiciona eventos de clique aos cards do dashboard
            document.querySelectorAll('#boleto-dashboard .stat-card').forEach(card => {
                card.addEventListener('click', () => {
                    activeFilter = card.dataset.filter;
                    // Remove a classe 'active' de todos e adiciona ao clicado
                    document.querySelectorAll('#boleto-dashboard .stat-card').forEach(c => c.classList.remove('active'));
                    card.classList.add('active');
                    renderTable(); // Re-renderiza a tabela com o filtro aplicado
                });
            });
        };

        // Define o filtro inicial como 'all'
        activeFilter = 'all';
        // --- Eventos ---
        tableBody.addEventListener('change', (e) => {
            // Salvar dia de vencimento
            if (e.target.matches('.vencimento-input')) {
                const condoId = e.target.dataset.condoId;
                const condo = db.condominios.find(c => c.id == condoId);
                if (condo) {
                    condo.vencimentoBoleto = parseInt(e.target.value) || null;
                    saveData();
                }
                return; // Para não continuar
            }

            // Salvar datas e checkbox de cota extra
            if (e.target.matches('.date-input') || e.target.matches('input[data-field="cotaExtraCheck"]')) {
                const id = e.target.closest('tr').dataset.id;
                const field = e.target.dataset.field;
                const item = boletosData.find(b => b.id == id);
                if (item) {
                    if (e.target.dataset.field === 'cotaExtraCheck' && e.target.checked) {
                        // Ao marcar a cota extra, pede a data e salva
                        const dataCota = prompt('Digite a data de envio da Cota Extra (DD/MM/AAAA):');
                        if (dataCota && /^\d{2}\/\d{2}\/\d{4}$/.test(dataCota)) {
                            const [day, month, year] = dataCota.split('/');
                            item.dataCotaExtra = `${year}-${month}-${day}`;
                        }
                    } else {
                        const [day, month, year] = e.target.value.split('/');
                        item[field] = e.target.value ? `${year}-${month}-${day}` : '';
                    }
                    saveData();
                    renderTable();
                }
            }
        });

        tableBody.addEventListener('click', (e) => {
            const button = e.target.closest('button');
            if (!button) return;

            const id = button.closest('tr').dataset.id;
            const item = boletosData.find(b => b.id == id);
            if (!item) return;

            // Remover data da cota extra
            if (button.classList.contains('remove-cota-btn')) {
                if (confirm('Tem certeza que deseja remover a data de envio da Cota Extra?')) {
                    item.dataCotaExtra = '';
                    saveData();
                    renderTable();
                }
            }

            // Editar data da cota extra
            if (button.classList.contains('edit-cota-btn')) {
                const novaData = prompt('Digite a nova data de envio da Cota Extra (DD/MM/AAAA):', new Date(item.dataCotaExtra).toLocaleDateString('pt-BR', {timeZone: 'UTC'}));
                if (novaData && /^\d{2}\/\d{2}\/\d{4}$/.test(novaData)) {
                    const [day, month, year] = novaData.split('/');
                    item.dataCotaExtra = `${year}-${month}-${day}`;
                    saveData();
                    renderTable();
                }
            }
        });

        document.getElementById('prev-month-btn').addEventListener('click', () => {
            displayedDate.setMonth(displayedDate.getMonth() - 1);
            renderTable();
        });
        document.getElementById('next-month-btn').addEventListener('click', () => {
            displayedDate.setMonth(displayedDate.getMonth() + 1);
            renderTable();
        });
        document.getElementById('today-btn').addEventListener('click', () => {
            displayedDate = new Date();
            renderTable();
        });
        document.getElementById('month-picker').addEventListener('change', (e) => {
            const [year, month] = e.target.value.split('-');
            displayedDate = new Date(year, month - 1, 15);
            renderTable();
        });

        const generateBoletoReport = (workDate) => {
            try {
                const { jsPDF } = window.jspdf;
                const doc = new jsPDF({ orientation: 'landscape' });
                const logoBase64 = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUg...'; // Substitua pelo seu Base64

                // Reutiliza a função de cabeçalho/rodapé
                const createPdfHeaderFooter = (doc, user, logoBase64) => { const addHeaderAndFooter = () => { const colors = { primary: '#00b894', dark: '#2d3436', lightText: '#ffffff', headerBg: '#f8f9fa' }; const pageCount = doc.internal.getNumberOfPages(); const pageWidth = doc.internal.pageSize.width; const pageHeight = doc.internal.pageSize.height; for (let i = 1; i <= pageCount; i++) { doc.setPage(i); doc.setFillColor(colors.headerBg); doc.rect(0, 0, pageWidth, 30, 'F'); if (logoBase64 && !logoBase64.includes('...')) { doc.addImage(logoBase64, 'PNG', 15, 8, 40, 15); } doc.setFont('helvetica', 'bold'); doc.setFontSize(18); doc.setTextColor(colors.primary); doc.text('TRANSPARE Gestão Condominial', pageWidth / 2, 15, { align: 'center' }); doc.setFillColor(colors.dark); doc.rect(0, pageHeight - 15, pageWidth, 15, 'F'); doc.setFontSize(10); doc.setTextColor(colors.lightText); doc.text('Transpare Gestão Condominial', 15, pageHeight - 6); doc.text(`Página ${i} de ${pageCount}`, pageWidth - 15, pageHeight - 6, { align: 'right' }); } }; return addHeaderAndFooter; };
                const addHeaderAndFooter = createPdfHeaderFooter(doc, user, logoBase64);

                const boletoCompetenceDate = new Date(workDate.getFullYear(), workDate.getMonth() + 1, 1);
                const boletoCompetenceStr = `${boletoCompetenceDate.getFullYear()}-${(boletoCompetenceDate.getMonth() + 1).toString().padStart(2, '0')}`;
                const workMonthTitle = workDate.toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' });
                const pageWidth = doc.internal.pageSize.width;

                // Título do relatório
                doc.setFont('helvetica', 'bold');
                doc.setFontSize(12);
                doc.setTextColor('#2d3436');
                doc.text(`Relatório de Envios de Boletos - Mês de Trabalho: ${workMonthTitle.replace(/^\w/, c => c.toUpperCase())}`, pageWidth / 2, 22, { align: 'center' });

                // Coleta os dados filtrados
                const reportData = boletosData.filter(item => item.competencia === boletoCompetenceStr);

                const head = [['Condomínio', 'Venc.', 'Balancete', 'Geração', 'Remessa', 'Impressão', 'Envio Cond.', 'Cota Extra', 'Envio Email', 'Status']];
                const body = reportData.map(item => {
                    const condo = db.condominios.find(c => c.id === item.condominioId);
                    const balanceteCompetenceDate = new Date(workDate.getFullYear(), workDate.getMonth() - 1, 1);
                    const balanceteCompetenceStr = `${balanceteCompetenceDate.getFullYear()}-${(balanceteCompetenceDate.getMonth() + 1).toString().padStart(2, '0')}`;
                    const balanceteOrigem = db.balancetes.find(b => b.condominioId === condo.id && b.competencia === balanceteCompetenceStr);
                    const balanceteFechadoDate = balanceteOrigem ? balanceteOrigem.balanceteFechado : '';
                    const status = getBoletoStatus(item, !!balanceteFechadoDate);

                    const formatDate = (dateStr) => dateStr ? new Date(dateStr).toLocaleDateString('pt-BR', {timeZone: 'UTC'}) : '-';

                    return [
                        condo.condominio,
                        condo.vencimentoBoleto || '-',
                        formatDate(balanceteFechadoDate),
                        formatDate(item.dataGeracaoBoleto),
                        formatDate(item.dataEnvioRemessa),
                        formatDate(item.dataImpressao),
                        formatDate(item.dataEnvioCond),
                        formatDate(item.dataCotaExtra),
                        formatDate(item.dataEnvioEmail),
                        status.text
                    ];
                });

                doc.autoTable({
                    head: head, body: body, startY: 35, theme: 'grid',
                    headStyles: { fillColor: '#00b894', textColor: '#ffffff', fontStyle: 'bold', fontSize: 8 },
                    styles: { cellPadding: 2, fontSize: 7, valign: 'middle' },
                    columnStyles: { 0: { cellWidth: 50, halign: 'left' } }
                });

                addHeaderAndFooter();
                doc.setPage(1);
                doc.setFontSize(8);
                doc.setTextColor('#2d3436');
                doc.text(`Emitido por: ${user.name}`, doc.internal.pageSize.width - 15, 15, { align: 'right' });
                doc.text(`Data: ${new Date().toLocaleString('pt-BR')}`, doc.internal.pageSize.width - 15, 20, { align: 'right' });
                doc.save(`relatorio_boletos_${workDate.getMonth() + 1}_${workDate.getFullYear()}.pdf`);
            } catch (error) {
                console.error("Erro ao gerar PDF de boletos:", error);
                alert("Ocorreu um erro ao gerar o relatório.");
            }
        };

        generateFromModalBtn.addEventListener('click', () => {
            const [year, month] = reportMonthInput.value.split('-');
            const dateForReport = new Date(year, month - 1, 15);
            generateBoletoReport(dateForReport);
            closeMonthPickerModal();
        });

        renderTable();
    }

    // PÁGINA DE SERVIÇOS ORDINÁRIOS
    if (currentPage === 'adm-so.html') {
        const tableBody = document.getElementById('so-table-body');        
        let allCondos = db.condominios || [];
        let soData = allCondos; // Temporariamente, todos veem tudo
        let searchTerm = '';
        let activeFilter = null;

        const saveData = () => {
            db.condominios = soData;
            localStorage.setItem('appDatabase', JSON.stringify(db));
        };

        const parseDate = (dateStr) => {
            if (!dateStr || !/^\d{2}\/\d{2}\/\d{4}$/.test(dateStr)) return null;
            const [day, month, year] = dateStr.split('/');
            return `${year}-${month}-${day}`;
        };
        
        const getServiceStatus = (item, service) => {
            if (item.notMonitored && item.notMonitored[service]) return 'not-monitored';
            const dateString = item[service];
            if (!dateString) return 'no-date';
            const today = new Date();
            const dueDate = new Date(dateString);
            today.setHours(0, 0, 0, 0);
            dueDate.setDate(dueDate.getDate() + 1);

            const diffTime = dueDate - today;
            const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));

            if (diffDays < 0) return 'overdue';
            if (diffDays <= 30) return 'due-soon';
            return 'ok';
        };

        const renderTable = () => {
            soData = allCondos; // Garante que todos os dados sejam sempre exibidos
            if (!tableBody) return;
            tableBody.innerHTML = '';
            let counters = { overdue: 0, 'due-soon': 0, ok: 0, 'no-date': 0 };
            const notifications = [];

            const searchedData = soData.filter(item => 
                item.condominio.toLowerCase().includes(searchTerm.toLowerCase())
            );

            searchedData.forEach(item => {
                const row = document.createElement('tr');
                row.dataset.id = item.id;
                let rowHtml = `<td class="condo-name-cell">${item.condominio}</td>`;
                let rowHasStatus = { overdue: false, 'due-soon': false, 'no-date': false, ok: true };
                
                ['seguro', 'extintores', 'reservatorio', 'dedetizacao', 'succao', 'certificadoDigital'].forEach(service => {
                    const status = getServiceStatus(item, service);
                    const formattedDate = item[service] ? new Date(item[service]).toLocaleDateString('pt-BR', {timeZone: 'UTC'}) : '';
                    rowHtml += `<td class="${status}"><input type="text" class="date-input" placeholder="DD/MM/AAAA" data-service="${service}" value="${formattedDate}"></td>`;
                    
                    if (status !== 'not-monitored') {
                        counters[status]++;
                    }

                    if (status === 'overdue' || status === 'due-soon') {
                        notifications.push({ condo: item.condominio, service, status: 'Vencido', date: formattedDate });
                        rowHasStatus[status] = true;
                        rowHasStatus.ok = false;
                    }
                    if (status === 'no-date') {
                        rowHasStatus['no-date'] = true;
                        rowHasStatus.ok = false;
                    }
                });

                rowHtml += `
                    <td class="actions">
                        <button class="whatsapp-btn" title="Notificar via WhatsApp"><i class="fa-brands fa-whatsapp"></i></button>
                        <button class="email-btn" title="Notificar via E-mail"><i class="fa-solid fa-envelope"></i></button>
                        <button class="manage-monitor-btn" title="Gerenciar Serviços"><i class="fa-solid fa-sliders"></i></button>
                        <button class="comment-btn" title="Comentários"><i class="fa-solid fa-comments"></i></button>
                    </td>`;
                
                row.innerHTML = rowHtml;

                // Aplica filtro
                if (activeFilter) {
                    if (activeFilter === 'ok' && !rowHasStatus.ok) {
                        row.classList.add('hidden');
                    } else if (activeFilter !== 'ok' && !rowHasStatus[activeFilter]) {
                        row.classList.add('hidden');
                    }
                }

                tableBody.appendChild(row);
            });

            // Atualiza o dashboard
            document.getElementById('all-count').textContent = Object.values(counters).reduce((a, b) => a + b, 0);
            document.getElementById('overdue-count').textContent = counters.overdue;
            document.getElementById('due-soon-count').textContent = counters['due-soon'];
            document.getElementById('ok-count').textContent = counters.ok;
            document.getElementById('no-date-count').textContent = counters['no-date'];

            // Atualiza notificações
            const notificationBadge = document.getElementById('notification-badge');
            const notificationList = document.getElementById('notification-list');
            notificationBadge.textContent = notifications.length;
            notificationList.innerHTML = notifications.length > 0
                ? notifications.map(n => `<div class="notification-item ${n.status === 'Vencido' ? 'overdue' : 'due-soon'}"><div class="item-main"><b>${n.condo}</b>: ${n.service} ${n.status.toLowerCase()}.</div><div class="item-sub">Vencimento: ${n.date}</div></div>`).join('')
                : '<div class="notification-item">Nenhuma notificação.</div>';
        };

        tableBody.addEventListener('change', (e) => {
            if (e.target.matches('input')) {
                const row = e.target.closest('tr');
                const id = row.dataset.id;
                const item = soData.find(d => d.id == id);

                if (item && e.target.matches('.date-input')) {
                    const service = e.target.dataset.service;
                    const parsed = parseDate(e.target.value);
                    item[service] = parsed;
                }
                saveData();
                renderTable();
            }
        });

        tableBody.addEventListener('click', (e) => {
            const button = e.target.closest('button');
            if (!button) return;

            const row = button.closest('tr');
            const id = row.dataset.id;
            const item = soData.find(d => d.id == id);
            if (!item) return;

            if (button.classList.contains('whatsapp-btn')) {
                let userPhone = item.whatsapp;

                if (!userPhone || userPhone.trim() === '') {
                    alert(`O condomínio "${item.condominio}" não possui um número de WhatsApp cadastrado. Por favor, adicione o número na tela de "Cadastro de Condomínios".`);
                    return;
                }

                let message = `*Assunto: Notificação de Vencimentos - Condomínio ${item.condominio}* 🏢\n\n`;
                message += `Prezados,\n\nEm conformidade com as nossas responsabilidades de gestão, segue um resumo atualizado sobre o status dos serviços ordinários do seu condomínio:\n\n`;

                let hasIssues = false;
                ['seguro', 'extintores', 'reservatorio', 'dedetizacao', 'succao', 'certificadoDigital'].forEach(service => {
                    const status = getServiceStatus(item, service);
                    const formattedDate = item[service] ? new Date(item[service]).toLocaleDateString('pt-BR', { timeZone: 'UTC' }) : 'N/D';
                    const serviceName = service.charAt(0).toUpperCase() + service.slice(1).replace('Digital', ' Digital');

                    if (status === 'overdue') {
                        message += `🔴 *${serviceName}:* Vencido em ${formattedDate}\n`;
                        hasIssues = true;
                    } else if (status === 'due-soon') {
                        message += `🟡 *${serviceName}:* Próximo do vencimento em ${formattedDate}\n`;
                        hasIssues = true;
                    }
                });

                if (!hasIssues) {
                    message += `✅ Ótima notícia! Todos os serviços monitorados estão em dia.\n\n`;
                }

                message += `\n*Nota Legal:* Lembramos que a manutenção preventiva e a regularidade destes serviços são de responsabilidade do síndico, conforme o Art. 1.348 do Código Civil, para garantir a segurança e o bem-estar de todos os condôminos.\n\n`;
                message += `Atenciosamente,\n\n*${user.name}*\n_Transpare Gestão Condominial_`;

                const whatsappUrl = `https://web.whatsapp.com/send?phone=${userPhone}&text=${encodeURIComponent(message)}`;
                window.open(whatsappUrl, '_blank');
            }

            if (button.classList.contains('comment-btn')) {
                openCommentModal(id);
            }

            if (button.classList.contains('manage-monitor-btn')) {
                openMonitorModal(id);
            }
        });

        document.getElementById('bell-icon').addEventListener('click', () => {
            document.getElementById('notification-dropdown').classList.toggle('show');
        });

        // Fecha o dropdown de notificações se clicar fora
        window.addEventListener('click', (e) => {
            const bell = document.querySelector('.notification-bell');
            if (bell && !bell.contains(e.target)) {
                document.getElementById('notification-dropdown').classList.remove('show');
            }
        });

        const commentModal = document.getElementById('comment-modal');
        const commentForm = document.getElementById('comment-form');
        let currentCondoId = null;

        const openCommentModal = (id) => {
            currentCondoId = id;
            const item = soData.find(d => d.id == id);
            document.getElementById('comment-condo-name').textContent = item.condominio;
            const commentList = document.getElementById('comment-list');
            commentList.innerHTML = item.comments.map(c => `
                <div class="comment-item">
                    <p>${c.text}</p>
                    <span>Por <b>${c.user}</b> em ${new Date(c.timestamp).toLocaleString('pt-BR')}</span>
                </div>
            `).join('');
            commentModal.classList.add('show');
        };
        document.getElementById('close-comment-modal').addEventListener('click', () => commentModal.classList.remove('show'));
        commentForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const text = document.getElementById('comment-text').value;
            const item = soData.find(d => d.id == currentCondoId);
            item.comments.push({ user: user.name, text, timestamp: new Date().toISOString() });
            saveData();
            openCommentModal(currentCondoId);
            e.target.reset();
        });

        const monitorModal = document.getElementById('monitor-modal');
        let currentMonitorCondoId = null;

        const openMonitorModal = (id) => {
            currentMonitorCondoId = id;
            const item = soData.find(d => d.id == id);
            document.getElementById('monitor-condo-name').textContent = item.condominio;
            const monitorList = document.getElementById('monitor-list');
            monitorList.innerHTML = ['seguro', 'extintores', 'reservatorio', 'dedetizacao', 'succao', 'certificadoDigital'].map(service => `
                <label class="monitor-item">
                    <input type="checkbox" data-service="${service}" ${item.notMonitored[service] ? '' : 'checked'}>
                    <span>${service.charAt(0).toUpperCase() + service.slice(1).replace('Digital', ' Digital')}</span>
                </label>
            `).join('');
            monitorModal.classList.add('show');
        };

        document.getElementById('close-monitor-modal').addEventListener('click', () => monitorModal.classList.remove('show'));
        document.getElementById('save-monitor-btn').addEventListener('click', () => {
            const item = soData.find(d => d.id == currentMonitorCondoId);
            document.querySelectorAll('#monitor-list input[type="checkbox"]').forEach(checkbox => {
                const service = checkbox.dataset.service;
                if (!checkbox.checked) {
                    item.notMonitored[service] = true;
                } else {
                    delete item.notMonitored[service];
                }
            });
            saveData();
            renderTable();
            monitorModal.classList.remove('show');
        });

        document.querySelectorAll('.stat-card').forEach(card => {
            card.addEventListener('click', () => {
                const filter = card.dataset.filter;
                if (card.classList.contains('active')) {
                    card.classList.remove('active');
                    activeFilter = null;
                } else {
                    document.querySelectorAll('.stat-card').forEach(c => c.classList.remove('active'));
                    card.classList.add('active');
                    activeFilter = filter;
                }
                renderTable();
            });
        });

        document.getElementById('search-input').addEventListener('input', (e) => {
            searchTerm = e.target.value;
            renderTable();
        });
        window.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                commentModal.classList.remove('show');
                monitorModal.classList.remove('show');
            }
        });

        // Função base para gerar cabeçalho e rodapé, para ser reutilizada
        const createPdfHeaderFooter = (doc, user, logoBase64) => {
            const addHeaderAndFooter = () => {
                const colors = { // Cores específicas para o header/footer
                    primary: '#00b894',
                    dark: '#2d3436',
                    lightText: '#ffffff',
                    headerBg: '#f8f9fa'
                };

                const pageCount = doc.internal.getNumberOfPages();
                const pageWidth = doc.internal.pageSize.width;
                const pageHeight = doc.internal.pageSize.height;

                    for (let i = 1; i <= pageCount; i++) {
                        doc.setPage(i);

                        // Fundo do cabeçalho
                        doc.setFillColor(colors.headerBg);
                        doc.rect(0, 0, pageWidth, 30, 'F');

                        // Logo
                        if (logoBase64 && !logoBase64.includes('...')) {
                            doc.addImage(logoBase64, 'PNG', 15, 8, 40, 15);
                        }

                        // Título
                        doc.setFont('helvetica', 'bold');
                        doc.setFontSize(18);
                        doc.setTextColor(colors.primary);
                        doc.text('TRANSPARE Gestão Condominial', pageWidth / 2, 15, { align: 'center' });

                        // Fundo do rodapé
                        doc.setFillColor(colors.dark);
                        doc.rect(0, pageHeight - 15, pageWidth, 15, 'F');

                        // Rodapé
                        doc.setFontSize(10);
                        doc.setTextColor(colors.lightText);
                        doc.text('Transpare Gestão Condominial', 15, pageHeight - 6);
                        doc.text(`Página ${i} de ${pageCount}`, pageWidth - 15, pageHeight - 6, { align: 'right' });
                    }
            };
            return addHeaderAndFooter;
        };

        // --- LÓGICA PARA GERAR RELATÓRIO DE VENCIDOS ---
        const generateOverdueReport = () => {
            try {
                const { jsPDF } = window.jspdf;
                const doc = new jsPDF({ orientation: 'portrait' }); // Retrato é melhor para esta lista
                const logoBase64 = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUg...'; // Substitua '...' pelo seu código Base64
                const addHeaderAndFooter = createPdfHeaderFooter(doc, user, logoBase64);

                const colors = { primary: '#00b894', dark: '#2d3436', lightText: '#ffffff', overdue: '#e74c3c' };
                const pageWidth = doc.internal.pageSize.width;

                // Título específico do relatório
                doc.setFont('helvetica', 'bold');
                doc.setFontSize(12);
                doc.setTextColor(colors.dark);
                doc.text('Relatório de Serviços Vencidos', pageWidth / 2, 22, { align: 'center' });

                // --- COLETA DE DADOS VENCIDOS ---
                const head = [['Serviço Vencido', 'Condomínio', 'Data de Vencimento']];
                const body = [];
                const serviceNameMap = {
                    'seguro': 'Seguro', 'extintores': 'Extintores', 'reservatorio': 'Reservatório',
                    'dedetizacao': 'Dedetização', 'succao': 'Sucção', 'certificadoDigital': 'Cert. Digital'
                };

                soData.forEach(item => {
                    Object.keys(serviceNameMap).forEach(serviceKey => {
                        const status = getServiceStatus(item, serviceKey);
                        if (status === 'overdue') {
                            body.push([
                                serviceNameMap[serviceKey],
                                item.condominio,
                                new Date(item[serviceKey]).toLocaleDateString('pt-BR', {timeZone: 'UTC'})
                            ]);
                        }
                    });
                });

                if (body.length === 0) {
                    doc.setFontSize(12);
                    doc.setTextColor(colors.dark);
                    doc.text('Ótima notícia! Nenhum serviço vencido encontrado.', pageWidth / 2, 45, { align: 'center' });
                } else {
                    doc.autoTable({
                        head: head,
                        body: body,
                        startY: 35,
                        theme: 'grid',
                        headStyles: { fillColor: colors.overdue, textColor: colors.lightText, fontStyle: 'bold' },
                        styles: { cellPadding: 3, fontSize: 10, valign: 'middle', halign: 'center' },
                        columnStyles: { 1: { halign: 'left' } }
                    });
                }

                addHeaderAndFooter();

                // Adiciona informações de emissão
                doc.setPage(1);
                doc.setFontSize(8);
                doc.setTextColor(colors.dark);
                doc.text(`Emitido por: ${user.name}`, doc.internal.pageSize.width - 15, 15, { align: 'right' });
                doc.text(`Data: ${new Date().toLocaleString('pt-BR')}`, doc.internal.pageSize.width - 15, 20, { align: 'right' });

                doc.save('relatorio_servicos_vencidos.pdf');

            } catch (error) {
                console.error("Erro ao gerar PDF de vencidos:", error);
                alert("Ocorreu um erro ao gerar o relatório de vencidos.");
            }
        };

        // --- LÓGICA PARA GERAR RELATÓRIO COMPLETO ---
        const generateFullReport = () => {
            try {
                const { jsPDF } = window.jspdf;
                const doc = new jsPDF({ orientation: 'landscape' });
                const logoBase64 = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUg...'; // Substitua '...' pelo seu código Base64
                const addHeaderAndFooter = createPdfHeaderFooter(doc, user, logoBase64);

                const colors = { primary: '#00b894', dark: '#2d3436', lightText: '#ffffff' };
                const pageWidth = doc.internal.pageSize.width;

                // Título específico do relatório
                doc.setFont('helvetica', 'bold');
                doc.setFontSize(12);
                doc.setTextColor(colors.dark);
                doc.text('Relatório de Monitoramento de Serviços', pageWidth / 2, 22, { align: 'center' });

                // --- SUMÁRIO COM INDICADORES ---
                // --- SUMÁRIO COM INDICADORES ---
                const stats = [
                    { label: 'Serviços Vencidos:', value: document.getElementById('overdue-count').textContent },
                    { label: 'Serviços a Vencer (30 dias):', value: document.getElementById('due-soon-count').textContent },
                    { label: 'Serviços em Dia:', value: document.getElementById('ok-count').textContent },
                    { label: 'Serviços Sem Data:', value: document.getElementById('no-date-count').textContent }
                ];

                let startX = 15;
                let startY = 40;

                doc.setTextColor(colors.dark);
                doc.setFontSize(12);
                doc.setFont('helvetica', 'bold');
                doc.text('Sumário Executivo', startX, startY - 5);
                
                doc.setFontSize(10);
                doc.setFont('helvetica', 'normal');
                stats.forEach((stat, index) => {
                    doc.text(`- ${stat.label}`, startX + 5, startY + (index * 7));
                    doc.setFont('helvetica', 'bold');
                    doc.text(stat.value, startX + 60, startY + (index * 7));
                    doc.setFont('helvetica', 'normal');
                });
                
                let finalY = startY + (stats.length * 7) + 5;

                // --- TABELA DE DADOS ---
                const head = [['Condomínio', 'Seguro', 'Extintores', 'Reservatório', 'Dedetização', 'Sucção', 'Cert. Digital']];
                const body = soData.map(item => {
                    let row = { condominio: item.condominio };
                    head[0].slice(1).forEach(serviceName => {
                        const serviceKey = serviceName.charAt(0).toLowerCase() + serviceName.slice(1).replace(' ', '').replace('Cert.D', 'certificadoD');
                        const serviceKeyFixed = serviceKey === 'certificadoDigital' ? serviceKey : serviceKey.replace('D', 'd');
                        
                        const text = item.notMonitored[serviceKeyFixed] ? 'N/M' : (item[serviceKeyFixed] ? new Date(item[serviceKeyFixed]).toLocaleDateString('pt-BR', {timeZone: 'UTC'}) : '-');
                        row[serviceKeyFixed] = text;
                    });
                    return Object.values(row);
                });

                doc.autoTable({
                    head: head,
                    body: body,
                    startY: finalY,
                    theme: 'grid', // Usar 'grid' para ter um fundo branco uniforme e bordas
                    headStyles: { fillColor: colors.primary, textColor: colors.lightText, fontStyle: 'bold' },
                    styles: { cellPadding: 3, fontSize: 9, halign: 'center', valign: 'middle' },
                    columnStyles: { 0: { halign: 'left' } } // Alinha o nome do condomínio à esquerda
                });

                // Adiciona cabeçalho e rodapé a todas as páginas
                addHeaderAndFooter();

                // Adiciona informações de emissão no cabeçalho da primeira página
                doc.setPage(1);
                doc.setFontSize(8);
                doc.setTextColor(colors.dark);
                doc.text(`Emitido por: ${user.name}`, doc.internal.pageSize.width - 15, 15, { align: 'right' });
                doc.text(`Data: ${new Date().toLocaleString('pt-BR')}`, doc.internal.pageSize.width - 15, 20, { align: 'right' });
                
                doc.save('relatorio_servicos_ordinarios.pdf');
            } catch (error) {
                console.error("Erro ao gerar PDF:", error);
                alert("Ocorreu um erro ao gerar o relatório em PDF. Verifique o console para mais detalhes.");
            }
        };

        // --- CONTROLE DO DROPDOWN DE RELATÓRIOS ---
        const reportDropdownBtn = document.getElementById('report-dropdown-btn');
        const reportOptions = document.getElementById('report-options');
        const fullReportBtn = document.getElementById('generate-full-report-btn');
        const overdueReportBtn = document.getElementById('generate-overdue-report-btn');

        reportDropdownBtn.addEventListener('click', (e) => {
            e.stopPropagation(); // Impede que o clique feche o menu imediatamente
            reportOptions.classList.toggle('show');
        });

        fullReportBtn.addEventListener('click', generateFullReport);
        overdueReportBtn.addEventListener('click', generateOverdueReport);

        window.addEventListener('click', () => {
            if (reportOptions.classList.contains('show')) {
                reportOptions.classList.remove('show');
            }
        });

        renderTable();
    }

    // PÁGINA DE CADASTRO DE CONDOMÍNIOS
    if (currentPage === 'cadastro-condominios.html') {
        let condominiosData = db.condominios || CONDOMINIOS_DATA;
        const tableBody = document.getElementById('condo-table-body');
        const modal = document.getElementById('condo-modal');
        const form = document.getElementById('condo-form');
        const modalTitle = document.getElementById('condo-modal-title');
        const assignedUsersContainer = document.getElementById('assigned-users-container');
        // Temporariamente, todos podem editar
        const canEdit = true;

        const saveData = () => {
            db.condominios = condominiosData;
            localStorage.setItem('appDatabase', JSON.stringify(db));
        };

        const renderTable = () => {
            tableBody.innerHTML = '';
            condominiosData.forEach(condo => {
                const row = document.createElement('tr');
                row.dataset.id = condo.id;
                row.innerHTML = `
                    <td class="condo-name-cell">${condo.condominio}</td>
                    <td>${condo.cnpj || '-'}</td>
                    <td>${condo.sindico || '-'}</td>
                    <td>${condo.whatsapp || '-'}</td>
                    <td>${condo.email || '-'}</td>
                    <td>${condo.inicioContrato ? new Date(condo.inicioContrato).toLocaleDateString('pt-BR', {timeZone: 'UTC'}) : '-'}</td>
                    <td>${condo.fimContrato ? new Date(condo.fimContrato).toLocaleDateString('pt-BR', {timeZone: 'UTC'}) : '-'}</td>
                    <td class="actions">
                        ${canEdit ? `
                            <button class="edit-btn" title="Editar"><i class="fa-solid fa-pencil"></i></button>
                            <button class="delete-btn" title="Deletar"><i class="fa-solid fa-trash-can"></i></button>
                        ` : '<span class="no-permission">Sem permissão</span>'}
                    </td>
                `;
                tableBody.appendChild(row);
            });
        };

        const openModal = (condo = null) => {
            form.reset();
            if (condo) {
                modalTitle.textContent = 'Editar Condomínio';
                document.getElementById('condo-id').value = condo.id;
                document.getElementById('condo-nome').value = condo.condominio;
                document.getElementById('condo-cnpj').value = condo.cnpj;
                document.getElementById('condo-sindico').value = condo.sindico;
                document.getElementById('condo-telefone').value = condo.whatsapp;
                document.getElementById('condo-email').value = condo.email;
                document.getElementById('condo-inicio-contrato').value = condo.inicioContrato;
                document.getElementById('condo-fim-contrato').value = condo.fimContrato;
            } else {
                modalTitle.textContent = 'Adicionar Novo Condomínio';
                document.getElementById('condo-id').value = '';
            }

            // Popula os usuários para designação
            assignedUsersContainer.innerHTML = '';
            db.users.forEach(u => {
                const isChecked = condo && condo.assignedUsers && condo.assignedUsers.includes(u.id);
                const sectorLabel = u.sector ? `(${u.sector})` : '';
                assignedUsersContainer.innerHTML += `
                    <label class="permission-item" style="flex-direction: row; align-items: center; gap: 10px;"><input type="checkbox" class="assigned-user-checkbox" value="${u.id}" ${isChecked ? 'checked' : ''}> ${u.name} <span class="user-sector-label">${sectorLabel}</span></label>
                `;
            });

            modal.classList.add('show');
        };

        const closeModal = () => modal.classList.remove('show');

        const addCondoBtn = document.getElementById('add-condo-btn');
        if (addCondoBtn && !canEdit) {
            addCondoBtn.disabled = true;
        }
        addCondoBtn.addEventListener('click', () => openModal());
        document.getElementById('close-condo-modal').addEventListener('click', closeModal);

        form.addEventListener('submit', (e) => {
            e.preventDefault();
            const id = document.getElementById('condo-id').value;

            // Coleta os IDs dos usuários selecionados
            const assignedUserIds = [];
            document.querySelectorAll('.assigned-user-checkbox:checked').forEach(checkbox => {
                assignedUserIds.push(parseInt(checkbox.value));
            });

            // Validação da regra de negócio: não permitir dois usuários do mesmo setor
            const assignedSectors = assignedUserIds.map(id => db.users.find(u => u.id === id)?.sector).filter(Boolean);
            const uniqueSectors = new Set(assignedSectors);

            if (assignedSectors.length !== uniqueSectors.size) {
                // Encontra o setor duplicado para a mensagem de erro
                const duplicateSector = assignedSectors.find((sector, index) => assignedSectors.indexOf(sector) !== index);
                alert(`Erro: Não é permitido designar dois ou mais usuários do mesmo setor ("${duplicateSector}") para um único condomínio. Por favor, revise a seleção.`);
                return;
            }

            const condoData = {
                condominio: document.getElementById('condo-nome').value,
                cnpj: document.getElementById('condo-cnpj').value,
                sindico: document.getElementById('condo-sindico').value,
                whatsapp: document.getElementById('condo-telefone').value,
                email: document.getElementById('condo-email').value,
                inicioContrato: document.getElementById('condo-inicio-contrato').value,
                fimContrato: document.getElementById('condo-fim-contrato').value,
                assignedUsers: assignedUserIds
            };

            if (id) { // Editando
                const index = condominiosData.findIndex(c => c.id == id);
                condominiosData[index] = { ...condominiosData[index], ...condoData };
            } else { // Criando
                condoData.id = Date.now();
                // Adiciona a estrutura necessária para a página de Serviços Ordinários
                condoData.seguro = ''; condoData.extintores = ''; condoData.reservatorio = ''; condoData.dedetizacao = ''; condoData.succao = ''; condoData.certificadoDigital = '';
                condoData.comments = [];
                condoData.notMonitored = {};
                condominiosData.push(condoData);
            }
            saveData();
            renderTable();
            closeModal();
        });

        tableBody.addEventListener('click', (e) => {
            const button = e.target.closest('button');
            if (!button) return;

            const id = button.closest('tr').dataset.id;

            if (button.classList.contains('edit-btn')) {
                const condo = condominiosData.find(c => c.id == id);
                openModal(condo);
            }

            if (button.classList.contains('delete-btn')) {
                if (confirm('Tem certeza que deseja deletar este condomínio?')) {
                    condominiosData = condominiosData.filter(c => c.id != id);
                    saveData();
                    renderTable();
                }
            }
        });

        // Exportar para PDF
        document.getElementById('export-pdf-btn').addEventListener('click', () => {
            const { jsPDF } = window.jspdf;
            const doc = new jsPDF({ orientation: 'landscape' });
            // 2. COLE O MESMO CÓDIGO DA LOGO AQUI
            const logoBase64 = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUg...'; // Substitua '...' pelo seu código Base64

            doc.autoTable({
                html: '#condo-table',
                startY: 20,
                headStyles: { fillColor: [0, 184, 148] },
                didDrawPage: (data) => {
                    // Adiciona a logo
                    if (logoBase64 && !logoBase64.includes('...')) {
                        doc.addImage(logoBase64, 'PNG', data.settings.margin.left, 8, 40, 15);
                    }
                    // Título
                    doc.setFontSize(18);
                    doc.text('Relatório de Condomínios Cadastrados', data.settings.margin.left, 15);
                }
            });
            doc.save('relatorio_condominios.pdf');
        });

        // Exportar para Excel
        document.getElementById('export-excel-btn').addEventListener('click', () => {
            const ws = XLSX.utils.json_to_sheet(condominiosData.map(c => ({
                'Condomínio': c.condominio,
                'CNPJ': c.cnpj,
                'Síndico(a)': c.sindico,
                'Telefone': c.telefone,
                'E-mail': c.email,
                'Início Contrato': c.inicioContrato,
                'Fim Contrato': c.fimContrato
            })));
            const wb = XLSX.utils.book_new();
            XLSX.utils.book_append_sheet(wb, ws, 'Condomínios');
            XLSX.writeFile(wb, 'relatorio_condominios.xlsx');
        });

        renderTable();
    }

    // PÁGINA DE ADMIN
    if (currentPage === 'admin.html') {
        const userForm = document.getElementById('userForm');
        const userTableBody = document.getElementById('userTableBody');
        const permissionsContainer = document.getElementById('permissionsContainer');
        const userIdField = document.getElementById('userId');
        const userSectorSelect = document.getElementById('userSectorInput');
        const clearFormButton = document.getElementById('clearFormButton');
        const userFormContainer = document.getElementById('userFormContainer');
        const newUserButton = document.getElementById('newUserButton');

        // Preenche as checkboxes de permissão
        SECTORS.forEach(sector => {
            permissionsContainer.innerHTML += `
                <div class="permission-item">
                    <span>${sector}</span>
                    <div class="permission-options">
                        <label><input type="radio" name="perm_${sector}" value="none" checked> Nenhum</label>
                        <label><input type="radio" name="perm_${sector}" value="view"> Ver</label>
                        <label><input type="radio" name="perm_${sector}" value="edit"> Editar</label>
                    </div>
                </div>
            `;
        });

        // Preenche o select de setores do usuário
        userSectorSelect.innerHTML = '<option value="">Selecione um setor...</option>';
        SECTORS_DATA.forEach(sector => {
            // Não inclui 'Cadastro de Condomínios' como um setor de usuário
            if (sector.name !== 'Cadastro de Condomínios') {
                userSectorSelect.innerHTML += `<option value="${sector.name}">${sector.name}</option>`;
            }
        });

        const renderUserTable = () => {
            userTableBody.innerHTML = '';
            db.users.forEach(u => {
                const tr = document.createElement('tr');
                tr.innerHTML = `
                    <td>${u.name}</td>
                    <td>${u.login}</td>
                    <td>${u.role === 'admin' ? 'Administrador' : 'Usuário'}</td>
                    <td>${u.sector || '-'}</td>
                    <td class="actions">
                        ${u.isDeletable ? `
                            <button class="edit-btn" data-id="${u.id}" title="Editar"><i class="fa-solid fa-pencil"></i></button>
                            <button class="delete-btn" data-id="${u.id}" title="Deletar"><i class="fa-solid fa-trash-can"></i></button>
                        ` : ''}
                    </td>
                `;
                userTableBody.appendChild(tr);
            });
        };
        
        const clearForm = () => {
            userForm.reset();
            userIdField.value = '';
            userFormContainer.classList.remove('expanded');
        };

        // Evento para salvar (criar ou editar) usuário
        userForm.addEventListener('submit', (e) => {
             e.preventDefault();
             const id = userIdField.value;
             const loginName = document.getElementById('userLoginInput').value; // O nome de usuário para o perfil
             const email = document.getElementById('userEmailInput').value; // O e-mail real para autenticação
             const password = document.getElementById('userPasswordInput').value; // A senha
 
             const selectedPermissions = {};
             SECTORS.forEach(sector => {
                 const level = document.querySelector(`input[name="perm_${sector}"]:checked`).value;
                 if (level !== 'none') {
                     selectedPermissions[sector] = level;
                 }
             });
 
             // Dados do perfil que serão salvos no Firestore
             const userProfileData = {
                 name: document.getElementById('userNameInput').value,
                 login: loginName, // O nome de usuário para login
                 role: document.getElementById('userRoleInput').value,
                 email: email, // O e-mail de contato/autenticação
                 sector: userSectorSelect.value,
                 whatsapp: document.getElementById('userWhatsappInput').value,
                 permissions: selectedPermissions,
                 isDeletable: true
             };
 
             if (id) { // Editando (Lógica de edição será ajustada no futuro)
                 // Por enquanto, a edição no Firebase é mais complexa. Vamos focar na criação.
                 alert('A função de editar usuário com Firebase será implementada em breve.');
                 // Exemplo de como seria a atualização no Firestore:
                 // firestore.collection('users').doc(id).update(userProfileData)
                 //     .then(() => {
                 //         alert('Usuário atualizado com sucesso no Firestore!');
                 //         // Atualizar localmente para renderizar
                 //     });
 
             } else { // Criando um novo usuário
                 auth.createUserWithEmailAndPassword(email, password)
                     .then(userCredential => {
                         const firebaseUser = userCredential.user;
                         // Agora, salva os dados do perfil no Firestore, usando o UID do usuário como ID do documento
                         return firestore.collection('users').doc(firebaseUser.uid).set(userProfileData);
                     })
                     .then(() => {
                         alert('Usuário criado com sucesso no Firebase!');
                         // Aqui, no futuro, vamos recarregar a tabela a partir do Firestore
                         clearForm();
                         // Temporariamente, adicionamos ao DB local para visualização imediata
                         userProfileData.id = Date.now();
                         db.users.push(userProfileData);
                         renderUserTable();
                     })
                     .catch(error => {
                         console.error("Erro ao criar usuário:", error);
                         alert(`Erro ao criar usuário: ${error.message}`);
                     });
             }
 
            /* LÓGICA ANTIGA (LOCALSTORAGE) - COMENTADA
            if (id) { 
                const userIndex = db.users.findIndex(u => u.id == id);
                db.users[userIndex] = { ...db.users[userIndex], ...userData };
                alert('Usuário atualizado com sucesso!');
            } else { // Criando
                userData.id = Date.now(); // ID único simples
                db.users.push(userData);
                alert('Usuário criado com sucesso!');
            }

            localStorage.setItem('appDatabase', JSON.stringify(db)); // Salva as alterações
            renderUserTable();
            clearForm();
            */
        });

        // Eventos para os botões da tabela (editar/deletar)
        userTableBody.addEventListener('click', (e) => {
            const target = e.target.closest('button');
            if (!target) return;

            const id = target.dataset.id;

            if (target.classList.contains('edit-btn')) {
                const userToEdit = db.users.find(u => u.id == id);
                if (userToEdit) {
                    userIdField.value = userToEdit.id;
                    document.getElementById('userNameInput').value = userToEdit.name;
                    document.getElementById('userLoginInput').value = userToEdit.login;
                    document.getElementById('userPasswordInput').value = userToEdit.password;
                    document.getElementById('userRoleInput').value = userToEdit.role;
                    document.getElementById('userEmailInput').value = userToEdit.email;
                    userSectorSelect.value = userToEdit.sector || '';
                    document.getElementById('userWhatsappInput').value = userToEdit.whatsapp;

                    // Marca as permissões do usuário
                    SECTORS.forEach(sector => {
                        let permissionLevel = 'none';
                        if (userToEdit.role === 'admin') {
                            permissionLevel = 'edit';
                        } else if (userToEdit.permissions && userToEdit.permissions[sector]) {
                            permissionLevel = userToEdit.permissions[sector];
                        }
                        const radioToCheck = document.querySelector(`input[name="perm_${sector}"][value="${permissionLevel}"]`);
                        if(radioToCheck) {
                            radioToCheck.checked = true;
                        }
                    });
                    userFormContainer.classList.add('expanded'); // Garante que o formulário esteja visível
                    window.scrollTo(0, 0); // Rola para o topo para ver o formulário preenchido
                }
            }

            if (target.classList.contains('delete-btn')) {
                if (confirm('Tem certeza que deseja deletar este usuário?')) {
                    db.users = db.users.filter(u => u.id != id);
                    localStorage.setItem('appDatabase', JSON.stringify(db)); // Salva as alterações
                    renderUserTable();
                    alert('Usuário deletado.');
                }
            }
        });

        clearFormButton.addEventListener('click', clearForm);
        newUserButton.addEventListener('click', () => {
            clearForm();
            userForm.reset(); // Garante que está limpo
            userFormContainer.classList.toggle('expanded');
        });

        // Renderiza a tabela inicial
        renderUserTable();
    }

    // PÁGINA DE GESTÃO DE ASSEMBLÉIAS (adm-assembleias.html)
    if (currentPage === 'adm-assembleias.html') {
        let assembleiasData = db.assembleias || [];
        const tableBody = document.getElementById('assembly-table-body');
        const assemblyModal = document.getElementById('assembly-modal');
        const ataModal = document.getElementById('ata-modal');
        const assemblyForm = document.getElementById('assembly-form');
        let displayedDate = new Date(); // Controla o mês/ano exibido
        const ataForm = document.getElementById('ata-form');

        // --- Lógica do Modal de Seleção de Mês ---
        const monthPickerModal = document.getElementById('month-picker-modal');
        const reportMonthInput = document.getElementById('report-month-input');
        const generateFromModalBtn = document.getElementById('generate-report-from-modal-btn');
        const closeMonthPickerModalBtn = document.getElementById('close-month-picker-modal');

        const openMonthPickerModal = () => {
            // Define o valor padrão para o mês atualmente exibido na tela
            const year = displayedDate.getFullYear();
            const month = (displayedDate.getMonth() + 1).toString().padStart(2, '0');
            reportMonthInput.value = `${year}-${month}`;
            monthPickerModal.classList.add('show');
        };

        const closeMonthPickerModal = () => {
            monthPickerModal.classList.remove('show');
        };

        closeMonthPickerModalBtn.addEventListener('click', closeMonthPickerModal);
        document.getElementById('generate-assembly-report-btn').addEventListener('click', openMonthPickerModal);
        // --- Fim da Lógica do Modal ---

        const saveData = () => {
            db.assembleias = assembleiasData;
            localStorage.setItem('appDatabase', JSON.stringify(db));
        };

        const getAtaStatus = (atas) => {
            if (!atas.confeccao) return { text: 'Aguardando Confecção', class: 'status-pending' };
            if (!atas.enviado) return { text: 'Aguardando Envio', class: 'status-pending' };
            if (!atas.retorno) return { text: 'Aguardando Assinatura', class: 'status-circulating' };
            if (!atas.registrado) return { text: 'Aguardando Registro', class: 'status-circulating' };
            if (!atas.publicado) return { text: 'Aguardando Publicação', class: 'status-circulating' };
            return { text: 'Finalizada', class: 'status-done' };
        };

        const renderTable = () => {
            // Atualiza o título com o mês e ano correntes
            const monthYearTitle = document.getElementById('current-month-year');
            monthYearTitle.textContent = displayedDate.toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' }).replace(/^\w/, c => c.toUpperCase());

            // Atualiza o valor do seletor de mês
            const monthPicker = document.getElementById('month-picker');
            const year = displayedDate.getFullYear();
            const month = (displayedDate.getMonth() + 1).toString().padStart(2, '0');
            monthPicker.value = `${year}-${month}`;

            tableBody.innerHTML = '';
            let statusCounts = { 'Aguardando Confecção': 0, 'Em Circulação': 0, 'Finalizada': 0 };

            // Filtra as assembléias para mostrar apenas as do mês e ano exibidos
            const filteredData = assembleiasData.filter(item => {
                const assemblyDate = new Date(item.dataAssembleia);
                // Adiciona 1 dia para corrigir problemas de fuso horário na comparação
                assemblyDate.setDate(assemblyDate.getDate() + 1); 
                return assemblyDate.getMonth() === displayedDate.getMonth() &&
                       assemblyDate.getFullYear() === displayedDate.getFullYear();
            });


            filteredData.forEach(item => {
                const status = getAtaStatus(item.atas);
                if (status.text === 'Aguardando Confecção') statusCounts['Aguardando Confecção']++;
                else if (status.class === 'status-circulating') statusCounts['Em Circulação']++;
                else if (status.text === 'Finalizada') statusCounts['Finalizada']++;

                const row = document.createElement('tr');
                row.dataset.id = item.id;
                row.innerHTML = `
                    <td>${new Date(item.dataSolicitacao).toLocaleDateString('pt-BR', {timeZone: 'UTC'})}</td>
                    <td class="condo-name-cell">${item.condominio}</td>
                    <td>${new Date(item.dataAssembleia).toLocaleDateString('pt-BR', {timeZone: 'UTC'})}</td>
                    <td>${item.pautas}</td>
                    <td>${item.preposto}</td>
                    <td><span class="status-badge ${status.class}">${status.text}</span></td>
                    <td class="actions">
                        <button class="manage-ata-btn" title="Gerenciar Ata"><i class="fa-solid fa-file-signature"></i></button>
                        <button class="finalize-btn" title="Finalizar Processo"><i class="fa-solid fa-circle-check"></i></button>
                        <button class="delete-btn" title="Deletar"><i class="fa-solid fa-trash-can"></i></button>
                    </td>
                `;
                tableBody.appendChild(row);
            });

            // Renderiza o dashboard
            const dashboard = document.getElementById('assembly-dashboard');
            dashboard.innerHTML = `
                <div class="stat-card" style="border-color: #e74c3c;"><div class="stat-icon"><i class="fa-solid fa-hourglass-start"></i></div><div class="stat-info"><span>${statusCounts['Aguardando Confecção']}</span><p>Aguardando Confecção</p></div></div>
                <div class="stat-card" style="border-color: #f1c40f;"><div class="stat-icon"><i class="fa-solid fa-people-arrows"></i></div><div class="stat-info"><span>${statusCounts['Em Circulação']}</span><p>Em Circulação</p></div></div>
                <div class="stat-card" style="border-color: #00b894;"><div class="stat-icon"><i class="fa-solid fa-check-double"></i></div><div class="stat-info"><span>${statusCounts['Finalizada']}</span><p>Finalizadas</p></div></div>
            `;
        };

        // --- Lógica para Modal de Assembléia ---
        const openAssemblyModal = () => {
            assemblyForm.reset();
            document.getElementById('assembly-id').value = '';
            assemblyModal.classList.add('show');
        };
        const closeAssemblyModal = () => assemblyModal.classList.remove('show');
        document.getElementById('add-assembly-btn').addEventListener('click', openAssemblyModal);
        document.getElementById('close-assembly-modal').addEventListener('click', closeAssemblyModal);

        assemblyForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const newAssembly = {
                id: Date.now(),
                dataSolicitacao: document.getElementById('assembly-solicitacao').value,
                condominio: document.getElementById('assembly-condominio').value,
                dataAssembleia: document.getElementById('assembly-data').value,
                pautas: document.getElementById('assembly-pautas').value,
                preposto: document.getElementById('assembly-preposto').value,
                atas: { confeccao: '', enviado: '', retorno: '', registrado: '', publicado: '' }
            };
            assembleiasData.push(newAssembly);
            saveData();
            renderTable();
            closeAssemblyModal();
        });

        // --- Lógica para Modal de Atas ---
        const openAtaModal = (id) => {
            const item = assembleiasData.find(a => a.id == id);
            if (!item) return;
            ataForm.reset();
            document.getElementById('ata-assembly-id').value = id;
            document.getElementById('ata-condo-name').textContent = item.condominio;
            document.getElementById('ata-confeccao').value = item.atas.confeccao;
            document.getElementById('ata-enviado').value = item.atas.enviado;
            document.getElementById('ata-retorno').value = item.atas.retorno;
            document.getElementById('ata-registrado').value = item.atas.registrado;
            document.getElementById('ata-publicado').value = item.atas.publicado;
            ataModal.classList.add('show');
        };
        const closeAtaModal = () => ataModal.classList.remove('show');
        document.getElementById('close-ata-modal').addEventListener('click', closeAtaModal);

        ataForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const id = document.getElementById('ata-assembly-id').value;
            const item = assembleiasData.find(a => a.id == id);
            if (item) {
                item.atas.confeccao = document.getElementById('ata-confeccao').value;
                item.atas.enviado = document.getElementById('ata-enviado').value;
                item.atas.retorno = document.getElementById('ata-retorno').value;
                item.atas.registrado = document.getElementById('ata-registrado').value;
                item.atas.publicado = document.getElementById('ata-publicado').value;
                saveData();
                renderTable();
                closeAtaModal();
            }
        });

        // --- Eventos da Tabela ---
        tableBody.addEventListener('click', (e) => {
            const button = e.target.closest('button');
            if (!button) return;

            const id = button.closest('tr').dataset.id;

            if (button.classList.contains('manage-ata-btn')) {
                openAtaModal(id);
            }

            if (button.classList.contains('finalize-btn')) {
                if (confirm('Tem certeza que deseja finalizar este processo de assembléia? Todas as etapas restantes da ata serão marcadas como concluídas com a data de hoje.')) {
                    const item = assembleiasData.find(a => a.id == id);
                    if (item) {
                        const today = new Date().toISOString().split('T')[0]; // Formato YYYY-MM-DD
                        item.atas.confeccao = item.atas.confeccao || today;
                        item.atas.enviado = item.atas.enviado || today;
                        item.atas.retorno = item.atas.retorno || today;
                        item.atas.registrado = item.atas.registrado || today;
                        item.atas.publicado = item.atas.publicado || today;
                        saveData();
                        renderTable();
                    }
                }
            }

            if (button.classList.contains('delete-btn')) {
                if (confirm('Tem certeza que deseja deletar esta solicitação de assembléia?')) {
                    assembleiasData = assembleiasData.filter(a => a.id != id);
                    saveData();
                    renderTable();
                }
            }
        });

        // --- Eventos do Navegador de Mês ---
        document.getElementById('prev-month-btn').addEventListener('click', () => {
            displayedDate.setMonth(displayedDate.getMonth() - 1);
            renderTable();
        });
        document.getElementById('next-month-btn').addEventListener('click', () => {
            displayedDate.setMonth(displayedDate.getMonth() + 1);
            renderTable();
        });
        document.getElementById('today-btn').addEventListener('click', () => {
            displayedDate = new Date();
            renderTable();
        });

        document.getElementById('month-picker').addEventListener('change', (e) => {
            const [year, month] = e.target.value.split('-');
            // O construtor de Date usa mês 0-11, então subtraímos 1
            displayedDate = new Date(year, month - 1, 1);
            renderTable();
        });

        // --- Lógica para Gerar Relatório PDF ---
        const generateAssemblyReport = (selectedDate) => {
            try {
                const { jsPDF } = window.jspdf;
                const doc = new jsPDF({ orientation: 'landscape' });
                const logoBase64 = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUg...'; // Substitua '...' pelo seu código Base64

                // Reutiliza a função de cabeçalho/rodapé (copiada de adm-so.html)
                const createPdfHeaderFooter = (doc, user, logoBase64) => {
                    const addHeaderAndFooter = () => {
                        const colors = { primary: '#00b894', dark: '#2d3436', lightText: '#ffffff', headerBg: '#f8f9fa' };
                        const pageCount = doc.internal.getNumberOfPages();
                        const pageWidth = doc.internal.pageSize.width;
                        const pageHeight = doc.internal.pageSize.height;
                        for (let i = 1; i <= pageCount; i++) {
                            doc.setPage(i);
                            doc.setFillColor(colors.headerBg);
                            doc.rect(0, 0, pageWidth, 30, 'F');
                            if (logoBase64 && !logoBase64.includes('...')) {
                                doc.addImage(logoBase64, 'PNG', 15, 8, 40, 15);
                            }
                            doc.setFont('helvetica', 'bold');
                            doc.setFontSize(18);
                            doc.setTextColor(colors.primary);
                            doc.text('TRANSPARE Gestão Condominial', pageWidth / 2, 15, { align: 'center' });
                            doc.setFillColor(colors.dark);
                            doc.rect(0, pageHeight - 15, pageWidth, 15, 'F');
                            doc.setFontSize(10);
                            doc.setTextColor(colors.lightText);
                            doc.text('Transpare Gestão Condominial', 15, pageHeight - 6);
                            doc.text(`Página ${i} de ${pageCount}`, pageWidth - 15, pageHeight - 6, { align: 'right' });
                        }
                    };
                    return addHeaderAndFooter;
                };
                const addHeaderAndFooter = createPdfHeaderFooter(doc, user, logoBase64);

                const monthYearTitle = selectedDate.toLocaleDateString('pt-BR', { month: 'long', year: 'numeric', timeZone: 'UTC' });
                const pageWidth = doc.internal.pageSize.width;

                // Título do relatório
                doc.setFont('helvetica', 'bold');
                doc.setFontSize(12);
                doc.setTextColor('#2d3436');
                doc.text(`Relatório de Assembléias - Competência: ${monthYearTitle.replace(/^\w/, c => c.toUpperCase())}`, pageWidth / 2, 22, { align: 'center' });

                // Coleta os dados filtrados do mês atual
                const filteredData = assembleiasData.filter(item => {
                    const assemblyDate = new Date(item.dataAssembleia);
                    assemblyDate.setDate(assemblyDate.getDate() + 1);
                    return assemblyDate.getMonth() === selectedDate.getMonth() && assemblyDate.getFullYear() === selectedDate.getFullYear();
                });

                const head = [['Solicitação', 'Condomínio', 'Data Assembléia', 'Pautas', 'Preposto', 'Status da Ata']];
                const body = filteredData.map(item => [
                    new Date(item.dataSolicitacao).toLocaleDateString('pt-BR', { timeZone: 'UTC' }),
                    item.condominio,
                    new Date(item.dataAssembleia).toLocaleDateString('pt-BR', { timeZone: 'UTC' }),
                    item.pautas,
                    item.preposto,
                    getAtaStatus(item.atas).text
                ]);

                if (body.length === 0) {
                    doc.setFontSize(12);
                    doc.text(`Nenhuma assembléia encontrada para a competência de ${monthYearTitle}.`, pageWidth / 2, 45, { align: 'center' });
                } else {
                    doc.autoTable({ head: head, body: body, startY: 35, theme: 'grid', headStyles: { fillColor: '#00b894', textColor: '#ffffff', fontStyle: 'bold' }, styles: { cellPadding: 3, fontSize: 9, valign: 'middle' }, columnStyles: { 1: { cellWidth: 50 }, 3: { cellWidth: 'auto' } } });
                }

                doc.autoTable({
                    head: head, body: body, startY: 35, theme: 'grid',
                    headStyles: { fillColor: '#00b894', textColor: '#ffffff', fontStyle: 'bold' },
                    styles: { cellPadding: 3, fontSize: 9, valign: 'middle' },
                    columnStyles: { 1: { cellWidth: 50 }, 3: { cellWidth: 'auto' } }
                });

                addHeaderAndFooter();
                doc.setPage(1);
                doc.setFontSize(8);
                doc.setTextColor('#2d3436');
                doc.text(`Emitido por: ${user.name}`, doc.internal.pageSize.width - 15, 15, { align: 'right' });
                doc.text(`Data: ${new Date().toLocaleString('pt-BR')}`, doc.internal.pageSize.width - 15, 20, { align: 'right' });
                doc.save(`relatorio_assembleias_${selectedDate.getMonth() + 1}_${selectedDate.getFullYear()}.pdf`);
            } catch (error) {
                console.error("Erro ao gerar PDF de assembléias:", error);
                alert("Ocorreu um erro ao gerar o relatório.");
            }
        };

        generateFromModalBtn.addEventListener('click', () => {
            const selectedMonth = reportMonthInput.value;
            if (!selectedMonth) {
                alert('Por favor, selecione um mês.');
                return;
            }
            const [year, month] = selectedMonth.split('-');
            const dateForReport = new Date(year, month - 1, 15);
            generateAssemblyReport(dateForReport);
            closeMonthPickerModal();
        });

        renderTable();
    }

    if (currentPage === 'cont-cb.html') {
        let balancetesData = db.balancetes || [];
        const tableBody = document.getElementById('balancete-table-body');
        const commentModal = document.getElementById('comment-modal');
        const commentForm = document.getElementById('comment-form');
        let displayedDate = new Date(); // Controla o mês/ano de competência exibido
        let currentBalanceteId = null;

        const saveData = () => {
            db.balancetes = balancetesData;
            localStorage.setItem('appDatabase', JSON.stringify(db));
        };

        const getBalanceteStatus = (item) => {
            if (item.enviado) return { text: 'Entregue à Expedição', class: 'status-done' };
            if (item.balancetePronto) return { text: 'Pronto para Envio', class: 'status-done' };
            if (item.balanceteFechado) return { text: 'Fechado para Encadernação', class: 'status-circulating' };
            if (item.chegadaDocumentacao) return { text: 'Em Confecção', class: 'status-circulating' };
            return { text: 'Pendente', class: 'status-pending' };
        };

        const getStatusClass = (statusText) => {
            switch (statusText) {
                case 'Entregue à Expedição':
                case 'Pronto para Envio': return 'status-done';
                case 'Fechado para Encadernação':
                case 'Em Confecção': return 'status-circulating';
                case 'Pendente':
                default: return 'status-pending';
            }
        };

        const renderTable = () => {
            // Atualiza o título com o mês e ano correntes
            // O título agora reflete o MÊS DE TRABALHO.
            const monthYearTitle = document.getElementById('current-month-year');
            monthYearTitle.textContent = displayedDate.toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' }).replace(/^\w/, c => c.toUpperCase());

            // Atualiza o valor do seletor de mês para o MÊS DE TRABALHO.
            const monthPicker = document.getElementById('month-picker');
            const year = displayedDate.getFullYear();
            const month = (displayedDate.getMonth() + 1).toString().padStart(2, '0');
            monthPicker.value = `${year}-${month}`;

            // --- AJUSTE DE COMPETÊNCIA ---
            // A competência é sempre o mês anterior ao mês de trabalho exibido.
            const competenceDate = new Date(displayedDate);
            competenceDate.setMonth(competenceDate.getMonth() - 1);
            const competenceYear = competenceDate.getFullYear();
            const competenceMonth = (competenceDate.getMonth() + 1).toString().padStart(2, '0');
            const competenceStr = `${competenceYear}-${competenceMonth}`;

            // Atualiza o indicador de competência
            const competenceTitle = document.getElementById('competence-month-year');
            competenceTitle.textContent = competenceDate.toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' }).replace(/^\w/, c => c.toUpperCase());


            // Garante que todos os condomínios tenham uma entrada para a competência atual
            db.condominios.forEach(condo => {
                const exists = balancetesData.some(b => b.condominioId === condo.id && b.competencia === competenceStr);
                if (!exists) {
                    balancetesData.push({
                        id: Date.now() + Math.random(),
                        condominioId: condo.id,
                        competencia: competenceStr,
                        chegadaDocumentacao: '', balanceteFechado: '', balancetePronto: '', enviado: '',
                        comments: []
                    });
                }
            });
            saveData();

            tableBody.innerHTML = '';

            // Filtra os balancetes para mostrar apenas os da competência (mês/ano) exibida
            const filteredData = balancetesData.filter(item => {
                return item.competencia === competenceStr;
            });

            filteredData.forEach(item => {
                const condo = db.condominios.find(c => c.id === item.condominioId);
                const status = getBalanceteStatus(item);
                const row = document.createElement('tr');
                row.dataset.id = item.id;

                const createDateCell = (dateValue, service) => {
                    const formattedDate = dateValue ? new Date(dateValue).toLocaleDateString('pt-BR', {timeZone: 'UTC'}) : '';
                    return `<td><input type="text" class="date-input" placeholder="DD/MM/AAAA" data-service="${service}" value="${formattedDate}"></td>`;
                };

                row.innerHTML = `
                    <td class="condo-name-cell">${condo ? condo.condominio : 'Condomínio não encontrado'}</td>
                    ${createDateCell(item.chegadaDocumentacao, 'chegadaDocumentacao')}
                    ${createDateCell(item.balanceteFechado, 'balanceteFechado')}
                    ${createDateCell(item.balancetePronto, 'balancetePronto')}
                    ${createDateCell(item.enviado, 'enviado')}
                    <td><span class="status-badge ${status.class}">${status.text}</span></td>
                    <td class="actions">
                        <button class="comment-btn" title="Notas Explicativas"><i class="fa-solid fa-comments"></i></button>
                    </td>
                `;
                tableBody.appendChild(row);
            });
        };

        // --- Lógica para Modal de Comentários ---
        const openCommentModal = (id) => {
            currentBalanceteId = id;
            const item = balancetesData.find(b => b.id == id);
            if (!item) return;
            const condo = db.condominios.find(c => c.id === item.condominioId);

            document.getElementById('comment-condo-name').textContent = `${condo.condominio} (${new Date(item.competencia + '-02').toLocaleDateString('pt-BR', { month: 'short', year: 'numeric' })})`;
            const commentList = document.getElementById('comment-list');
            commentList.innerHTML = item.comments.map(c => `
                <div class="comment-item">
                    <p>${c.text}</p>
                    <span>Por <b>${c.user}</b> em ${new Date(c.timestamp).toLocaleString('pt-BR')}</span>
                </div>
            `).join('') || '<p>Nenhuma nota adicionada.</p>';
            commentModal.classList.add('show');
        };
        const closeCommentModal = () => commentModal.classList.remove('show');
        document.getElementById('close-comment-modal').addEventListener('click', closeCommentModal);

        commentForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const text = document.getElementById('comment-text').value;
            const item = balancetesData.find(b => b.id == currentBalanceteId);
            if (item) {
                item.comments.push({ user: user.name, text, timestamp: new Date().toISOString() });
                saveData();
                openCommentModal(currentBalanceteId); // Reabre para mostrar o novo comentário
                e.target.reset();
            }
        });

        // --- Eventos da Tabela e Navegador ---
        tableBody.addEventListener('click', (e) => {
            const button = e.target.closest('button.comment-btn');
            if (button) {
                const id = button.closest('tr').dataset.id;
                openCommentModal(id);
            }
        });

        tableBody.addEventListener('change', (e) => {
            if (e.target.matches('.date-input')) {
                const id = e.target.closest('tr').dataset.id;
                const service = e.target.dataset.service;
                const item = balancetesData.find(b => b.id == id);
                if (item) {
                    const [day, month, year] = e.target.value.split('/');
                    item[service] = e.target.value ? `${year}-${month}-${day}` : '';
                    saveData();
                    renderTable();
                }
            }
        });

        document.getElementById('prev-month-btn').addEventListener('click', () => {
            displayedDate.setMonth(displayedDate.getMonth() - 1);
            renderTable();
        });
        document.getElementById('next-month-btn').addEventListener('click', () => {
            displayedDate.setMonth(displayedDate.getMonth() + 1);
            renderTable();
        });
        document.getElementById('today-btn').addEventListener('click', () => {
            displayedDate = new Date();
            renderTable();
        });
        document.getElementById('month-picker').addEventListener('change', (e) => {
            const [year, month] = e.target.value.split('-');
            displayedDate = new Date(year, month - 1, 1);
            renderTable();
        });

        renderTable();
    }

    if (currentPage === 'cont-cb.html') {
        let balancetesData = db.balancetes || [];
        const tableBody = document.getElementById('balancete-table-body');
        const commentModal = document.getElementById('comment-modal');
        const commentForm = document.getElementById('comment-form');
        let displayedDate = new Date(); // Controla o mês/ano de trabalho
        let currentBalanceteId = null;

        // --- Lógica do Modal de Seleção de Mês para Relatório ---
        const monthPickerModal = document.getElementById('month-picker-modal');
        const reportMonthInput = document.getElementById('report-month-input');
        const generateFromModalBtn = document.getElementById('generate-report-from-modal-btn');
        const closeMonthPickerModalBtn = document.getElementById('close-month-picker-modal');

        const openMonthPickerModal = () => {
            const competenceDate = new Date(displayedDate);
            competenceDate.setMonth(competenceDate.getMonth() - 1);
            const year = competenceDate.getFullYear();
            const month = (competenceDate.getMonth() + 1).toString().padStart(2, '0');
            reportMonthInput.value = `${year}-${month}`;
            monthPickerModal.classList.add('show');
        };

        const closeMonthPickerModal = () => monthPickerModal.classList.remove('show');

        closeMonthPickerModalBtn.addEventListener('click', closeMonthPickerModal);
        document.getElementById('generate-balancete-report-btn').addEventListener('click', openMonthPickerModal);

        generateFromModalBtn.addEventListener('click', () => {
            const [year, month] = reportMonthInput.value.split('-');
            const dateForReport = new Date(year, month - 1, 15);
            generateBalanceteReport(dateForReport); // Chama a função de geração
            closeMonthPickerModal();
        });
        // --- Fim da Lógica do Modal ---

        const saveData = () => {
            db.balancetes = balancetesData;
            localStorage.setItem('appDatabase', JSON.stringify(db));
        };

        const getBalanceteStatus = (item) => {
            if (item.enviado) return { text: 'Entregue à Expedição', class: 'status-done' };
            if (item.balancetePronto) return { text: 'Pronto para Envio', class: 'status-done' };
            if (item.balanceteFechado) return { text: 'Fechado para Encadernação', class: 'status-circulating' };
            if (item.chegadaDocumentacao) return { text: 'Em Confecção', class: 'status-circulating' };
            return { text: 'Pendente', class: 'status-pending' };
        };

        const getStatusClass = (statusText) => {
            switch (statusText) {
                case 'Entregue à Expedição':
                case 'Pronto para Envio': return 'status-done';
                case 'Fechado para Encadernação':
                case 'Em Confecção': return 'status-circulating';
                case 'Pendente':
                default: return 'status-pending';
            }
        };

        const renderTable = () => {
            const monthYearTitle = document.getElementById('current-month-year');
            monthYearTitle.textContent = displayedDate.toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' }).replace(/^\w/, c => c.toUpperCase());

            const monthPicker = document.getElementById('month-picker');
            const year = displayedDate.getFullYear();
            const month = (displayedDate.getMonth() + 1).toString().padStart(2, '0');
            monthPicker.value = `${year}-${month}`;

            const competenceDate = new Date(displayedDate);
            competenceDate.setMonth(competenceDate.getMonth() - 1);
            const competenceYear = competenceDate.getFullYear();
            const competenceMonth = (competenceDate.getMonth() + 1).toString().padStart(2, '0');
            const competenceStr = `${competenceYear}-${competenceMonth}`;

            const competenceTitle = document.getElementById('competence-month-year');
            competenceTitle.textContent = competenceDate.toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' }).replace(/^\w/, c => c.toUpperCase());

            db.condominios.forEach(condo => {
                const exists = balancetesData.some(b => b.condominioId === condo.id && b.competencia === competenceStr);
                if (!exists) {
                    balancetesData.push({
                        id: Date.now() + Math.random(),
                        condominioId: condo.id,
                        competencia: competenceStr,
                        chegadaDocumentacao: '', balanceteFechado: '', balancetePronto: '', enviado: '',
                        comments: []
                    });
                }
            });
            saveData();

            tableBody.innerHTML = '';

            const filteredData = balancetesData.filter(item => item.competencia === competenceStr);

            filteredData.forEach(item => {
                const condo = db.condominios.find(c => c.id === item.condominioId);
                const status = getBalanceteStatus(item);
                const row = document.createElement('tr');
                row.dataset.id = item.id;

                const createDateCell = (dateValue, service) => {
                    const formattedDate = dateValue ? new Date(dateValue).toLocaleDateString('pt-BR', {timeZone: 'UTC'}) : '';
                    return `<td><input type="text" class="date-input" placeholder="DD/MM/AAAA" data-service="${service}" value="${formattedDate}"></td>`;
                };

                row.innerHTML = `
                    <td class="condo-name-cell">${condo ? condo.condominio : 'Condomínio não encontrado'}</td>
                    ${createDateCell(item.chegadaDocumentacao, 'chegadaDocumentacao')}
                    ${createDateCell(item.balanceteFechado, 'balanceteFechado')}
                    ${createDateCell(item.balancetePronto, 'balancetePronto')}
                    ${createDateCell(item.enviado, 'enviado')}
                    <td><span class="status-badge ${status.class}">${status.text}</span></td>
                    <td class="actions">
                        <button class="comment-btn" title="Notas Explicativas"><i class="fa-solid fa-comments"></i></button>
                    </td>
                `;
                tableBody.appendChild(row);
            });
        };

        const openCommentModal = (id) => {
            currentBalanceteId = id;
            const item = balancetesData.find(b => b.id == id);
            if (!item) return;
            const condo = db.condominios.find(c => c.id === item.condominioId);

            document.getElementById('comment-condo-name').textContent = `${condo.condominio} (${new Date(item.competencia + '-02').toLocaleDateString('pt-BR', { month: 'short', year: 'numeric' })})`;
            const commentList = document.getElementById('comment-list');
            commentList.innerHTML = item.comments.map(c => `
                <div class="comment-item">
                    <p>${c.text}</p>
                    <span>Por <b>${c.user}</b> em ${new Date(c.timestamp).toLocaleString('pt-BR')}</span>
                </div>
            `).join('') || '<p>Nenhuma nota adicionada.</p>';
            commentModal.classList.add('show');
        };
        const closeCommentModal = () => commentModal.classList.remove('show');
        document.getElementById('close-comment-modal').addEventListener('click', closeCommentModal);

        commentForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const text = document.getElementById('comment-text').value;
            const item = balancetesData.find(b => b.id == currentBalanceteId);
            if (item) {
                item.comments.push({ user: user.name, text, timestamp: new Date().toISOString() });
                saveData();
                openCommentModal(currentBalanceteId);
                e.target.reset();
            }
        });

        tableBody.addEventListener('click', (e) => {
            const button = e.target.closest('button.comment-btn');
            if (button) {
                const id = button.closest('tr').dataset.id;
                openCommentModal(id);
            }
        });

        tableBody.addEventListener('change', (e) => {
            if (e.target.matches('.date-input')) {
                const id = e.target.closest('tr').dataset.id;
                const service = e.target.dataset.service;
                const item = balancetesData.find(b => b.id == id);
                if (item) {
                    const [day, month, year] = e.target.value.split('/');
                    item[service] = e.target.value ? `${year}-${month}-${day}` : '';
                    saveData();
                    renderTable();
                }
            }
        });

        document.getElementById('prev-month-btn').addEventListener('click', () => {
            displayedDate.setMonth(displayedDate.getMonth() - 1);
            renderTable();
        });
        document.getElementById('next-month-btn').addEventListener('click', () => {
            displayedDate.setMonth(displayedDate.getMonth() + 1);
            renderTable();
        });
        document.getElementById('today-btn').addEventListener('click', () => {
            displayedDate = new Date();
            renderTable();
        });
        document.getElementById('month-picker').addEventListener('change', (e) => {
            const [year, month] = e.target.value.split('-');
            displayedDate = new Date(year, month - 1, 1);
            renderTable();
        });

        renderTable();
    }

    // PÁGINA DE SUPERVISÃO CONDOMINIAL
    if (currentPage === 'adm-sup.html') {
        const condoGrid = document.getElementById('condo-list-grid');
        const searchInput = document.getElementById('search-condo-input');
        const noResultsMessage = document.getElementById('no-results-message');
        const allCondos = db.condominios || [];

        const renderCondoGrid = (filter = '') => {
            condoGrid.innerHTML = '';
            const filteredCondos = allCondos.filter(condo => 
                condo.condominio.toLowerCase().includes(filter.toLowerCase())
            );

            if (filteredCondos.length === 0) {
                noResultsMessage.style.display = 'block';
            } else {
                noResultsMessage.style.display = 'none';
            }

            filteredCondos.forEach(condo => {
                const card = document.createElement('div');
                card.classList.add('sector-card', 'enabled'); // Usando o mesmo estilo dos cards de setor
                card.innerHTML = `
                    <div class="sector-icon-wrapper">
                        <i class="fa-solid fa-building-user"></i>
                    </div>
                    <div class="card-content">
                        <h3>${condo.condominio}</h3>
                        <p>Síndico(a): ${condo.sindico || 'Não informado'}</p>
                    </div>
                    <div class="card-footer">
                        <span class="access-level view">Ver Detalhes</span>
                        <span class="card-action-indicator"><i class="fa-solid fa-arrow-right"></i></span>
                    </div>
                `;
                // Adiciona o evento de clique para redirecionar para a página de relatório
                card.onclick = () => {
                    window.location.href = `adm-sup-report.html?condoId=${condo.id}`;
                };

                condoGrid.appendChild(card);
            });
        };

        searchInput.addEventListener('input', (e) => renderCondoGrid(e.target.value));
        renderCondoGrid(); // Renderização inicial
    }

    // PÁGINA DE CONFIGURAÇÕES DO SISTEMA (config.html)
    if (currentPage === 'config.html') {
        // Guarda de acesso: apenas admins podem ver esta página
        if (user.role !== 'admin') {
            window.location.href = 'setores.html';
            return;
        }

        const themeCardsContainer = document.getElementById('theme-cards-container');
        const sidebarColorPicker = document.getElementById('sidebar-color-picker');
        const applyColorBtn = document.getElementById('apply-color-btn');
        const resetColorBtn = document.getElementById('reset-color-btn');

        let settings = db.systemSettings || { activeTheme: 'default', customSidebarColor: null };

        const saveData = () => {
            db.systemSettings = settings;
            localStorage.setItem('appDatabase', JSON.stringify(db));
        };

        const renderThemeCards = () => {
            themeCardsContainer.innerHTML = '';
            THEMES_DATA.forEach(theme => {
                const isActive = settings.activeTheme === theme.id;
                const card = document.createElement('div');
                card.className = `theme-card ${isActive ? 'active' : ''}`;
                card.dataset.themeId = theme.id;
                card.innerHTML = `
                    <div class="theme-icon"><i class="fa-solid ${theme.icon}"></i></div>
                    <div class="theme-info">
                        <h4>${theme.name}</h4>
                        <p>${theme.description}</p>
                    </div>
                    ${isActive ? '<div class="active-indicator"><i class="fa-solid fa-check-circle"></i> Ativo</div>' : ''}
                `;
                card.addEventListener('click', () => {
                    settings.activeTheme = theme.id;
                    saveData();
                    renderThemeCards();
                    applyActiveTheme(); // Aplica imediatamente
                });
                themeCardsContainer.appendChild(card);
            });
        };

        // Lógica para cores
        sidebarColorPicker.value = settings.customSidebarColor || '#2d3436';

        applyColorBtn.addEventListener('click', () => {
            settings.customSidebarColor = sidebarColorPicker.value;
            saveData();
            applyActiveTheme();
            alert('Cor da barra lateral aplicada!');
        });

        resetColorBtn.addEventListener('click', () => {
            settings.customSidebarColor = null;
            saveData();
            applyActiveTheme();
            sidebarColorPicker.value = '#2d3436'; // Reseta o seletor
            alert('Cor da barra lateral restaurada para o padrão.');
        });

        // Ativa o link da sidebar
        const configSidebarLink = document.getElementById('config-link');
        if (configSidebarLink) {
            configSidebarLink.classList.add('active');
        }

        renderThemeCards();
    }

    // PÁGINA DE BANCO DE PRESTADORES (adm-prestadores.html)
    if (currentPage === 'adm-prestadores.html') {
        let prestadoresData = db.prestadores || [];
        let tiposServicoData = db.tiposServico || [];

        const prestadorGrid = document.getElementById('prestador-grid');
        const searchInput = document.getElementById('search-prestador-input');
        const filterSelect = document.getElementById('filter-servico-select');
        const noResultsMessage = document.getElementById('no-results-message');

        // Modais
        const prestadorModal = document.getElementById('prestador-modal');
        const servicoModal = document.getElementById('servico-modal');
        const commentModal = document.getElementById('comment-modal');

        const saveData = () => {
            db.prestadores = prestadoresData;
            db.tiposServico = tiposServicoData;
            localStorage.setItem('appDatabase', JSON.stringify(db));
        };

        const renderPrestadores = () => {
            const searchTerm = searchInput.value.toLowerCase();
            const filterId = parseInt(filterSelect.value);

            const filteredPrestadores = prestadoresData.filter(p => {
                const matchesSearch = p.nome.toLowerCase().includes(searchTerm);
                const matchesFilter = !filterId || p.tipoServicoIds.includes(filterId);
                return matchesSearch && matchesFilter;
            });

            prestadorGrid.innerHTML = '';
            noResultsMessage.style.display = filteredPrestadores.length === 0 ? 'block' : 'none';

            filteredPrestadores.forEach(prestador => {
                const servicos = prestador.tipoServicoIds.map(id => tiposServicoData.find(t => t.id === id)?.nome).filter(Boolean).join(', ');
                const card = document.createElement('div');
                card.className = 'prestador-card';
                card.dataset.id = prestador.id;

                let starsHtml = '';
                for (let i = 1; i <= 5; i++) {
                    starsHtml += `<i class="fa-solid fa-star ${i <= prestador.avaliacao ? 'active' : ''}" data-value="${i}"></i>`;
                }

                card.innerHTML = `
                    <div class="card-header">
                        <h3>${prestador.nome}</h3>
                        <div class="prestador-rating">${starsHtml}</div>
                    </div>
                    <div class="card-body">
                        <p><strong>Serviços:</strong> ${servicos || 'Nenhum'}</p>
                        <p><strong>Contato:</strong> ${prestador.telefone || 'N/A'}</p>
                        <p><strong>Email:</strong> ${prestador.email || 'N/A'}</p>
                        <p><strong>Emite NF:</strong> <span class="nf-badge ${prestador.emiteNF ? 'yes' : 'no'}">${prestador.emiteNF ? 'Sim' : 'Não'}</span></p>
                        ${prestador.observacoes ? `<div class="obs-box"><p><strong>Obs:</strong> ${prestador.observacoes}</p></div>` : ''}
                    </div>
                    <div class="card-footer">
                        <button class="action-btn edit-btn" title="Editar"><i class="fa-solid fa-pencil"></i></button>
                        <button class="action-btn comment-btn" title="Comentários"><i class="fa-solid fa-comments"></i></button>
                        <button class="action-btn delete-btn" title="Excluir"><i class="fa-solid fa-trash-can"></i></button>
                    </div>
                `;
                prestadorGrid.appendChild(card);
            });
        };

        const renderFilters = () => {
            filterSelect.innerHTML = '<option value="">Todos os Serviços</option>';
            tiposServicoData.forEach(tipo => {
                filterSelect.innerHTML += `<option value="${tipo.id}">${tipo.nome}</option>`;
            });
        };

        // --- Lógica Modal Prestador ---
        const openPrestadorModal = (prestador = null) => {
            const form = document.getElementById('prestador-form');
            form.reset();
            document.getElementById('prestador-id').value = prestador ? prestador.id : '';
            document.getElementById('prestador-modal-title').textContent = prestador ? 'Editar Prestador' : 'Novo Prestador';

            // Popula os tipos de serviço
            const servicosContainer = document.getElementById('prestador-servicos-container');
            servicosContainer.innerHTML = tiposServicoData.map(tipo => `
                <label><input type="checkbox" name="servico" value="${tipo.id}" ${prestador && prestador.tipoServicoIds.includes(tipo.id) ? 'checked' : ''}> ${tipo.nome}</label>
            `).join('');

            if (prestador) {
                document.getElementById('prestador-nome').value = prestador.nome;
                document.getElementById('prestador-telefone').value = prestador.telefone;
                document.getElementById('prestador-email').value = prestador.email;
                document.getElementById('prestador-emiteNF').checked = prestador.emiteNF;
                document.getElementById('prestador-observacoes').value = prestador.observacoes;
            }
            prestadorModal.classList.add('show');
        };

        document.getElementById('prestador-form').addEventListener('submit', e => {
            e.preventDefault();
            const id = document.getElementById('prestador-id').value;
            const selectedServicos = Array.from(document.querySelectorAll('#prestador-servicos-container input:checked')).map(cb => parseInt(cb.value));
            
            const data = {
                nome: document.getElementById('prestador-nome').value,
                telefone: document.getElementById('prestador-telefone').value,
                email: document.getElementById('prestador-email').value,
                emiteNF: document.getElementById('prestador-emiteNF').checked,
                observacoes: document.getElementById('prestador-observacoes').value,
                tipoServicoIds: selectedServicos
            };

            if (id) {
                const index = prestadoresData.findIndex(p => p.id == id);
                prestadoresData[index] = { ...prestadoresData[index], ...data };
            } else {
                data.id = Date.now();
                data.avaliacao = 0;
                data.comments = [];
                prestadoresData.push(data);
            }
            saveData();
            renderPrestadores();
            prestadorModal.classList.remove('show');
        });

        // --- Lógica Modal Tipos de Serviço ---
        const renderServicoList = () => {
            const list = document.getElementById('servico-list');
            list.innerHTML = tiposServicoData.map(tipo => `
                <div class="servico-item" data-id="${tipo.id}">
                    <span>${tipo.nome}</span>
                    <div class="servico-actions">
                        <button class="action-btn edit-servico-btn"><i class="fa-solid fa-pencil"></i></button>
                        <button class="action-btn delete-servico-btn"><i class="fa-solid fa-trash-can"></i></button>
                    </div>
                </div>
            `).join('');
        };

        const openServicoModal = () => {
            renderServicoList();
            servicoModal.classList.add('show');
        };

        document.getElementById('servico-form').addEventListener('submit', e => {
            e.preventDefault();
            const input = document.getElementById('servico-nome');
            const nome = input.value.trim();
            if (nome && !tiposServicoData.some(t => t.nome.toLowerCase() === nome.toLowerCase())) {
                tiposServicoData.push({ id: Date.now(), nome: nome });
                saveData();
                renderServicoList();
                renderFilters();
                input.value = '';
            }
        });

        document.getElementById('servico-list').addEventListener('click', e => {
            const id = e.target.closest('.servico-item').dataset.id;
            if (e.target.closest('.edit-servico-btn')) {
                const tipo = tiposServicoData.find(t => t.id == id);
                const novoNome = prompt('Editar tipo de serviço:', tipo.nome);
                if (novoNome && novoNome.trim() !== '') {
                    tipo.nome = novoNome.trim();
                    saveData();
                    renderServicoList();
                    renderFilters();
                    renderPrestadores();
                }
            }
            if (e.target.closest('.delete-servico-btn')) {
                if (confirm('Tem certeza? Excluir um tipo de serviço o removerá de todos os prestadores.')) {
                    tiposServicoData = tiposServicoData.filter(t => t.id != id);
                    prestadoresData.forEach(p => {
                        p.tipoServicoIds = p.tipoServicoIds.filter(sid => sid != id);
                    });
                    saveData();
                    renderServicoList();
                    renderFilters();
                    renderPrestadores();
                }
            }
        });

        // --- Lógica Modal Comentários ---
        const openCommentModal = (id) => {
            const prestador = prestadoresData.find(p => p.id == id);
            document.getElementById('comment-prestador-id').value = id;
            document.getElementById('comment-prestador-name').textContent = prestador.nome;
            const list = document.getElementById('comment-list');
            list.innerHTML = prestador.comments.map(c => `<div class="comment-item"><p>${c.text}</p><span>Por <b>${c.user}</b> em ${new Date(c.timestamp).toLocaleString('pt-BR')}</span></div>`).join('') || '<p>Nenhum comentário.</p>';
            commentModal.classList.add('show');
        };

        document.getElementById('comment-form').addEventListener('submit', e => {
            e.preventDefault();
            const id = document.getElementById('comment-prestador-id').value;
            const text = document.getElementById('comment-text').value;
            const prestador = prestadoresData.find(p => p.id == id);
            prestador.comments.unshift({ user: user.name, text, timestamp: new Date().toISOString() });
            saveData();
            openCommentModal(id);
            e.target.reset();
        });

        // --- Event Listeners ---
        document.getElementById('add-prestador-btn').addEventListener('click', () => openPrestadorModal());
        document.getElementById('manage-servicos-btn').addEventListener('click', openServicoModal);
        [prestadorModal, servicoModal, commentModal].forEach(modal => {
            modal.addEventListener('click', e => {
                if (e.target.classList.contains('modal-overlay') || e.target.classList.contains('close-modal-btn')) {
                    modal.classList.remove('show');
                }
            });
        });

        searchInput.addEventListener('input', renderPrestadores);
        filterSelect.addEventListener('change', renderPrestadores);

        prestadorGrid.addEventListener('click', e => {
            const card = e.target.closest('.prestador-card');
            if (!card) return;
            const id = card.dataset.id;

            if (e.target.closest('.edit-btn')) openPrestadorModal(prestadoresData.find(p => p.id == id));
            if (e.target.closest('.delete-btn')) {
                if (confirm('Tem certeza que deseja excluir este prestador?')) {
                    prestadoresData = prestadoresData.filter(p => p.id != id);
                    saveData();
                    renderPrestadores();
                }
            }
            if (e.target.closest('.comment-btn')) openCommentModal(id);
            if (e.target.matches('.fa-star')) {
                const prestador = prestadoresData.find(p => p.id == id);
                prestador.avaliacao = parseInt(e.target.dataset.value);
                saveData();
                renderPrestadores();
            }
        });

        // --- Inicialização ---
        renderFilters();
        renderPrestadores();
    }

    // PÁGINA DE RELATÓRIOS
    if (currentPage === 'relatorios.html') {
        const reportsContainer = document.getElementById('reports-container');
        if (!reportsContainer) return;

        // Definição de todos os relatórios disponíveis, separados por setor
        const reportsBySector = {
            'Atendimento': [
                {
                    name: 'Relatório Mensal de Assembléias',
                    description: 'Gere um PDF com o status de todas as assembléias do mês atual.',
                    icon: 'fa-gavel',
                    reportType: 'assemblies',
                    disabled: false
                },
                {
                    name: 'Relatório de Monitoramento de Serviços',
                    description: 'Status completo dos serviços ordinários.',
                    icon: 'fa-file-pdf',
                    reportType: 'full',
                    disabled: false
                },
                {
                    name: 'Relatório de Serviços Vencidos',
                    description: 'Lista focada em serviços com data expirada.',
                    icon: 'fa-file-circle-exclamation',
                    reportType: 'overdue',
                    disabled: false
                }
            ],
            'Cobrança': [
                {
                    name: 'Relatório de Envios de Boletos',
                    description: 'Gere um PDF com o status dos envios de boletos para um mês de trabalho.',
                    icon: 'fa-solid fa-barcode',
                    reportType: 'boletos',
                    disabled: false
                }
            ],
            'Contabilidade': [
                {
                    name: 'Relatório de Status de Balancetes',
                    description: 'Acompanhe o progresso dos balancetes mensais.',
                    icon: 'fa-file-invoice-dollar',
                    reportType: 'balancetes', // Nome do tipo de relatório
                    disabled: false // Habilitado
                }
            ],
            // Outros setores podem ser adicionados aqui
        };

        // Gera o HTML para o menu sanfona
        let reportsHtml = '';
        SECTORS_DATA.forEach(sector => {
            const sectorReports = reportsBySector[sector.name] || [];

            reportsHtml += `
                <div class="report-group">
                    <div class="report-group-header">
                        <h2><i class="fa-solid ${sector.icon}"></i> ${sector.name}</h2>
                        <i class="fa-solid fa-chevron-down chevron-icon"></i>
                    </div>
                    <div class="report-group-content">`;

            if (sectorReports.length > 0) {
                sectorReports.forEach(report => {
                    reportsHtml += `
                        <div class="report-item">
                            <div class="report-info">
                                <i class="fa-solid ${report.icon}"></i>
                                <div>
                                    <strong>${report.name}</strong>
                                    <p>${report.description}</p>
                                </div>
                            </div>
                            ${report.disabled
                                ? `<button class="form-button clear" disabled><i class="fa-solid fa-gears"></i> Em Breve</button>`
                                : `<button class="form-button save" onclick="handleReportGeneration('${report.reportType}')"><i class="fa-solid fa-download"></i> Gerar</button>`
                            }
                        </div>`;
                });
            } else {
                reportsHtml += `
                    <div class="report-item">
                        <div class="report-info">
                            <i class="fa-solid fa-circle-info"></i>
                            <div>
                                <strong>Nenhum relatório disponível</strong>
                                <p>Novos relatórios para este setor serão adicionados em breve.</p>
                            </div>
                        </div>
                    </div>`;
            }

            reportsHtml += `</div></div>`;
        });

        reportsContainer.innerHTML = reportsHtml;

        // Adiciona a funcionalidade de abrir/fechar o menu sanfona
        document.querySelectorAll('.report-group-header').forEach(header => {
            header.addEventListener('click', () => {
                const group = header.parentElement;
                const content = header.nextElementSibling;
                group.classList.toggle('open');

                if (group.classList.contains('open')) {
                    content.style.maxHeight = content.scrollHeight + 'px';
                    content.style.padding = '15px 25px';
                } else {
                    content.style.maxHeight = '0';
                    content.style.padding = '0 25px';
                }
            });
        });

        // As funções de geração de relatório (generateFullReport, etc.) continuam as mesmas
        // ... (código das funções de gerar PDF que já existiam)
        // Colei as funções aqui para garantir que elas existam no escopo.
        const soData = db.condominios || [];
        const monthPickerModal = document.getElementById('month-picker-modal');
        const reportMonthInput = document.getElementById('report-month-input');
        const generateFromModalBtn = document.getElementById('generate-report-from-modal-btn');
        const closeMonthPickerModalBtn = document.getElementById('close-month-picker-modal');
        let reportTypeToGenerate = null;

        const openMonthPickerModal = (reportType, title) => {
            reportTypeToGenerate = reportType;
            document.getElementById('month-picker-modal-title').textContent = title;
            // Define o valor padrão para o mês atual
            const now = new Date();
            const year = now.getFullYear();
            const month = (now.getMonth() + 1).toString().padStart(2, '0');
            reportMonthInput.value = `${year}-${month}`;
            monthPickerModal.classList.add('show');
        };

        const closeMonthPickerModal = () => {
            monthPickerModal.classList.remove('show');
        };

        closeMonthPickerModalBtn.addEventListener('click', closeMonthPickerModal);

        const assembleiasData = db.assembleias || [];
        const boletosData = db.boletos || [];
        const balancetesData = db.balancetes || [];


        const getAtaStatus = (atas) => {
            if (!atas.confeccao) return { text: 'Aguardando Confecção', class: 'status-pending' };
            if (!atas.enviado) return { text: 'Aguardando Envio', class: 'status-pending' };
            if (!atas.retorno) return { text: 'Aguardando Assinatura', class: 'status-circulating' };
            if (!atas.registrado) return { text: 'Aguardando Registro', class: 'status-circulating' };
            if (!atas.publicado) return { text: 'Aguardando Publicação', class: 'status-circulating' };
            return { text: 'Finalizada', class: 'status-done' };
        };

        const getBoletoStatus = (item, balanceteFechado) => {
            if (item.dataEnvioEmail) return { text: 'Finalizado', class: 'status-done' };
            if (item.dataEnvioCond) return { text: 'Enviado ao Cond.', class: 'status-done' };
            if (item.dataImpressao) return { text: 'Impresso', class: 'status-circulating' };
            if (balanceteFechado) return { text: 'Aguardando Impressão', class: 'status-circulating' };
            return { text: 'Balancete Pendente', class: 'status-pending' };
        };

        const getBalanceteStatus = (item) => {
            if (item.enviado) return { text: 'Entregue à Expedição', class: 'status-done' };
            if (item.balancetePronto) return { text: 'Pronto para Envio', class: 'status-done' };
            if (item.balanceteFechado) return { text: 'Fechado para Encadernação', class: 'status-circulating' };
            if (item.chegadaDocumentacao) return { text: 'Em Confecção', class: 'status-circulating' };
            return { text: 'Pendente', class: 'status-pending' };
        };

        const getServiceStatus = (item, service) => { if (item.notMonitored && item.notMonitored[service]) return 'not-monitored'; const dateString = item[service]; if (!dateString) return 'no-date'; const today = new Date(); const dueDate = new Date(dateString); today.setHours(0, 0, 0, 0); dueDate.setDate(dueDate.getDate() + 1); const diffTime = dueDate - today; const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)); if (diffDays < 0) return 'overdue'; if (diffDays <= 30) return 'due-soon'; return 'ok'; };
        const createPdfHeaderFooter = (doc, user, logoBase64) => { const addHeaderAndFooter = () => { const colors = { primary: '#00b894', dark: '#2d3436', lightText: '#ffffff', headerBg: '#f8f9fa' }; const pageCount = doc.internal.getNumberOfPages(); const pageWidth = doc.internal.pageSize.width; const pageHeight = doc.internal.pageSize.height; for (let i = 1; i <= pageCount; i++) { doc.setPage(i); doc.setFillColor(colors.headerBg); doc.rect(0, 0, pageWidth, 30, 'F'); if (logoBase64 && !logoBase64.includes('...')) { doc.addImage(logoBase64, 'PNG', 15, 8, 40, 15); } doc.setFont('helvetica', 'bold'); doc.setFontSize(18); doc.setTextColor(colors.primary); doc.text('TRANSPARE Gestão Condominial', pageWidth / 2, 15, { align: 'center' }); doc.setFillColor(colors.dark); doc.rect(0, pageHeight - 15, pageWidth, 15, 'F'); doc.setFontSize(10); doc.setTextColor(colors.lightText); doc.text('Transpare Gestão Condominial', 15, pageHeight - 6); doc.text(`Página ${i} de ${pageCount}`, pageWidth - 15, pageHeight - 6, { align: 'right' }); } }; return addHeaderAndFooter; };
        const generateOverdueReport = () => { try { const { jsPDF } = window.jspdf; const doc = new jsPDF({ orientation: 'portrait' }); const logoBase64 = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUg...'; const addHeaderAndFooter = createPdfHeaderFooter(doc, user, logoBase64); const colors = { primary: '#00b894', dark: '#2d3436', lightText: '#ffffff', overdue: '#e74c3c' }; const pageWidth = doc.internal.pageSize.width; doc.setFont('helvetica', 'bold'); doc.setFontSize(12); doc.setTextColor(colors.dark); doc.text('Relatório de Serviços Vencidos', pageWidth / 2, 22, { align: 'center' }); const head = [['Serviço Vencido', 'Condomínio', 'Data de Vencimento']]; const body = []; const serviceNameMap = { 'seguro': 'Seguro', 'extintores': 'Extintores', 'reservatorio': 'Reservatório', 'dedetizacao': 'Dedetização', 'succao': 'Sucção', 'certificadoDigital': 'Cert. Digital' }; soData.forEach(item => { Object.keys(serviceNameMap).forEach(serviceKey => { const status = getServiceStatus(item, serviceKey); if (status === 'overdue') { body.push([serviceNameMap[serviceKey], item.condominio, new Date(item[serviceKey]).toLocaleDateString('pt-BR', { timeZone: 'UTC' })]); } }); }); if (body.length === 0) { doc.setFontSize(12); doc.setTextColor(colors.dark); doc.text('Ótima notícia! Nenhum serviço vencido encontrado.', pageWidth / 2, 45, { align: 'center' }); } else { doc.autoTable({ head: head, body: body, startY: 35, theme: 'grid', headStyles: { fillColor: colors.overdue, textColor: colors.lightText, fontStyle: 'bold' }, styles: { cellPadding: 3, fontSize: 10, valign: 'middle', halign: 'center' }, columnStyles: { 1: { halign: 'left' } } }); } addHeaderAndFooter(); doc.setPage(1); doc.setFontSize(8); doc.setTextColor(colors.dark); doc.text(`Emitido por: ${user.name}`, doc.internal.pageSize.width - 15, 15, { align: 'right' }); doc.text(`Data: ${new Date().toLocaleString('pt-BR')}`, doc.internal.pageSize.width - 15, 20, { align: 'right' }); doc.save('relatorio_servicos_vencidos.pdf'); } catch (error) { console.error("Erro ao gerar PDF de vencidos:", error); alert("Ocorreu um erro ao gerar o relatório de vencidos."); } };
        const generateFullReport = () => { try { const { jsPDF } = window.jspdf; const doc = new jsPDF({ orientation: 'landscape' }); const logoBase64 = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUg...'; const addHeaderAndFooter = createPdfHeaderFooter(doc, user, logoBase64); const colors = { primary: '#00b894', dark: '#2d3436', lightText: '#ffffff' }; const pageWidth = doc.internal.pageSize.width; doc.setFont('helvetica', 'bold'); doc.setFontSize(12); doc.setTextColor(colors.dark); doc.text('Relatório de Monitoramento de Serviços', pageWidth / 2, 22, { align: 'center' }); let counters = { overdue: 0, 'due-soon': 0, ok: 0, 'no-date': 0 }; soData.forEach(item => { ['seguro', 'extintores', 'reservatorio', 'dedetizacao', 'succao', 'certificadoDigital'].forEach(service => { const status = getServiceStatus(item, service); if (status !== 'not-monitored') { counters[status]++; } }); }); const stats = [{ label: 'Serviços Vencidos:', value: counters.overdue }, { label: 'Serviços a Vencer (30 dias):', value: counters['due-soon'] }, { label: 'Serviços em Dia:', value: counters.ok }, { label: 'Serviços Sem Data:', value: counters['no-date'] }]; let startX = 15, startY = 40; doc.setTextColor(colors.dark); doc.setFontSize(12); doc.setFont('helvetica', 'bold'); doc.text('Sumário Executivo', startX, startY - 5); doc.setFontSize(10); doc.setFont('helvetica', 'normal'); stats.forEach((stat, index) => { doc.text(`- ${stat.label}`, startX + 5, startY + (index * 7)); doc.setFont('helvetica', 'bold'); doc.text(String(stat.value), startX + 60, startY + (index * 7)); doc.setFont('helvetica', 'normal'); }); let finalY = startY + (stats.length * 7) + 5; const head = [['Condomínio', 'Seguro', 'Extintores', 'Reservatório', 'Dedetização', 'Sucção', 'Cert. Digital']]; const body = soData.map(item => { let row = { condominio: item.condominio }; head[0].slice(1).forEach(serviceName => { const serviceKey = serviceName.charAt(0).toLowerCase() + serviceName.slice(1).replace(' ', '').replace('Cert.D', 'certificadoD'); const serviceKeyFixed = serviceKey === 'certificadoDigital' ? serviceKey : serviceKey.replace('D', 'd'); const text = item.notMonitored[serviceKeyFixed] ? 'N/M' : (item[serviceKeyFixed] ? new Date(item[serviceKeyFixed]).toLocaleDateString('pt-BR', { timeZone: 'UTC' }) : '-'); row[serviceKeyFixed] = text; }); return Object.values(row); }); doc.autoTable({ head: head, body: body, startY: finalY, theme: 'grid', headStyles: { fillColor: colors.primary, textColor: colors.lightText, fontStyle: 'bold' }, styles: { cellPadding: 3, fontSize: 9, halign: 'center', valign: 'middle' }, columnStyles: { 0: { halign: 'left' } } }); addHeaderAndFooter(); doc.setPage(1); doc.setFontSize(8); doc.setTextColor(colors.dark); doc.text(`Emitido por: ${user.name}`, doc.internal.pageSize.width - 15, 15, { align: 'right' }); doc.text(`Data: ${new Date().toLocaleString('pt-BR')}`, doc.internal.pageSize.width - 15, 20, { align: 'right' }); doc.save('relatorio_servicos_ordinarios.pdf'); } catch (error) { console.error("Erro ao gerar PDF:", error); alert("Ocorreu um erro ao gerar o relatório em PDF. Verifique o console para mais detalhes."); } };
        
        const generateAssemblyReport = (selectedDate) => {
            try {
                const { jsPDF } = window.jspdf;
                const doc = new jsPDF({ orientation: 'landscape' });
                const logoBase64 = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUg...'; // Substitua '...' pelo seu código Base64
                const addHeaderAndFooter = createPdfHeaderFooter(doc, user, logoBase64);
                const monthYearTitle = selectedDate.toLocaleDateString('pt-BR', { month: 'long', year: 'numeric', timeZone: 'UTC' });
                const pageWidth = doc.internal.pageSize.width;

                doc.setFont('helvetica', 'bold');
                doc.setFontSize(12);
                doc.setTextColor('#2d3436');
                doc.text(`Relatório de Assembléias - Competência: ${monthYearTitle.replace(/^\w/, c => c.toUpperCase())}`, pageWidth / 2, 22, { align: 'center' });

                const filteredData = assembleiasData.filter(item => {
                    const assemblyDate = new Date(item.dataAssembleia);
                    assemblyDate.setDate(assemblyDate.getDate() + 1);
                    return assemblyDate.getMonth() === selectedDate.getMonth() && assemblyDate.getFullYear() === selectedDate.getFullYear();
                });

                const head = [['Solicitação', 'Condomínio', 'Data Assembléia', 'Pautas', 'Preposto', 'Status da Ata']];
                const body = filteredData.map(item => [
                    new Date(item.dataSolicitacao).toLocaleDateString('pt-BR', { timeZone: 'UTC' }),
                    item.condominio,
                    new Date(item.dataAssembleia).toLocaleDateString('pt-BR', { timeZone: 'UTC' }),
                    item.pautas,
                    item.preposto,
                    getAtaStatus(item.atas).text
                ]);

                if (body.length === 0) {
                    doc.setFontSize(12);
                    doc.text(`Nenhuma assembléia encontrada para a competência de ${monthYearTitle}.`, pageWidth / 2, 45, { align: 'center' });
                } else {
                    doc.autoTable({
                        head: head, body: body, startY: 35, theme: 'grid',
                        headStyles: { fillColor: '#00b894', textColor: '#ffffff', fontStyle: 'bold' },
                        styles: { cellPadding: 3, fontSize: 9, valign: 'middle' },
                        columnStyles: { 1: { cellWidth: 50 }, 3: { cellWidth: 'auto' } }
                    });
                }

                addHeaderAndFooter();
                doc.setPage(1);
                doc.setFontSize(8);
                doc.setTextColor('#2d3436');
                doc.text(`Emitido por: ${user.name}`, doc.internal.pageSize.width - 15, 15, { align: 'right' });
                doc.text(`Data: ${new Date().toLocaleString('pt-BR')}`, doc.internal.pageSize.width - 15, 20, { align: 'right' });
                doc.save(`relatorio_assembleias_${selectedDate.getMonth() + 1}_${selectedDate.getFullYear()}.pdf`);
            } catch (error) {
                console.error("Erro ao gerar PDF de assembléias:", error);
                alert("Ocorreu um erro ao gerar o relatório.");
            }
        };

        generateFromModalBtn.addEventListener('click', () => {
            const selectedMonth = reportMonthInput.value;
            if (!selectedMonth) {
                alert('Por favor, selecione um mês.');
                return;
            }
            const [year, month] = selectedMonth.split('-');
            const dateForReport = new Date(year, month - 1, 15); // Dia 15 para evitar problemas de fuso

            if (reportTypeToGenerate === 'assemblies') {
                generateAssemblyReport(dateForReport);
            }
            if (reportTypeToGenerate === 'boletos') {
                generateBoletoReport(dateForReport);
            }
            if (reportTypeToGenerate === 'balancetes') {
                generateBalanceteReport(dateForReport);
            }
            closeMonthPickerModal();
        });

        const generateBoletoReport = (workDate) => {
            try {
                const { jsPDF } = window.jspdf;
                const doc = new jsPDF({ orientation: 'landscape' });
                const logoBase64 = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUg...'; // Substitua pelo seu Base64
                const addHeaderAndFooter = createPdfHeaderFooter(doc, user, logoBase64);

                const boletoCompetenceDate = new Date(workDate.getFullYear(), workDate.getMonth() + 1, 1);
                const boletoCompetenceStr = `${boletoCompetenceDate.getFullYear()}-${(boletoCompetenceDate.getMonth() + 1).toString().padStart(2, '0')}`;
                const workMonthTitle = workDate.toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' });
                const pageWidth = doc.internal.pageSize.width;

                doc.setFont('helvetica', 'bold');
                doc.setFontSize(12);
                doc.setTextColor('#2d3436');                doc.text(`Relatório de Envios de Boletos - Mês de Trabalho: ${workMonthTitle.replace(/^\w/, c => c.toUpperCase())}`, pageWidth / 2, 22, { align: 'center' });

                const reportData = boletosData.filter(item => item.competencia === boletoCompetenceStr);
                const head = [['Condomínio', 'Venc.', 'Balancete', 'Geração', 'Remessa', 'Impressão', 'Envio Cond.', 'Cota Extra', 'Envio Email', 'Status']];
                const body = reportData.map(item => {
                    const condo = db.condominios.find(c => c.id === item.condominioId);
                    const balanceteCompetenceDate = new Date(workDate.getFullYear(), workDate.getMonth() - 1, 1);
                    const balanceteCompetenceStr = `${balanceteCompetenceDate.getFullYear()}-${(balanceteCompetenceDate.getMonth() + 1).toString().padStart(2, '0')}`;
                    const balanceteOrigem = db.balancetes.find(b => b.condominioId === condo.id && b.competencia === balanceteCompetenceStr);
                    const balanceteFechadoDate = balanceteOrigem ? balanceteOrigem.balanceteFechado : '';
                    const status = getBoletoStatus(item, !!balanceteFechadoDate);
                    const formatDate = (dateStr) => dateStr ? new Date(dateStr).toLocaleDateString('pt-BR', {timeZone: 'UTC'}) : '-';
                    return [ condo.condominio, condo.vencimentoBoleto || '-', formatDate(balanceteFechadoDate), formatDate(item.dataGeracaoBoleto), formatDate(item.dataEnvioRemessa), formatDate(item.dataImpressao), formatDate(item.dataEnvioCond), formatDate(item.dataCotaExtra), formatDate(item.dataEnvioEmail), status.text ];
                });

                doc.autoTable({ head: head, body: body, startY: 35, theme: 'grid', headStyles: { fillColor: '#00b894', textColor: '#ffffff', fontStyle: 'bold', fontSize: 8 }, styles: { cellPadding: 2, fontSize: 7, valign: 'middle' }, columnStyles: { 0: { cellWidth: 50, halign: 'left' } } });
                addHeaderAndFooter();
                doc.setPage(1);
                doc.setFontSize(8);
                doc.setTextColor('#2d3436');
                doc.text(`Emitido por: ${user.name}`, doc.internal.pageSize.width - 15, 15, { align: 'right' });
                doc.text(`Data: ${new Date().toLocaleString('pt-BR')}`, doc.internal.pageSize.width - 15, 20, { align: 'right' });
                doc.save(`relatorio_boletos_${workDate.getMonth() + 1}_${workDate.getFullYear()}.pdf`);
            } catch (error) { console.error("Erro ao gerar PDF de boletos:", error); alert("Ocorreu um erro ao gerar o relatório."); }
        };

        const generateBalanceteReport = (competenceDate) => {
            try {
                const { jsPDF } = window.jspdf;
                const doc = new jsPDF({ orientation: 'landscape' });
                const logoBase64 = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUg...'; // Substitua pelo seu Base64
                const addHeaderAndFooter = createPdfHeaderFooter(doc, user, logoBase64);

                const competenceStr = `${competenceDate.getFullYear()}-${(competenceDate.getMonth() + 1).toString().padStart(2, '0')}`;
                const competenceTitle = competenceDate.toLocaleDateString('pt-BR', { month: 'long', year: 'numeric', timeZone: 'UTC' });
                const pageWidth = doc.internal.pageSize.width;

                doc.setFont('helvetica', 'bold');
                doc.setFontSize(12);
                doc.setTextColor('#2d3436');
                doc.text(`Relatório de Status de Balancetes - Competência: ${competenceTitle.replace(/^\w/, c => c.toUpperCase())}`, pageWidth / 2, 22, { align: 'center' });

                const reportData = balancetesData.filter(item => item.competencia === competenceStr);
                const head = [['Condomínio', 'Chegada Doc.', 'Balancete Fechado', 'Balancete Pronto', 'Enviado Expedição', 'Status']];
                const body = reportData.map(item => {
                    const condo = db.condominios.find(c => c.id === item.condominioId);
                    const status = getBalanceteStatus(item);
                    const formatDate = (dateStr) => dateStr ? new Date(dateStr).toLocaleDateString('pt-BR', {timeZone: 'UTC'}) : '-';
                    return [ condo.condominio, formatDate(item.chegadaDocumentacao), formatDate(item.balanceteFechado), formatDate(item.balancetePronto), formatDate(item.enviado), status.text ];
                });

                doc.autoTable({ head: head, body: body, startY: 35, theme: 'grid', headStyles: { fillColor: '#00b894', textColor: '#ffffff', fontStyle: 'bold' }, styles: { cellPadding: 3, fontSize: 9, valign: 'middle' }, columnStyles: { 0: { cellWidth: 80, halign: 'left' } } });
                addHeaderAndFooter();
                doc.setPage(1);
                doc.setFontSize(8);
                doc.setTextColor('#2d3436');
                doc.text(`Emitido por: ${user.name}`, doc.internal.pageSize.width - 15, 15, { align: 'right' });
                doc.text(`Data: ${new Date().toLocaleString('pt-BR')}`, doc.internal.pageSize.width - 15, 20, { align: 'right' });
                doc.save(`relatorio_balancetes_${competenceDate.getMonth() + 1}_${competenceDate.getFullYear()}.pdf`);
            } catch (error) { console.error("Erro ao gerar PDF de balancetes:", error); alert("Ocorreu um erro ao gerar o relatório."); }
        };

        window.handleReportGeneration = (reportType) => { 
            if (reportType === 'full') { generateFullReport(); } 
            else if (reportType === 'overdue') { generateOverdueReport(); } 
            else if (reportType === 'assemblies') { openMonthPickerModal('assemblies', 'Relatório de Assembléias'); }
            else if (reportType === 'boletos') { openMonthPickerModal('boletos', 'Relatório de Envios de Boletos'); }
            else if (reportType === 'balancetes') { openMonthPickerModal('balancetes', 'Relatório de Status de Balancetes'); }
            else { alert('Este relatório ainda está em desenvolvimento.'); }
        };
    }
});