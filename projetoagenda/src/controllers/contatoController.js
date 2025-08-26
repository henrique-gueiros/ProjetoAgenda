const Contato = require('../models/ContatoModel');

exports.index = (req, res) => {
    res.render('contato', { contato: {} });
}

exports.register = async (req, res) => {

    try {
        const contato = new Contato(req.body);
        await contato.register();

        if (contato.errors.length > 0) {
            req.flash('errors', contato.errors);
            req.session.save(() => {
                return res.redirect('/contato/index');
            })
            return;
        }

        req.flash('success', 'Seu contato foi registrado com sucesso!');
        req.session.save(() => {
            return res.redirect(`/contato/index/${contato.contato._id}`);
        })

    } catch (e) {
        console.log(e);
        res.render('includes/404')
    }

}

exports.editIndex = async (req, res) => {
    if (!req.params.id) return res.render('includes/404');

    const contato = await Contato.buscarPorId(req.params.id);
    if (!contato) return res.render('includes/404');

    res.render('contato', { contato: contato });
}

exports.edit = async (req, res) => {

    try {
        if (!req.params.id) return res.render('includes/404'); //caso os url params não sejam enviados
        const contato = new Contato(req.body);
        await contato.edit(req.params.id);

        if (contato.errors.length > 0) { //faz a mesma validação pq não posso mandar um dado novo para editar sem algum campo ou sem seguir as regras de validação impostas
            req.flash('errors', contato.errors);
            req.session.save(() => {
                return res.redirect('/contato/index');
            })
            return;
        }

        req.flash('success', 'Seu contato foi editado com sucesso!');
        req.session.save(() => {
            return res.redirect(`/contato/index/${contato.contato._id}`);
        })
    } catch (e) {
        console.log(e);
        res.render('includes/404');
    }

}

exports.delete = async (req, res) => {
    if (!req.params.id) return res.render('includes/404');

    const contato = await Contato.delete(req.params.id);
    if (!contato) return res.render('includes/404'); //é importante retornar o contato lá no Model pq se não essa verificação falha

    req.flash('success', 'Seu contato foi deletado.');
    req.session.save(() => res.redirect('/'));
    return;
}