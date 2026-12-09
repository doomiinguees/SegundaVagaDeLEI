package aed.modelo.contactos;

import aed.colecoes.iteraveis.IteradorIteravel;
import aed.colecoes.iteraveis.IteradorIteravelDuplo;
import aed.colecoes.iteraveis.lineares.naoordenadas.estruturas.ListaNaoOrdenada;
import aed.colecoes.iteraveis.lineares.ordenadas.estruturas.ListaOrdenadaOrdemDistinta;
import aed.modelo.comparadores.ComparacaoGestoresContactosDataNascimentoHash;

public enum GestorContactos {
    INSTANCIA;

    public static final IteradorIteravelDuplo<Contacto> ITERADOR_DUPLO_CONTACTOS_VAZIO = new ListaNaoOrdenada<Contacto>().iterador();
    private ListaOrdenadaOrdemDistinta<GestorContactosDataNascimento> contactosPorDataNascimento;


    GestorContactos() {
        contactosPorDataNascimento =
                new ListaOrdenadaOrdemDistinta<>(ComparacaoGestoresContactosDataNascimentoHash.CRITERIO);
    }

    public void inserir(Contacto contacto) {
        //consultar o GCDN que lida com a data do contacto a inserir
        GestorContactosDataNascimento gestorContactosDataNascimentoNovo = new GestorContactosDataNascimento(contacto.getDataNascimento());
        GestorContactosDataNascimento gestorContactosDataNascimento =
                contactosPorDataNascimento.consultarDistinto(
                        gestorContactosDataNascimentoNovo);
        //se nao existir
        if(gestorContactosDataNascimento == null){
            //criar um novo gcdn
            gestorContactosDataNascimento = gestorContactosDataNascimentoNovo;
            //inseri-lo na lista de gcdn
            contactosPorDataNascimento.inserir(gestorContactosDataNascimentoNovo);
        }

        //inserir o contacto no GCDN
        gestorContactosDataNascimento.inserir(contacto);
    }

    public Contacto remover(Contacto contacto) {
        //consultar o gcdn que lida com a data do contacto a remover
        GestorContactosDataNascimento gestorContactosDataNascimento = contactosPorDataNascimento.consultarDistinto(
                new GestorContactosDataNascimento(
                        contacto.getDataNascimento()));
        //se não existir devolver null
        if(gestorContactosDataNascimento == null){
            return null;
        }
        //remover o contacto do gcdn (devolve o contacto removido)
        Contacto contactoRemovido = gestorContactosDataNascimento.remover(contacto);
        //se ficou vazio
        if(gestorContactosDataNascimento.isVazio()){
            //remover o gcdn da lista de gcdn
            contactosPorDataNascimento.remover(gestorContactosDataNascimento);
        }
        //devolver o contacto removido

        return null;
    }

    public IteradorIteravelDuplo<Contacto> remover(Data dataNascimento) {
        GestorContactosDataNascimento gestorContactosDataNascimento =
                contactosPorDataNascimento.remover(
                        new GestorContactosDataNascimento(dataNascimento));

        return gestorContactosDataNascimento != null ?
                gestorContactosDataNascimento.getContactos() :
                ITERADOR_DUPLO_CONTACTOS_VAZIO;
    }

    public IteradorIteravelDuplo<Contacto> consultar(Data dataNascimento) {
        //consultar o gcdn que lida com essa data
        GestorContactosDataNascimento gestorContactosDataNascimento =
                contactosPorDataNascimento.consultarDistinto(new GestorContactosDataNascimento(dataNascimento));
        //se existir, devolve o iterador da sua lista

        //se não existir, devolve um iterador vazio

        return gestorContactosDataNascimento != null ?
                gestorContactosDataNascimento.getContactos() :
                ITERADOR_DUPLO_CONTACTOS_VAZIO;
    }

    public IteradorIteravelDuplo<Contacto> consultar(Data dataNascimentoInicio, Data dataNascimentoFim) {


        return new Iterador(dataNascimentoInicio,dataNascimentoFim);
    }

    public Contacto consultar(long numeroTelefone) {
        // todo Apenas na Ficha Prática 6
        return null;
    }


    public Contacto remover(long numeroTelefone) {
        // todo Apenas na Ficha Prática 6
        return null;
    }

    public IteradorIteravelDuplo<Contacto> consultar(Data dataNascimento, String morada) {
        // todo Apenas na Ficha Prática 6
        return null;
    }

    public IteradorIteravel<String> consultarMoradas(Data dataNascimento) {
        // todo Apenas na Ficha Prática 6
        return null;
    }

    private class Iterador implements IteradorIteravelDuplo<Contacto> {
        private IteradorIteravelDuplo<GestorContactosDataNascimento> iteradorGestores;
        private IteradorIteravelDuplo<Contacto> iteradorContactos;

        public Iterador(Data dataNascimentoInicio, Data dataNascimentoFim) {
            iteradorGestores = contactosPorDataNascimento.consultar(
                    new GestorContactosDataNascimento(dataNascimentoInicio),
                    new GestorContactosDataNascimento(dataNascimentoFim));
            iteradorContactos = ITERADOR_DUPLO_CONTACTOS_VAZIO;
        }

        @Override
        public boolean podeRecuar() {
            return iteradorContactos.podeRecuar() || iteradorGestores.podeRecuar();

        }

        @Override
        public Contacto recuar() {
            //se o iteradorContactos puder recuar
                //recua e devolve o contacto
            //senão
                //faz recuar o iteradorGestores e faz o  iteradorContactos
                //apontar para o último contacto (recua e devolve o contacto)
                // do iteradorContactos do gestor para onde recuou
            if(!iteradorContactos.podeRecuar()){
            iteradorContactos = iteradorGestores.recuar().getContactos();
            }
            return iteradorContactos.recuar();
        }

        @Override
        public void reiniciar() {
            iteradorGestores.reiniciar();
            iteradorContactos = ITERADOR_DUPLO_CONTACTOS_VAZIO;
        }

        @Override
        public Contacto corrente() {
            return iteradorContactos.corrente();
        }

        @Override
        public boolean podeAvancar() {
            return iteradorContactos.podeAvancar() || iteradorGestores.podeAvancar();
        }

        @Override
        public Contacto avancar() {
            if(!iteradorContactos.podeAvancar()){
                iteradorContactos = iteradorGestores.avancar().getContactos();
            }
            return iteradorContactos.avancar();
        }
    }
}
