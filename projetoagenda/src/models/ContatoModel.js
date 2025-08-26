const mongoose = require('mongoose');
const validator = require('validator');

const ContatoSchema = new mongoose.Schema({
    nome: { type: String, required: true },
    sobrenome: {type: String, required: false, default: '' },
    email: {type: String, required: false, default: '' },
    telefone: {type: String, required: false, default: ''},
    criadoEm: {type: Date, default: Date.now },
});

const ContatoModel = mongoose.model('ContatoModel', ContatoSchema);

function Contato(body) {
    this.body = body;
    this.errors = [];
    this.contato = null;
}

//métodos estáticos
Contato.buscarPorId = async function(id){
    if (typeof id !== 'string') return;
    const contato = ContatoModel.findById(id);
    return contato;
}

Contato.buscarContatos = async function(){
    const contatos = await ContatoModel.find() //posso passar um objeto para filtrar (ex.: {nome: 'Henrique'})
        .sort({ criadoEm: -1 }); //para colocar em ordem decrescente
    return contatos;
}

Contato.delete = async function(id){
    if (typeof id !== 'string') return;
    const contato = await ContatoModel.findOneAndDelete({_id: id}); //essa função requer objeto de filtro
    return contato;
}


//métodos das instâncias (proto)
Contato.prototype.register = async function () {
    this.valida();

    if(this.errors.length > 0) return;

    this.contato = await ContatoModel.create(this.body);
}


Contato.prototype.valida = function() {
    this.cleanUp();

    //Validação
    //nome precisa ser preenchido
    if(!this.body.nome) this.errors.push('O campo "nome" precisa ser preenchido');

    //O email precisa ser valido (curto circuito, caso email não seja enviado, não valida)
    if (this.body.email && !validator.isEmail(this.body.email)) this.errors.push('E-mail inválido');

    //pelo menos email ou telefone precisa ser cadastrado
    if (!this.body.email && !this.body.telefone) this.errors.push('E-mail ou telefone precisam ser cadastrados.')



}

Contato.prototype.cleanUp = function() { //vai percorrer todas as chaves do body e garantir que são strings
    for (let key in this.body) {
        if (typeof this.body[key] !== 'string') {
            this.body[key] = '';
        }
    }

    this.body = { //garantindo que meu objeto só vai ter os campos que eu quero
        nome: this.body.nome,
        sobrenome: this.body.sobrenome,
        email: this.body.email,
        telefone: this.body.telefone
    };
}

Contato.prototype.edit = async function(id) {
    if (typeof id !== 'string') return;
    this.valida(); //faz a mesma validação pq não posso mandar um dado novo para editar sem algum campo ou sem seguir as regras de validação impostas
    if (this.errors.length > 0) return;

    this.contato = await ContatoModel.findByIdAndUpdate(id, this.body, {new: true}); //new true pq se não ele retorna o contato antigo pra variavel 

    
}

module.exports = Contato;