package aed.analisecomplexidade.algoritmos;

import aed.utils.Par;

import java.awt.geom.Point2D;
import java.util.Arrays;

/**
 * @author Actual code:
 * Carlos Urbano<carlos.urbano@ulo.pt>
 * Catarina Reis<catarina.reis@ulo.pt>
 * Marco Ferreira<marco.ferreira@ulo.pt>
 * João Ramos<joao.f.ramos@ulo.pt>
 * Sónia Luz<sonia.luz@ulo.pt>
 * Original code: José Magno<jose.magno@ulo.pt>
 */
public class PontosMaisProximos {
    public static Par<Point2D, Point2D> executar(Point2D... pontos) {
        // todo Ficha Prática 2 - 2.a)

        int tamanho = pontos.length;
        if (tamanho < 2) {
            throw new IllegalArgumentException("deve ter, pelo menos, 2 pontos");
        }
        if (tamanho == 2) {
            return new Par<>(pontos[0], pontos[1]);
        }

        double distanciaMinima = Double.MAX_VALUE;
        int indice1 = -1;
        int indice2 = -1;
        double distancia;

        for (int i = 0; i < tamanho - 1; i++) {
            for (int j = i + 1; j < tamanho; j++) {
                distancia = pontos[i].distanceSq(pontos[j]);
                if (distancia < distanciaMinima) {
                    distanciaMinima = distancia;
                    indice1 = i;
                    indice2 = j;
                }
            }
        }
        return new Par<>(pontos[indice1], pontos[indice2]);
    }

    public static void apresentar(Point2D... pontos) {
        // todo Ficha Prática 2 - 2.b)
        try {
            Par<Point2D, Point2D> resultado = executar(pontos);
            System.out.println("=================================================");
            System.out.println("O par de pontos mais próximos da sequência abaixo");
            System.out.println(Arrays.toString(pontos));
            System.out.println("é " + resultado);
        } catch (IllegalArgumentException ex) {
            System.out.println(ex.getMessage());
        }
    }
}
