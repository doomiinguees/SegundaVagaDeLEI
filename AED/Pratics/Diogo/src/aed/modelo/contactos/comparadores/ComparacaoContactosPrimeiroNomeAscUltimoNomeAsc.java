package aed.modelo.contactos.comparadores;

import aed.Comparacao;
import aed.modelo.contactos.Contacto;

public enum ComparacaoContactosPrimeiroNomeAscUltimoNomeAsc implements Comparacao<Contacto> {
    CRITERIO
    ;


    @Override
    public int comparar(Contacto o1, Contacto o2) {
        int cp = o1.getPrimeiroNome().compareTo(o2.getPrimeiroNome());
        return cp != 0 ? cp : o1.getUltimoNome().compareTo(o2.getUltimoNome() );
    }
}
