import { TestBed } from '@angular/core/testing';
import {
  HttpClientTestingModule,
  HttpTestingController,
} from '@angular/common/http/testing';
import { ContactService } from './contact.service';

describe('ContactService', () => {
  let service: ContactService;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      imports: [HttpClientTestingModule],
      providers: [ContactService],
    });
    service = TestBed.inject(ContactService);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('deve listar contatos com paginação e ler X-Total-Count', () => {
    service.list({ page: 1, limit: 5, order: 'asc' }).subscribe((res) => {
      expect(res.items.length).toBe(2);
      expect(res.total).toBe(2);
    });

    const req = http.expectOne(r => r.url.includes('/contacts'));
    expect(req.request.method).toBe('GET');
    // simulando retorno do json-server com cabeçalho X-Total-Count
    req.flush(
      [{ id: 1, name: 'Ana' }, { id: 2, name: 'Bruno' }],
      { headers: { 'X-Total-Count': '2' } }
    );
  });
});