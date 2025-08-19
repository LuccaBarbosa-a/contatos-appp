import { Routes } from '@angular/router';
import { ContactsListComponent } from './contacts/contacts-list.component';
import { ContactFormComponent } from './contacts/contact-form.component';

export const routes: Routes = [
  { path: '', redirectTo: 'contacts', pathMatch: 'full' },
  { path: 'contacts', component: ContactsListComponent },
  { path: 'contacts/new', component: ContactFormComponent },
  { path: 'contacts/:id/edit', component: ContactFormComponent },
  { path: '**', redirectTo: 'contacts' }
];