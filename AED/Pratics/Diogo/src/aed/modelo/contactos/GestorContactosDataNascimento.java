package aed.modelo.contactos;

import aed.colecoes.iteraveis.IteradorIteravelDuplo;
import aed.colecoes.iteraveis.lineares.ordenadas.estruturas.ListaOrdenada;
import aed.modelo.contactos.comparadores.ComparacaoContactosPrimeiroNomeAscUltimoNomeAsc;

import java.io.Serializable;
import java.util.Objects;

public class GestorContactosDataNascimento implements Serializable {
	private static final long serialVersionUID = 1L;

	private Data dataNascimento;
	private ListaOrdenada<Contacto> contactos;

	public GestorContactosDataNascimento(Data dataNascimento) {
		this.dataNascimento = dataNascimento;
		this.contactos = new ListaOrdenada<>(ComparacaoContactosPrimeiroNomeAscUltimoNomeAsc.CRITERIO);
	}

	@Override
	public boolean equals(Object o) {
		if (this == o) return true;
		if (o == null || getClass() != o.getClass()) return false;
		GestorContactosDataNascimento obj = (GestorContactosDataNascimento) o;
		return Objects.equals(dataNascimento, obj.dataNascimento);
	}

	@Override
	public int hashCode () {
		return Objects.hash(dataNascimento);
	}

	@Override
	public String toString() {
		return " (" + dataNascimento + ", " + contactos + ")";
	}

	public int compareTo(GestorContactosDataNascimento outro) {
		return dataNascimento.compareTo(outro.dataNascimento);
	}

	public IteradorIteravelDuplo<Contacto> getContactos() {
		return contactos.iterador();
	}

	public void inserir(Contacto contacto) {
		contactos.inserir(contacto);
	}

	public Contacto remover(Contacto contacto) {
		return contactos.remover(contacto);
	}

	public boolean isVazio() {
		return contactos.isVazia();
	}
}