require('dotenv').config();

const express = require('express');
const app = express();
const mongoose = require('mongoose');
const connectionString = process.env.CONNECTION_STRING;
mongoose.connect(connectionString)
    .then(() => {
        app.emit('pronto');
    })
    .catch((e) => console.log(e));

const session = require('express-session');
const MongoStore = require('connect-mongo');
const flash = require('connect-flash');

const routes = require('./routes');
const path = require('path');
const helmet = require('helmet');
const csrf = require('csurf');
const { middlewareGlobal, outroMiddleware, checkCsrfError, csrfMiddleware } = require('./src/middlewares/middleware')

app.use(helmet());

app.use(express.urlencoded({ extended: true }));
app.use(express.json()); //esse middleware serve para o express entender requisições com corpo em json 
app.use(express.static(path.resolve(__dirname, 'public'))); //“Se alguém pedir /alguma-coisa, procura o arquivo correspondente dentro da pasta public/.”

const sessionOptions = session({
    secret: 'EsseéoSecretSecretoDeHenriqueeeee',
    store: new MongoStore({
        mongoUrl: connectionString, // conexão direta com o MongoDB
        collectionName: 'sessions'
    }),
    resave: false,
    saveUninitialized: false,
    cookie: {
        maxAge: 1000 * 60 * 60 * 24 * 7,
        httpOnly: true
    }
});

app.use(sessionOptions);
app.use(flash());

app.set("views", path.resolve(__dirname, "src", "views"));
app.set('view engine', 'ejs');


app.use(csrf()); //Esse middleware pega o objeto req e anexa a função csrfToken() nele => gera um token único por sessão/requisição que você injeta no seu formulário
//nossos prórpios middlewares
app.use(middlewareGlobal);
app.use(checkCsrfError);
app.use(csrfMiddleware);
app.use(routes);


app.on('pronto', () => { //listener que fica esperando alguem emitir o sinal "pronto"
    console.log('o BD está pronto!')
    app.listen(3000, () => {
        console.log('acessar: http://localhost:3000')
    }); //cuidado com a porta! ela só executa 1 processo por vez
})

