const mongoose = require('mongoose');
const validator = require('validator');
const bcryptjs = require('bcryptjs');

const LoginSchema = new mongoose.Schema({
    email: { type: String, required: true },
    password: { type: String, required: true }
});

const LoginModel = mongoose.model('LoginModel', LoginSchema); //se eu colocasse ',' alguma coisa, esse seria o nome da collection

class Login {
    constructor(body) {
        this.body = body;
        this.errors = [];
        this.user = null;
    }

    async login(){
        this.valida();
        if(this.errors.length > 0) return;
        this.user = await LoginModel.findOne({ email: this.body.email });

        if (!this.user) {
            this.errors.push('Usuário não existe.');
            return;
        }

        if (!bcryptjs.compareSync(this.body.password, this.user.password)){
            this.errors.push('Senha inválida.');
            this.user = null;
            return;
        }

    }

    async register() {
        this.valida();
        if (this.errors.length > 0) return;

        await this.userExists();

        if (this.errors.length > 0) return; //chamo de novo pq no primeiro ele apenas verifica se há erro nos inputs do formulário

        const salt = bcryptjs.genSaltSync();
        this.body.password = bcryptjs.hashSync(this.body.password, salt);

        this.user = await LoginModel.create(this.body);
    }

    async userExists() {
        const user = await LoginModel.findOne({ email: this.body.email });
        if (user) this.errors.push('Esse usuário já existe!');
    }

    valida() {
        this.cleanUp();

        //Validação
        //O email precisa ser valido 
        if (!validator.isEmail(this.body.email)) this.errors.push('E-mail inválido');

        //a senha precisa ter entre 3 e 50
        if (this.body.password.length < 3 || this.body.password.length > 50) this.errors.push('Senha inválida');
    }

    cleanUp() { //vai percorrer todas as chaves do body e garantir que são strings
        for (let key in this.body) {
            if (typeof this.body[key] !== 'string') {
                this.body[key] = '';
            }
        }

        this.body = { //garantindo que meu objeto só vai ter os campos que eu quero
            email: this.body.email,
            password: this.body.password
        };
    }
}

module.exports = Login;