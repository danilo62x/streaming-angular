import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { ConsumerNavbarComponent } from '@app/components/consumer/consumer-navbar.component';
import { ConsumerFooterComponent } from '@app/components/consumer/consumer-footer.component';
import { ToastStackComponent } from '@app/components/ui/toast-stack.component';

@Component({
  selector: 'app-consumer-layout',
  standalone: true,
  imports: [RouterOutlet, ConsumerNavbarComponent, ConsumerFooterComponent, ToastStackComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="flex min-h-screen flex-col bg-gray-950">
      <app-consumer-navbar />
      <main class="flex-1">
        <router-outlet />
      </main>
      <app-consumer-footer />
      <app-toast-stack />
    </div>
  `,
})
export class ConsumerLayoutComponent {}
