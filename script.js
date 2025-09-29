document.addEventListener('DOMContentLoaded', () => {
    const loginForm = document.getElementById('loginForm');

    loginForm.addEventListener('submit', (event) => {
        event.preventDefault();

        const loginInput = document.getElementById('login').value;
        const password = document.getElementById('password').value;

        // --- LÓGICA DE AUTENTICAÇÃO REAL COM FIREBASE ---
        // Usamos o serviço de autenticação inicializado no auth.js
        const auth = firebase.auth();
        const firestore = firebase.firestore();

        // Passo 1: Buscar o usuário no Firestore pelo campo 'login' para encontrar o e-mail.
        firestore.collection('users').where('login', '==', loginInput).get()
            .then(querySnapshot => {
                if (querySnapshot.empty) {
                    // Se não encontrar, lança um erro.
                    throw new Error('Usuário não encontrado.');
                }
                // Pega o e-mail do primeiro usuário encontrado.
                const userDoc = querySnapshot.docs[0].data();
                const userEmail = userDoc.email;

                // Passo 2: Usar o e-mail encontrado para fazer o login no Firebase Auth.
                return auth.signInWithEmailAndPassword(userEmail, password);
            })
            .then(userCredential => {
                // Passo 3: Login bem-sucedido! Buscar o perfil completo para salvar na sessão.
                const firebaseUser = userCredential.user;
                return firestore.collection('users').doc(firebaseUser.uid).get();
            })
            .then(docSnapshot => {
                if (!docSnapshot.exists) {
                    throw new Error('Perfil de usuário não encontrado no banco de dados.');
                }
                const userProfile = docSnapshot.data();
                localStorage.setItem('loggedInUser', JSON.stringify(userProfile));

                // Passo 4: Redirecionar para a página correta.
                if (userProfile.role === 'admin') {
                    window.location.href = 'admin.html';
                } else {
                    window.location.href = 'setores.html';
                }
            })
            .catch((error) => {
                // Erro no login
                console.error("Erro de autenticação:", error);
                alert(`Erro: ${error.message.replace('Firebase: ', '')}`);
            });
    });
});