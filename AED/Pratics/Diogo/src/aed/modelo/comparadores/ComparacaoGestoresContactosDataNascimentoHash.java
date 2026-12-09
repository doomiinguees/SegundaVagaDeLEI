package aed.modelo.comparadores;

import aed.Comparacao;
import aed.modelo.contactos.GestorContactosDataNascimento;

public enum ComparacaoGestoresContactosDataNascimentoHash implements Comparacao<GestorContactosDataNascimento> {
    CRITERIO;

    @Override
    public int comparar(GestorContactosDataNascimento o1, GestorContactosDataNascimento o2) {
        return o1.compareTo(o2);
    }
}
