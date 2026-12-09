package aed.ordenacao.algoritmos;

import aed.Comparacao;

/**
 * @author Actual code:
 * Carlos Urbano<carlos.urbano@ulo.pt>
 * Catarina Reis<catarina.reis@ulo.pt>
 * Marco Ferreira<marco.ferreira@ulo.pt>
 * João Ramos<joao.f.ramos@ulo.pt>
 * Sónia Luz<sonia.luz@ulo.pt>
 * Original code: José Magno<jose.magno@ulo.pt>
 */
public class InsertionSort<T> extends AlgoritmoOrdenacao<T> {

    public InsertionSort(Comparacao<T> criterio) {
        super(criterio);
    }

    public void ordenar(T... elementos) {
        // todo Ficha Prática 3 - 1.a)
        for (int i = 1; i < elementos.length; i++) {
            T aux = elementos[i];
            int j = i - 1;
            while (j >= 0 && criterio.comparar(aux, elementos[j]) < 0) {
                elementos[j + 1] = elementos[j--];
            }
            elementos[j + 1] = aux;
        }
    }
}
