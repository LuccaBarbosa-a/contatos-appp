import { TestBed, ComponentFixture } from '@angular/core/testing';
import { of } from 'rxjs';
import { NoopAnimationsModule } from '@angular/platform-browser/animations';
import { RouterTestingModule } from '@angular/router/testing';
import { MatSnackBar } from '@angular/material/snack-bar';
import { ActivatedRoute, convertToParamMap } from '@angular/router';
import { Component } from '@angular/core';

import { ContactFormComponent } from './contact-form.component';
import { ContactService } from './contact.service';
import { Contact } from './contact.model';

@Component({ template: '' })
class DummyContactsPage {}

describe('ContactFormComponent', () => {
  let fixture: ComponentFixture<ContactFormComponent>;
  let comp: ContactFormComponent;
  let apiSpy: jasmine.SpyObj<ContactService>;

  // Rota "stub" (começa sem id)
  const routeStub: Partial<ActivatedRoute> = {
    snapshot: { paramMap: convertToParamMap({}) } as any,
  };

  // helper para (re)montar o componente, podendo simular id na rota
  function mount(params?: Record<string, string>) {
    (routeStub.snapshot as any).paramMap = convertToParamMap(params ?? {});
    if (fixture) fixture.destroy();
    fixture = TestBed.createComponent(ContactFormComponent);
    comp = fixture.componentInstance;
    fixture.detectChanges();
  }

  beforeEach(async () => {
    apiSpy = jasmine.createSpyObj<ContactService>('ContactService', [
      'create', 'update', 'get', 'list', 'remove'
    ]);

    // mocks usados pelo componente
    apiSpy.create.and.callFake((payload: Contact) => of({ ...payload, id: 123 }));
    apiSpy.update.and.callFake((id: number, payload: Contact) => of({ ...payload, id }));
    apiSpy.get.and.callFake((id: number) =>
      of({ id, name: 'João', email: 'joao@email.com', phone: '', company: '' })
    );

    await TestBed.configureTestingModule({
      imports: [
        ContactFormComponent,
        RouterTestingModule.withRoutes([{ path: 'contacts', component: DummyContactsPage }]),
        NoopAnimationsModule,
      ],
      declarations: [DummyContactsPage],
      providers: [
        { provide: ContactService, useValue: apiSpy },
        { provide: ActivatedRoute, useValue: routeStub },
        { provide: MatSnackBar, useValue: { open: () => {} } },
      ],
    }).compileComponents();

    // monta sem id (modo "novo")
    mount();
  });

  it('deve iniciar inválido e ficar válido ao preencher obrigatórios', () => {
    expect(comp.form.valid).toBeFalse();
    comp.form.patchValue({ name: 'João', email: 'joao@email.com' });
    expect(comp.form.valid).toBeTrue();
  });

  it('deve chamar create ao salvar quando NÃO houver contactId (novo)', () => {
    mount({}); // rota sem id
    comp.form.patchValue({ name: 'Ana', email: 'ana@email.com' });

    comp.onSubmit();

    expect(apiSpy.create).toHaveBeenCalledTimes(1);
    expect(apiSpy.create).toHaveBeenCalledWith(
      jasmine.objectContaining({ name: 'Ana', email: 'ana@email.com' })
    );
    expect(apiSpy.update).not.toHaveBeenCalled();
  });

  it('deve chamar update ao salvar quando houver contactId (edição)', () => {
    // coloca id na rota e remonta
    mount({ id: '42' });

    comp.form.patchValue({ name: 'Maria', email: 'maria@email.com' });
    comp.onSubmit();

    // foi chamado 1x
    expect(apiSpy.update).toHaveBeenCalledTimes(1);

    // valida argumentos sem depender do tipo (string/number)
    const { args } = apiSpy.update.calls.mostRecent(); // [id, payload]
    const [calledId, body] = args;
    expect(String(calledId)).toBe('42');
    expect(body).toEqual(
      jasmine.objectContaining({ name: 'Maria', email: 'maria@email.com' })
    );

    expect(apiSpy.create).not.toHaveBeenCalled();
  });
});
