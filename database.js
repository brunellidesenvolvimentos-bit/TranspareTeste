// --- ETAPA DE CONFIGURAÇÃO E INICIALIZAÇÃO DO FIREBASE (CENTRAL) ---
const firebaseConfig = {
    apiKey: "AIzaSyDuX1kqVMqdFpYaiwW9nTPaipcxHEnXatw",
    authDomain: "transpare-a739c.firebaseapp.com",
    projectId: "transpare-a739c",
    storageBucket: "transpare-a739c.appspot.com",
    messagingSenderId: "851891133466",
    appId: "1:851891133466:web:2c5e0e359230288ddc45a3",
    measurementId: "G-VXCY8VB6ZE"
};

// Inicializa o Firebase (se ainda não foi inicializado)
if (!firebase.apps.length) {
    firebase.initializeApp(firebaseConfig);
}

// --- BANCO DE DADOS DE SIMULAÇÃO (Substituir pelo Firebase depois) ---

// Objeto com dados detalhados dos setores
const SECTORS_DATA = [
    { name: 'Atendimento', icon: 'fa-headset', description: 'Suporte ao cliente, recepção e comunicação geral.' },
    { name: 'Cobrança', icon: 'fa-file-invoice-dollar', description: 'Controle de inadimplência e negociação de dívidas.' },
    { name: 'Comercial', icon: 'fa-handshake', description: 'Relacionamento com clientes e prospecção de novos negócios.' },
    { name: 'Contabilidade', icon: 'fa-calculator', description: 'Balanços, impostos e conformidade fiscal.' },
    { name: 'Expedição', icon: 'fa-truck-fast', description: 'Logística, envio e recebimento de materiais.' },
    { name: 'Financeiro', icon: 'fa-chart-pie', description: 'Contas a pagar/receber, fluxo de caixa e orçamentos.' },
    { name: 'RH', icon: 'fa-users', description: 'Recrutamento, gestão de pessoas e folha de pagamento.' }
];

// Lista de nomes de setores (para permissões)
const SECTORS = [...SECTORS_DATA.map(s => s.name), 'Cadastro de Condomínios'];

// Sub-setores para a página de Atendimento
const ATENDIMENTO_SUB_SECTORS = [
    { name: 'Serviços Ordinários', icon: 'fa-clipboard-check', description: 'Monitore serviços, acompanhe execuções e notifique clientes.', href: 'adm-so.html' },
    { name: 'Gestão de Assembléias', icon: 'fa-gavel', description: 'Gerencie reuniões, edite atas e controle pautas e votações.', href: 'adm-assembleias.html' },
    { name: 'Supervisão Condominial', icon: 'fa-sync-alt', description: 'Faz supervisão de itens e sincroniza com a administradora.', href: 'adm-sup.html' },
    { name: 'Banco de Prestadores', icon: 'fa-address-book', description: 'Cadastre, avalie e consulte prestadores de serviço.', href: 'adm-prestadores.html' }
];

// Dados para a página de Configurações de Tema
const THEMES_DATA = [
    { id: 'default', name: 'Padrão Transpare', description: 'O visual padrão do sistema.', icon: 'fa-paint-roller' },
    { id: 'christmas', name: 'Natal', description: 'Celebre o espírito natalino com um tema festivo.', icon: 'fa-sleigh' },
    { id: 'new-year', name: 'Ano Novo', description: 'Um tema vibrante para comemorar a virada do ano.', icon: 'fa-champagne-glasses' },
    { id: 'easter', name: 'Páscoa', description: 'Cores suaves e ícones para celebrar a Páscoa.', icon: 'fa-egg' },
    { id: 'junina', name: 'Festa Junina', description: 'Bandeirinhas e um clima de arraiá para o sistema.', icon: 'fa-fire' },
    { id: 'childrens-day', name: 'Dia das Crianças', description: 'Um tema colorido e divertido.', icon: 'fa-shapes' }
];

const SYSTEM_SETTINGS_DATA = {
    activeTheme: 'default', // 'default', 'christmas', etc.
    customSidebarColor: null // ou uma cor hexadecimal, ex: '#ff0000'
};

