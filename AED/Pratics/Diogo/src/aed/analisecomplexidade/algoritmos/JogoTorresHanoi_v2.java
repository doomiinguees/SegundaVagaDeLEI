package aed.analisecomplexidade.algoritmos;

/**
 * @author Actual code:
 * Carlos Urbano<carlos.urbano@ulo.pt>
 * Catarina Reis<catarina.reis@ulo.pt>
 * Marco Ferreira<marco.ferreira@ulo.pt>
 * João Ramos<joao.f.ramos@ulo.pt>
 * Sónia Luz<sonia.luz@ulo.pt>
 * Original code: José Magno<jose.magno@ulo.pt>
 */
public class JogoTorresHanoi_v2 {

    public static void executar(int numeroDiscos) {
        //todo Ficha Prática 1 - 2.a)
        if (numeroDiscos < 1) {
            throw new IllegalArgumentException("hanoi(" + numeroDiscos +
                    ") = número inválido. Deve ser > 0");
        }
        Torre torreA = new Torre(numeroDiscos, 'A');
        Torre torreB = new Torre(numeroDiscos, 'B');
        Torre torreC = new Torre(numeroDiscos, 'C');
        torreA.preencher();
        executarRecursivo(numeroDiscos, torreA, torreB, torreC);
    }

    private static void executarRecursivo(int numeroDiscos, Torre origem, Torre auxiliar, Torre destino) {
        if (numeroDiscos == 1) {
            System.out.println(origem + " => " + destino);
            origem.moverDisco(destino);
            return;
        }
        executarRecursivo(numeroDiscos - 1, origem, destino, auxiliar);
        System.out.println(origem + " => " + destino);
        origem.moverDisco(destino);
        executarRecursivo(numeroDiscos - 1, auxiliar, origem, destino);
    }

    public static void apresentar(int numeroDiscos) {
        //todo Ficha Prática 1 - 2.b)
        try {
            System.out.println("Jogos torres de Hanói com " + numeroDiscos + " discos");
            System.out.println("===================================");
            executar(numeroDiscos);
        } catch (IllegalArgumentException ex) {
            System.out.println(ex.getMessage());
        }
    }
}
