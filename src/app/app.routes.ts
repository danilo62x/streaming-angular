import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth.guard';

export const routes: Routes = [
  // Auth (blank layout) — matched before the layout shells
  { path: 'login', loadComponent: () => import('./pages/consumer/login.component').then((m) => m.LoginPageComponent) },
  { path: 'registro', loadComponent: () => import('./pages/consumer/register.component').then((m) => m.RegisterPageComponent) },

  // Admin app (guarded, sidebar + topbar)
  {
    path: 'app',
    canActivate: [authGuard],
    loadComponent: () => import('./components/layout/app-layout.component').then((m) => m.AppLayoutComponent),
    children: [
      { path: '', pathMatch: 'full', loadComponent: () => import('./pages/app/dashboard.component').then((m) => m.DashboardPageComponent) },
      { path: 'conteudo', loadComponent: () => import('./pages/app/content.component').then((m) => m.ContentPageComponent) },
      { path: 'assinantes', loadComponent: () => import('./pages/app/subscribers.component').then((m) => m.SubscribersPageComponent) },
      { path: 'audiencia', loadComponent: () => import('./pages/app/audience.component').then((m) => m.AudiencePageComponent) },
      { path: 'configuracoes', loadComponent: () => import('./pages/app/settings.component').then((m) => m.SettingsPageComponent) },
    ],
  },

  // Consumer site (translucent navbar over hero + footer)
  {
    path: '',
    loadComponent: () => import('./components/layout/consumer-layout.component').then((m) => m.ConsumerLayoutComponent),
    children: [
      { path: '', pathMatch: 'full', loadComponent: () => import('./pages/consumer/home.component').then((m) => m.HomePageComponent) },
      { path: 'browse', loadComponent: () => import('./pages/consumer/browse.component').then((m) => m.BrowsePageComponent) },
      { path: 'titulo/:slug', loadComponent: () => import('./pages/consumer/title-detail.component').then((m) => m.TitleDetailPageComponent) },
      { path: 'assistir/:slug', loadComponent: () => import('./pages/consumer/watch.component').then((m) => m.WatchPageComponent) },
      { path: 'minha-lista', loadComponent: () => import('./pages/consumer/my-list.component').then((m) => m.MyListPageComponent) },
      { path: 'planos', loadComponent: () => import('./pages/consumer/plans.component').then((m) => m.PlansPageComponent) },
    ],
  },

  // 404
  { path: '**', loadComponent: () => import('./pages/app/not-found.component').then((m) => m.NotFoundPageComponent) },
];
