exports.middlewareGlobal = (req, res, next) =>{
    res.locals.errors = req.flash('errors');
    res.locals.success = req.flash('success');
    res.locals.user = req.session.user;
    next();
};

exports.outroMiddleware = (req, res, next) => {
    console.log('\n sou o outro middleware!\n');
    next();
};

exports.checkCsrfError = (err, req, res, next) => {
    if (err && err.code === 'EBADCSRFTOKEN'){
        return res.render('includes/404');
    }
};

exports.csrfMiddleware = (req, res, next) => {
    res.locals.csrfToken = req.csrfToken();
    next();
};

exports.loginRequired = (req, res, next) => {
    if (!req.session.user){
        req.flash('errors', 'Você precisa fazer login para acessar essa página.');
        req.session.save(() => {
            return res.redirect('/');
        })
        return;
    }
    next();
}