const Login = require('../models/LoginModel');

exports.index = (req, res) => {
    if (req.session.user) return res.render('login-logado'); //req.session.user é quem sempre verifica se o user tá logado
    return res.render('login');
}

exports.register = async (req, res) => {

    try {
        const login = new Login(req.body);
        await login.register(); //preciso do await, porque funções async sempre retornam promises

        if (login.errors.length > 0) {
            req.flash('errors', login.errors); //automaticamente armazena na session
            req.session.save(function () {
                return res.redirect('/login/index');
            });
            return;
        }

        req.flash('success', 'Seu usuário foi criado com sucesso!'); //automaticamente armazena na session
        req.session.save(function () {
            return res.redirect('/login/index');
        });

    } catch (e) {
        console.log(e);
        res.render('includes/404')
    }

}

exports.login = async (req, res) => {

    try {
        const login = new Login(req.body);
        await login.login(); //preciso do await, porque funções async sempre retornam promises

        if (login.errors.length > 0) {
            req.flash('errors', login.errors); //automaticamente armazena na session
            req.session.save(function () {
                return res.redirect('/login/index');
            });
            return; //se existir qualquer erro, o código vai acabar aqui e o user nunca vai fazer o login
        }

        req.flash('success', 'Você fez login com sucesso!'); //automaticamente armazena na session
        req.session.user = login.user;
        req.session.save(function () {
            return res.redirect('/login/index');
        });

    } catch (e) {
        console.log(e);
        res.render('includes/404')
    }

}

exports.logout = (req, res) => {
    req.session.destroy();
    return res.redirect('/login/index');
}