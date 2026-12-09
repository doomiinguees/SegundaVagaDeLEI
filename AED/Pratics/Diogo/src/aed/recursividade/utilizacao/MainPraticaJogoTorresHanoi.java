package aed.recursividade.utilizacao;

import aed.recursividade.algoritmos.JogoTorresHanoi;

/**
 * @author Actual code:
 * Carlos Urbano<carlos.urbano@ulo.pt>
 * Catarina Reis<catarina.reis@ulo.pt>
 * Marco Ferreira<marco.ferreira@ulo.pt>
 * João Ramos<joao.f.ramos@ulo.pt>
 * Sónia Luz<sonia.luz@ulo.pt>
 * Original code: José Magno<jose.magno@ulo.pt>
 */
public class MainPraticaJogoTorresHanoi {

    public static void main(String[] args) {
        int[] torre1 = {9, 2, 1};
        int[] torre2 = {9, 3};


        int[] ns = {3, 0, 4, 5};
        for (int n : ns) {
            JogoTorresHanoi.apresentar(n);
        }
    }
}
