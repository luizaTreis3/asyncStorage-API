const express = require('express'); 
const cors = require('cors'); 
const bcrypt = require('bcrypt'); 
const multer = require('multer');
const path = require('path');
const conexao = require('./dbconfig'); 

const app = express();

const storage = multer.diskStorage({
    destination: (req, file, cb) => cb(null, 'uploads/'),

    filename: (req, file, cb) => 
        cb(null, Date.now() + path.extname(file.originalname))
});

const upload = multer({ storage });

app.use(cors());
app.use(express.json());
app.use(express.static('public'));
app.use('/uploads', express.static('uploads'));


app.post('/usuarios', async (req, res) => {
    const {nome, email, senha} = req.body;

    const sql = `INSERT INTO usuarios 
    (nome, email, senha) VALUES (?, ?, ?)`;

    const senhaCriptografada = await bcrypt.hash(senha, 10);

    conexao.query(
        sql,
        [nome, email, senhaCriptografada],
        (erro, resultado) => {
            if (erro) {
                console.log(erro)
                return res.status(500).json({
                    mensagem: 'Erro ao cadastrar usuário',
                });
            }
            res.json({
                mensagem: 'Usuário cadastrado com sucesso',
            });
        }
    )
});


app.get('/usuarios', (req, res) => {
    const sql = "SELECT * FROM usuarios";

    conexao.query(sql, (erro, resultado) => {
        if (erro) {
            console.log(erro)
            return res.status(500).json({
                mensagem: 'Erro ao buscar usuários',
            });
        }
        res.json(resultado);
    })
});


app.post('/login', (req, res) => {
    const {email, senha} = req.body;

    const query = `SELECT * FROM usuarios WHERE email = ?`;
    
    conexao.query(query, [email], async (erro, resultado) => {
        if (erro) {
            console.log(erro);
            return res.status(500).json({
                mensagem: 'Erro ao buscar usuário',
            });
        }

        const usuario = resultado[0];

        if (!usuario) {
            return res.status(401).json({
                sucesso: false,
                mensagem: 'Email ou senha inválidos',
            });
        }

        const senhaCorreta = await bcrypt.compare(senha, usuario.senha);

        if(senhaCorreta){
            return res.json({
                sucesso: true,
                mensagem: 'Login bem-sucedido',
                data: {
                    id: usuario.id,
                    nome: usuario.nome,
                    email: usuario.email,
                }
            });
        }

        return res.status(401).json({
            sucesso: false,
            mensagem: 'Email ou senha inválidos',
        });
    });
});

app.post('/upload', upload.single('arquivo'), (req, res) => {

    if (!req.file) {
        return res.status(400).json({
            mensagem: 'Nenhum arquivo enviado.'
        });
    }

    const { originalname, filename } = req.file;

    const sql = `
        INSERT INTO imagens (nome_original, nome_arquivo)
        VALUES (?, ?)
    `;

    conexao.query(
        sql,
        [originalname, filename],
        (erro, resultado) => {

            if (erro) {
                console.log(erro);

                return res.status(500).json({
                    mensagem: 'Erro ao salvar informações do arquivo.'
                });
            }

            res.json({
                mensagem: 'Upload realizado com sucesso!',
                arquivo: {
                    nome_original: originalname,
                    nome_arquivo: filename
                }
            });
        }
    );
});

app.get('/imagens', (req, res) => {
    const sql = 'SELECT * FROM imagens ORDER BY id DESC';

    conexao.query(sql, (erro, resultados) => {
        if (erro) {
            console.log('Erro ao buscar imagens:', erro);

            return res.status(500).json({
                erro: 'Erro ao buscar imagens'
            });
        }

        res.json(resultados);
    });
});

app.listen(3000, () => {
    console.log('Servidor rodando na porta 3000');
});