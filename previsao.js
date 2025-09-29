document.addEventListener('DOMContentLoaded', () => {
    // --- INÍCIO: LÓGICA BÁSICA DE AUTENTICAÇÃO E HEADER ---
    const db = JSON.parse(localStorage.getItem('appDatabase'));
    const user = JSON.parse(localStorage.getItem('loggedInUser'));

    if (!user) {
        window.location.href = 'index.html';
        return;
    }

    const userNameEl = document.getElementById('userName');
    if (userNameEl) {
        userNameEl.textContent = user.name;
    }

    const logoutButton = document.getElementById('logoutButton');
    if (logoutButton) {
        logoutButton.addEventListener('click', () => {
            localStorage.removeItem('loggedInUser');
            window.location.href = 'index.html';
        });
    }
    // --- FIM: LÓGICA BÁSICA DE AUTENTICAÇÃO E HEADER ---

    const urlParams = new URLSearchParams(window.location.search);
    const condoId = parseInt(urlParams.get('condoId'));
    const condominio = db.condominios.find(c => c.id === condoId);

    if (!condominio) {
        alert('Condomínio não encontrado!');
        window.location.href = 'cont-prev.html';
        return;
    }

    // Carrega uma cópia profunda da previsão para evitar mutações indesejadas
    let previsao = JSON.parse(JSON.stringify(db.previsoes.find(p => p.condominioId === condoId))) || {
        id: Date.now(),
        condominioId: condoId,
        ano: new Date().getFullYear(),
        receitas: [], // Usar receitas e despesas separadamente
        despesas: []
    };

    const saveData = () => {
        const index = db.previsoes.findIndex(p => p.condominioId === condoId);
        if (index > -1) {
            db.previsoes[index] = previsao;
        } else {
            db.previsoes.push(previsao);
        }
        localStorage.setItem('appDatabase', JSON.stringify(db));
    };

    // Seletores de elementos
    const previsaoTitle = document.getElementById('previsao-title');
    const tableBody = document.getElementById('previsao-table-body');

    previsaoTitle.innerHTML = `<i class="fa-solid fa-chart-line"></i> Previsão Orçamentária: <strong>${condominio.condominio}</strong>`;

    const formatCurrency = (value) => new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(value || 0);

    const updateTotals = () => {
        let totalReceita = 0;
        let totalDespesa = 0;

        (previsao.receitas || []).forEach(item => {
            totalReceita += item.valor || 0;
        });

        (previsao.despesas || []).forEach(item => {
            totalDespesa += item.valor || 0;
        });

        const saldo = totalReceita - totalDespesa;

        document.getElementById('total-receita').textContent = formatCurrency(totalReceita);
        document.getElementById('total-despesa').textContent = formatCurrency(totalDespesa);
        const saldoEl = document.getElementById('saldo-total');
        saldoEl.textContent = formatCurrency(saldo);
        saldoEl.style.color = saldo >= 0 ? '#00b894' : '#e74c3c';
    };

    const renderTable = () => {
        tableBody.innerHTML = '';
        if ((previsao.receitas.length === 0) && (previsao.despesas.length === 0)) {
            // Adiciona dados de teste para uma nova previsão
            previsao.receitas.push({ id: Date.now() + 1, tipo: 'receita', descricao: 'Cota Condominial (Ex: 100 unidades)', valor: 45000 });
            previsao.receitas.push({ id: Date.now() + 2, tipo: 'receita', descricao: 'Aluguel Salão de Festas', valor: 1500 });
            previsao.receitas.push({ id: Date.now() + 3, tipo: 'receita', descricao: 'Fundo de Reserva (5%)', valor: 2250 });
            previsao.despesas.push({ id: Date.now() + 4, tipo: 'despesa', descricao: 'Folha de Pagamento (Portaria/Limpeza)', valor: 25000 });
            previsao.despesas.push({ id: Date.now() + 5, tipo: 'despesa', descricao: 'Energia Elétrica (Áreas Comuns)', valor: 3500 });
            previsao.despesas.push({ id: Date.now() + 6, tipo: 'despesa', descricao: 'Água (Áreas Comuns)', valor: 2000 });
            previsao.despesas.push({ id: Date.now() + 7, tipo: 'despesa', descricao: 'Manutenção Elevadores', valor: 1200 });
            previsao.despesas.push({ id: Date.now() + 8, tipo: 'despesa', descricao: 'Taxa de Administração', valor: 3800 });
        }

        const allItems = [...previsao.receitas, ...previsao.despesas];

        allItems.forEach(item => {
            const row = document.createElement('tr');
            row.dataset.id = item.id;
            row.dataset.tipo = item.tipo;
            row.innerHTML = `
                <td>
                    <select class="editable-input" data-field="tipo">
                        <option value="receita" ${item.tipo === 'receita' ? 'selected' : ''}>Receita</option>
                        <option value="despesa" ${item.tipo === 'despesa' ? 'selected' : ''}>Despesa</option>
                    </select>
                </td>
                <td><input type="text" class="editable-input" data-field="descricao" value="${item.descricao || ''}" placeholder="Descrição do item"></td>
                <td><input type="number" class="editable-input" data-field="valor" value="${item.valor || ''}" step="0.01" placeholder="0,00"></td>
                <td class="actions"><button class="delete-btn" title="Remover Linha"><i class="fa-solid fa-trash-can"></i></button></td>
            `;
            tableBody.appendChild(row);
        });
        updateTotals();
    };

    const handleTableInput = (e) => {
        if (!e.target.classList.contains('editable-input')) return;

        const row = e.target.closest('tr');
        const rowId = parseFloat(row.dataset.id);
        const tipoAtual = row.dataset.tipo;
        const field = e.target.dataset.field;
        const value = e.target.type === 'number' ? parseFloat(e.target.value) : e.target.value;

        const arrayOriginal = tipoAtual === 'receita' ? previsao.receitas : previsao.despesas;
        const itemIndex = arrayOriginal.findIndex(i => i.id === rowId);
        if (itemIndex === -1) return;

        const item = arrayOriginal[itemIndex];

        if (field === 'tipo' && value !== tipoAtual) {
            // Remove do array antigo
            arrayOriginal.splice(itemIndex, 1);
            // Adiciona ao novo array
            item.tipo = value;
            const arrayNovo = value === 'receita' ? previsao.receitas : previsao.despesas;
            arrayNovo.push(item);
            renderTable(); // Re-renderiza a tabela para refletir a mudança
        } else {
            item[field] = value || (e.target.type === 'number' ? 0 : '');
        }
        updateTotals();
    };

    const handleTableDelete = (e) => {
        const deleteBtn = e.target.closest('.delete-btn');
        if (!deleteBtn) return;

        const row = deleteBtn.closest('tr');
        const rowId = parseFloat(row.dataset.id);
        const tipo = row.dataset.tipo;

        if (tipo === 'receita') {
            previsao.receitas = previsao.receitas.filter(i => i.id !== rowId);
        } else {
            previsao.despesas = previsao.despesas.filter(i => i.id !== rowId);
        }
        renderTable();
    };

    const addItem = (tipo) => {
        const newItem = {
            id: Date.now() + Math.random(),
            tipo: tipo,
            descricao: '',
            valor: 0
        };
        if (tipo === 'receita') {
            previsao.receitas.push(newItem);
        } else {
            previsao.despesas.push(newItem);
        }
        renderTable();
    };

    // --- EVENT LISTENERS ---
    tableBody.addEventListener('input', handleTableInput);
    tableBody.addEventListener('click', handleTableDelete);

    document.getElementById('add-receita-btn').addEventListener('click', () => addItem('receita'));
    document.getElementById('add-despesa-btn').addEventListener('click', () => addItem('despesa'));

    document.getElementById('save-previsao-btn').addEventListener('click', () => {
        saveData();
        alert('Previsão orçamentária salva com sucesso!');
    });

    // --- INICIALIZAÇÃO ---
    renderTable();
});