// Dados para a página de Cadastro de Condomínios
const CONDOMINIOS_DATA = [
    {
        id: 1,
        condominio: 'Residencial Jardins',
        cnpj: '12.345.678/0001-99',
        sindico: 'Carlos Pereira',
        whatsapp: '5571999998888',
        email: 'jardins@condominio.com',
        inicioContrato: '2022-01-15',
        fimContrato: '2025-01-14',
        // Dados de Serviços Ordinários
        // Dados de RH
        hasFuncionarios: true,
        pontoInicio: 1, // Dia de início da apuração do ponto
        pontoFim: 30,   // Dia de fim da apuração do ponto (30/31 para mês fechado)
        pontoMesSubsequente: false, // Se o período termina no mês seguinte (ex: 16 a 15)
        temQuinzena: false,
        // Dados Financeiro (Contas a Pagar)
        configuracaoFinanceira: {
            temTributario: true, // Se o condomínio paga PIS, COFINS, CSLL
            vencimentos: { // Vencimentos padrão, podem ser sobrescritos
                'salario': 5, 'fgts': 7, 'inss': 20, 'pis': 25, 'bemMais': 10, 'quinzena': 20,
                'pisTributario': 25, 'cofins': 25, 'csll': 25,
                'coelba': 15, 'embasa': 15, 'gas': 12, 'telefoneInternet': 20,
                'admTranspare': 10, 'elevadores': 10, 'interfonePortao': 10,
                'jardim': 10, 'piscineiro': 10, 'seguros': 25
            }
        },
        // Fim Dados Financeiro
        vencimentoBoleto: 10, // Dia do vencimento
        tipoGeracaoBoleto: 'Remessa', // Opções: Remessa, PJBank, InadimplenciaZero
        seguro: '2024-12-31', extintores: '2024-08-15', reservatorio: '2025-01-20', dedetizacao: '2024-07-30', succao: '2024-11-05', certificadoDigital: '2024-06-10',
        comments: [{ user: 'Admin', text: 'Certificado digital precisa de renovação urgente.', timestamp: '2024-06-11T10:00:00Z' }],
        notMonitored: {},
        assignedUsers: [1, 2] // Exemplo: Admin e Maria podem ver
    },
    {
        id: 2,
        condominio: 'Edifício Central Park',
        cnpj: '98.765.432/0001-11',
        sindico: 'Ana Souza',
        whatsapp: '5571988887777',
        email: 'centralpark@syndic.com',
        inicioContrato: '2023-03-01',
        fimContrato: '2026-02-28',
        // Dados de Serviços Ordinários
        // Dados de RH
        hasFuncionarios: true,
        pontoInicio: 16,
        pontoFim: 15,
        pontoMesSubsequente: true,
        temQuinzena: true,
        // Dados Financeiro (Contas a Pagar)
        configuracaoFinanceira: {
            temTributario: false, // Este condomínio não paga os tributos
            vencimentos: {
                'salario': 5, 'fgts': 7, 'inss': 20, 'pis': 25, 'bemMais': 10, 'quinzena': 20,
                'pisTributario': 25, 'cofins': 25, 'csll': 25,
                'coelba': 18, 'embasa': 18, 'gas': 15, 'telefoneInternet': 22,
                'admTranspare': 10, 'elevadores': 10, 'interfonePortao': 10,
                'jardim': 10, 'piscineiro': 10, 'seguros': 25
            }
        },
        // Fim Dados Financeiro
        vencimentoBoleto: 5,
        tipoGeracaoBoleto: 'PJBank',
        seguro: '2025-03-01', extintores: '2024-10-22', reservatorio: '2025-04-10', dedetizacao: '2024-09-15', succao: '2025-02-28', certificadoDigital: '2025-05-20',
        comments: [],
        notMonitored: { succao: true },
        assignedUsers: [1, 3] // Exemplo: Admin e João podem ver
    }
];

// Dados para a página de Gestão de Assembléias
const ASSEMBLEIAS_DATA = [
    {
        id: 1,
        dataSolicitacao: '2024-07-01',
        condominio: 'Residencial Jardins',
        dataAssembleia: '2024-07-20',
        pautas: 'Eleição de síndico, Aprovação de contas',
        preposto: 'João dos Santos',
        atas: { confeccao: '2024-07-21', enviado: '2024-07-22', retorno: '2024-07-25', registrado: '2024-07-28', publicado: '2024-07-29' } // Finalizado
    },
    {
        id: 2,
        dataSolicitacao: '2024-07-10',
        condominio: 'Edifício Central Park',
        dataAssembleia: '2024-08-05',
        pautas: 'Obras na fachada',
        preposto: 'Maria da Silva',
        atas: { confeccao: '2024-08-06', enviado: '', retorno: '', registrado: '', publicado: '' } // Aguardando envio
    }
];

