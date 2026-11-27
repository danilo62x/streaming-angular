import { ChangeDetectionStrategy, Component } from '@angular/core';
import { TranslocoModule } from '@jsverse/transloco';

@Component({
  selector: 'app-app-footer',
  standalone: true,
  imports: [TranslocoModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <footer *transloco="let t" class="border-t border-themed px-4 py-5 md:px-6 2xl:px-10">
      <div class="flex flex-col items-center justify-between gap-2 text-sm text-muted sm:flex-row">
        <p>© {{ year }} {{ t('brand') }}. {{ t('footer.rights') }}</p>
        <div class="flex items-center gap-4">
          <a href="#" class="transition hover:text-body">{{ t('footer.terms') }}</a>
          <a href="#" class="transition hover:text-body">{{ t('footer.privacy') }}</a>
          <a href="#" class="transition hover:text-body">{{ t('footer.help') }}</a>
        </div>
      </div>
    </footer>
  `,
})
export class AppFooterComponent {
  readonly year = new Date().getFullYear();
}
