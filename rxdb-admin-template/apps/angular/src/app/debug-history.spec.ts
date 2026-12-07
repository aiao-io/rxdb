import { Location, PlatformNavigation } from '@angular/common';
import { provideLocationMocks } from '@angular/common/testing';
import { Component, provideZonelessChangeDetection } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { expect, it } from 'vitest';

@Component({ selector: 'app-outlet-stub', template: 'stub' })
class RouteStub {}

it('debug fake back + popstate', async () => {
  TestBed.configureTestingModule({
    providers: [
      provideZonelessChangeDetection(),
      provideRouter([
        { path: 'login', component: RouteStub },
        { path: '', redirectTo: '/dashboard', pathMatch: 'full' },
        { path: 'dashboard', component: RouteStub },
        { path: 'history', component: RouteStub },
        { path: 's', component: RouteStub, children: [{ path: '**', redirectTo: '/changes/p1' }] },
        { path: 'changes', component: RouteStub, children: [{ path: 'p1', component: RouteStub }] }
      ]),
      provideLocationMocks()
    ]
  });
  const harness = await RouterTestingHarness.create();
  const router = TestBed.inject(Router);
  const location = TestBed.inject(Location);
  const nav = TestBed.inject(PlatformNavigation) as unknown as {
    back(): void;
    entries(): { url: string }[];
    window: Window & typeof globalThis;
  };
  await harness.navigateByUrl('/history');
  console.log('A entries=', JSON.stringify(nav.entries().map(e => e.url)));
  await harness.navigateByUrl('/s/a~app/changes/p1');
  await harness.fixture.whenStable();
  console.log('B entries=', JSON.stringify(nav.entries().map(e => e.url)), 'router=', router.url);
  expect(router.url).toBe('/changes/p1');
  nav.back();
  nav.window.dispatchEvent(new PopStateEvent('popstate'));
  await harness.fixture.whenStable();
  console.log('C entries=', JSON.stringify(nav.entries().map(e => e.url)), 'router=', router.url);
  void location;
  expect(router.url).toBe('/history');
});
