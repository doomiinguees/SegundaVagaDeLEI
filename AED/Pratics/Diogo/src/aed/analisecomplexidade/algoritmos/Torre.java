package aed.analisecomplexidade.algoritmos;

import java.util.NoSuchElementException;

public class Torre {
    //atributos
    private int[] baseEDiscos;
    private int indiceTopo;
    private char nome;

    //construtor para criar torre vazia (apenas com base)
    public Torre(int numeroDiscos, char nome) {
        baseEDiscos = new int[numeroDiscos + 1]; //definição do tamanho do array
        baseEDiscos[0] = numeroDiscos * 3; //base
        indiceTopo = 0;
        this.nome = nome;
    }

    //métodos
    public void preencher() {
        int tamanho = baseEDiscos.length;
        for (int i = 1; i < tamanho; i++) {
            baseEDiscos[i] = tamanho - i;
        }
        indiceTopo = tamanho - 1;
    }

    public void moverDisco(Torre destino) {
        //torre this está vazia
        if (this.indiceTopo == 0) {
            throw new NoSuchElementException("torre de origem vazia");
        }
        //torre destino está cheia
        if (destino.indiceTopo == destino.baseEDiscos.length - 1) {
            throw new ArrayIndexOutOfBoundsException("torre de destino cheia");
        }
        //torre this e destino são a mesma
        if (this == destino) {
            throw new IllegalArgumentException("torre de origem igual à de destino");
        }
        //disco maior sobre disco menor
        if (this.baseEDiscos[this.indiceTopo] >= destino.baseEDiscos[destino.indiceTopo]) {
            throw new IllegalArgumentException("disco maior sobre disco menor");
        }

        //retirar o disco do topo da torre *this*
        //colocá-lo no topo + 1 da torre *destino*
        destino.baseEDiscos[++destino.indiceTopo] = this.baseEDiscos[this.indiceTopo];
        this.baseEDiscos[this.indiceTopo--] = 0;
    }

    @Override
    public String toString() {
        return String.valueOf(nome);
    }
}
