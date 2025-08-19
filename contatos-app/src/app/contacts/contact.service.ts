import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { catchError, map, throwError } from 'rxjs';
import { Contact } from './contact.model';

export interface ListParams {
  page: number;
  limit: number;
  q?: string;
  sort?: 'name' | 'email';
  order: 'asc' | 'desc';
}

export interface ListResponse {
  items: Contact[];
  total: number;
}

@Injectable({ providedIn: 'root' })
export class ContactService {
  private readonly base = 'http://localhost:3001/contacts';

  constructor(private http: HttpClient) {}

  /** Mantém o id como veio (string ou number). Se for string, dá um trim. */
  private normalize = (c: Contact): Contact => {
    const raw: any = (c as any)?.id;
    const id = typeof raw === 'string' ? raw.trim() : raw;
    return { ...c, id } as Contact;
  };

  /**
   * Lista com paginação/ordenação. Quando há busca (q),
   * filtra/ordena/pagina no cliente (sem acento).
   */
  list({ page, limit, q, sort, order }: ListParams) {
    // SEM BUSCA -> usa paginação/ordenação do servidor
    if (!q || !q.trim()) {
      let params = new HttpParams()
        .set('_page', String(page))
        .set('_limit', String(limit))
        .set('_order', order);
      if (sort) params = params.set('_sort', sort);

      return this.http.get<Contact[]>(this.base, { params, observe: 'response' }).pipe(
        map((res) => {
          const items: Contact[] = (res.body ?? []).map(this.normalize);
          const totalHeader = res.headers.get('X-Total-Count');
          const total = totalHeader ? Number(totalHeader) : items.length;
          return { items, total };
        }),
        catchError((err) =>
          throwError(() => new Error(err?.message || 'Erro ao listar contatos'))
        )
      );
    }

    // COM BUSCA -> filtra/ordena/pagina no cliente
    const norm = (s: unknown) =>
      String(s ?? '')
        .toLowerCase()
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '');

    const qq = norm(q);

    return this.http.get<Contact[]>(this.base).pipe(
      map((all) => {
        let filtered = (all ?? [])
          .map(this.normalize) // mantém id string/number
          .filter((c) =>
            [c.name, c.email, c.phone, c.company].some((v) => norm(v).includes(qq))
          );

        if (sort) {
          filtered = filtered.sort((a: any, b: any) => {
            const av = norm(a[sort] ?? '');
            const bv = norm(b[sort] ?? '');
            if (av < bv) return order === 'asc' ? -1 : 1;
            if (av > bv) return order === 'asc' ? 1 : -1;
            return 0;
          });
        }

        const total = filtered.length;
        const start = (page - 1) * limit;
        const end = start + limit;
        const items = filtered.slice(start, end);

        return { items, total };
      }),
      catchError((err) =>
        throwError(() => new Error(err?.message || 'Erro ao listar contatos'))
      )
    );
  }

  /** Obtém um contato por id (aceita número ou string) */
  get(id: number | string) {
    return this.http.get<Contact>(`${this.base}/${id}`).pipe(
      map(this.normalize),
      catchError((err) =>
        throwError(() => new Error(err?.message || 'Erro ao carregar contato'))
      )
    );
  }

  /** Cria um novo contato */
  create(payload: Contact) {
    return this.http.post<Contact>(this.base, payload).pipe(
      map(this.normalize),
      catchError((err) =>
        throwError(() => new Error(err?.message || 'Erro ao criar contato'))
      )
    );
  }

  /** Atualiza um contato existente (aceita número ou string) */
  update(id: number | string, payload: Contact) {
    return this.http.put<Contact>(`${this.base}/${id}`, payload).pipe(
      map(this.normalize),
      catchError((err) =>
        throwError(() => new Error(err?.message || 'Erro ao atualizar contato'))
      )
    );
  }

  /** Remove um contato (aceita número ou string) */
  remove(id: number | string) {
    return this.http.delete<void>(`${this.base}/${id}`).pipe(
      catchError((err) =>
        throwError(() => new Error(err?.message || 'Erro ao excluir contato'))
      )
    );
  }
}
