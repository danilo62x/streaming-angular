import { ChangeDetectionStrategy, Component, computed, inject } from '@angular/core';
import { TranslocoModule, TranslocoService } from '@jsverse/transloco';
import { usePageTitle } from '@app/core/page-title';
import { WatchService } from '@app/core/services/watch.service';
import { CatalogService } from '@app/core/services/catalog.service';
import { featuredTitle, trendingTitles, newReleases, topRated, byGenreRows } from '@app/data/query';
import { HeroBannerComponent } from '@app/components/title/hero-banner.component';
import { ContentRowComponent } from '@app/components/title/content-row.component';

@Component({
  selector: 'app-home-page',
  standalone: true,
  imports: [TranslocoModule, HeroBannerComponent, ContentRowComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div *transloco="let t" class="bg-gray-950 pb-16">
      <app-hero-banner [title]="featured()" />

      <div class="relative z-10 -mt-12 space-y-10">
        @if (continueTitles().length > 0) {
          <app-content-row [heading]="t('home.continueWatching')" [titles]="continueTitles()" [showProgress]="true" />
        }
        <app-content-row [heading]="t('home.trending')" [titles]="trending()" href="/browse" />
        <app-content-row [heading]="t('home.newReleases')" [titles]="releases()" href="/browse?sort=newest" />
        <app-content-row [heading]="t('home.topRated')" [titles]="rated()" href="/browse?sort=rating" />
        @for (row of rows(); track row.slug) {
          <app-content-row [heading]="t('genres.' + row.key)" [titles]="row.titles" [href]="'/browse?genre=' + row.slug" />
        }
      </div>
    </div>
  `,
})
export class HomePageComponent {
  private catalog = inject(CatalogService);
  private watch = inject(WatchService);

  readonly featured = computed(() => {
    this.catalog.titles();
    return featuredTitle();
  });
  readonly trending = computed(() => {
    this.catalog.titles();
    return trendingTitles();
  });
  readonly releases = computed(() => {
    this.catalog.titles();
    return newReleases();
  });
  readonly rated = computed(() => {
    this.catalog.titles();
    return topRated();
  });
  readonly rows = computed(() => {
    this.catalog.titles();
    return byGenreRows();
  });

  readonly continueTitles = computed(() => {
    this.catalog.titles();
    this.watch.progress();
    return this.watch
      .continueWatching()
      .map((slug) => this.catalog.getTitle(slug))
      .filter((tt) => !!tt && tt.status === 'published') as NonNullable<ReturnType<CatalogService['getTitle']>>[];
  });

  constructor() {
    inject(TranslocoService);
    usePageTitle();
  }
}