// Dados para a página de Controle de Balancetes
const BALANCETES_DATA = [
    {
        id: 1,
        condominioId: 1, // Residencial Jardins
        competencia: '2024-06', // Mês/Ano de referência
        chegadaDocumentacao: '2024-07-05',
        balanceteFechado: '2024-07-10',
        balancetePronto: '2024-07-12',
        enviado: '2024-07-15',
        comments: [{ user: 'Contador', text: 'Balancete finalizado e entregue à expedição.', timestamp: '2024-07-15T14:00:00Z' }]
    },
    {
        id: 2,
        condominioId: 2, // Edifício Central Park
        competencia: '2024-06',
        chegadaDocumentacao: '2024-07-08',
        balanceteFechado: '2024-07-15',
        balancetePronto: '',
        enviado: '',
        comments: [{ user: 'Contador', text: 'Aguardando finalização da encadernação.', timestamp: '2024-07-15T11:00:00Z' }]
    },
    {
        id: 3,
        condominioId: 1, // Residencial Jardins
        competencia: '2024-07',
        chegadaDocumentacao: '',
        balanceteFechado: '',
        balancetePronto: '',
        enviado: '',
        comments: []
    }
];

const mockDatabase = {
    users: [
        {
            id: 1,
            login: 'Admin',
            name: 'Administrador Master',
            password: 'Va6851451214403030Ag0st0!!',
            role: 'admin',
            sector: 'Administração',
            email: 'admin@transpare.com',
            whatsapp: '71999999999',
            isDeletable: false, // Admin principal não pode ser deletado
            permissions: SECTORS // Admin tem acesso a todos os setores
        },
        {
            id: 2,
            login: 'maria',
            name: 'Maria da Silva',
            password: '123',
            role: 'user',
            sector: 'Financeiro',
            email: 'maria@email.com',
            whatsapp: '71988888888',
            isDeletable: true,
            permissions: {
                'Financeiro': 'edit', // Acesso Total
                'Comercial': 'view'   // Apenas Visualização
            }
        },
        {
            id: 3,
            login: 'joao',
            name: 'João dos Santos',
            password: '456',
            role: 'user',
            sector: 'Atendimento',
            email: '',
            whatsapp: '',
            isDeletable: true,
            permissions: {
                'Atendimento': 'view',
                'Cobrança': 'view',
                'RH': 'edit'
            }
        }
    ],
    condominios: CONDOMINIOS_DATA, // Adiciona os condomínios ao banco de dados principal
    assembleias: ASSEMBLEIAS_DATA, // Adiciona os dados de assembléias
    balancetes: BALANCETES_DATA, // Adiciona os dados de balancetes
    previsoes: [], // Estrutura para as novas previsões orçamentárias
    folhaPagamento: [], // Estrutura para o controle de Folha de Pagamento
    ferias: [
        // Exemplo de como os dados serão armazenados
        // {
        //     id: 1, condominioId: 1, funcionario: 'João da Silva',
        //     inicioGozo: '2024-12-01', fimGozo: '2024-12-30'
        // }
    ], // Estrutura para o controle de Férias
    decimoTerceiro: [], // Estrutura para o controle do 13º
    parcelamentos: [], // Estrutura para o controle de Parcelamentos
    protocolosChegada: [], // Estrutura para os protocolos de chegada da expedição
    systemSettings: SYSTEM_SETTINGS_DATA, // Adiciona as configurações do sistema
    tiposServico: [
        { id: 1, nome: 'Pintor' },
        { id: 2, nome: 'Eletricista' },
        { id: 3, nome: 'Encanador' },
        { id: 4, nome: 'Jardineiro' }
    ],
    prestadores: [
        {
            id: 1,
            nome: 'Carlos Alberto Pinturas',
            tipoServicoIds: [1], // Pintor
            telefone: '7199999-1111',
            email: 'carlos.pintor@email.com',
            emiteNF: true,
            observacoes: 'Trabalha muito bem, mas só tem agenda para o próximo mês.',
            avaliacao: 4,
            comments: []
        },
        {
            id: 2,
            nome: 'J.A. Elétrica e Hidráulica',
            tipoServicoIds: [2, 3], // Eletricista e Encanador
            telefone: '7198888-2222',
            email: 'ja.eletrica@email.com',
            emiteNF: false, observacoes: '', avaliacao: 5, comments: []
        }
    ],
    contasPagar: [], // Estrutura para o novo módulo de Contas a Pagar
    boletos: [
        // Exemplo de como os dados serão armazenados
        // {
        //     id: 1, condominioId: 1, competencia: '2024-10',
        //     dataGeracaoBoleto: '2024-09-15', dataEnvioRemessa: '2024-09-16',
        //     dataImpressao: '2024-09-17', dataEnvioCond: '2024-09-18',
        //     dataCotaExtra: '2024-09-19', dataEnvioEmail: '2024-09-20'
        // }
    ]
};

// --- LÓGICA DE PERSISTÊNCIA DE DADOS (SIMULADA) ---
if (!localStorage.getItem('appDatabase')) {
    localStorage.setItem('appDatabase', JSON.stringify(mockDatabase));
}